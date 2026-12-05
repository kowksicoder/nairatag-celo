/**
 * @file x402V2Service.js
 * @description Official Celo x402 v2 payment infrastructure using @x402/core, @x402/evm, and @x402/fetch.
 *
 * Implements:
 * - Celo Mainnet (eip155:42220 -> https://api.x402.celo.org)
 * - Celo Sepolia (eip155:11142220 -> https://api.x402.sepolia.celo.org)
 * - EIP-3009 assets: USDC, USDT, USAT
 * - Permit2 asset: cNGN (6 decimals, requires one-time Permit2 approval, NO eip2612GasSponsoring)
 * - Server-side X-API-Key facilitator authentication
 * - Atomic durable replay protection via durablePaymentStore.js
 */

import { getAddress, isAddress, parseUnits, formatUnits } from 'viem';
import {
  HTTPFacilitatorClient,
  encodePaymentRequiredHeader,
  decodePaymentRequiredHeader,
  encodePaymentResponseHeader,
  decodePaymentResponseHeader,
  decodePaymentSignatureHeader,
} from '@x402/core/http';
import {
  PERMIT2_ADDRESS,
  createPermit2ApprovalTx,
  getPermit2AllowanceReadParams,
} from '@x402/evm';
import {
  CELO_USDT_ADDRESS,
  CELO_CNGN_ADDRESS,
  OFFICIAL_AGENT_WALLET,
  CELO_ATTRIBUTION_TAG,
} from '../config/celo.js';
import {
  consumePaymentDigestAtomic,
  isPaymentConsumed,
  getPaymentRecord,
  updatePaymentExecutionResult,
} from './durablePaymentStore.js';

export const X402_V2_NETWORKS = {
  MAINNET: 'eip155:42220',
  SEPOLIA: 'eip155:11142220',
};

export const X402_V2_FACILITATORS = {
  [X402_V2_NETWORKS.MAINNET]: 'https://api.x402.celo.org',
  [X402_V2_NETWORKS.SEPOLIA]: 'https://api.x402.sepolia.celo.org',
};

export const CELO_USDC_ADDRESS = '0xcebA9300f2b948710d2653d4307a4b0d0239069d';
export const CELO_USAT_ADDRESS = '0x6995Ab7c4D7F4B03f467Cf4c8E920427d9621DBd';

/**
 * Explicit allowlist of supported x402 v2 assets on Celo Mainnet.
 * Note: cNGN uses Permit2 (6 decimals) and MUST NOT enable eip2612GasSponsoring.
 */
export const X402_SUPPORTED_ASSETS = {
  USDC: {
    symbol: 'USDC',
    address: getAddress(CELO_USDC_ADDRESS),
    decimals: 6,
    assetTransferMethod: 'eip3009',
    eip712Name: 'USD Coin',
    eip712Version: '2',
  },
  USDT: {
    symbol: 'USDT',
    address: getAddress(CELO_USDT_ADDRESS),
    decimals: 6,
    assetTransferMethod: 'eip3009',
    eip712Name: 'Tether USD',
    eip712Version: '1',
  },
  USAT: {
    symbol: 'USAT',
    address: getAddress(CELO_USAT_ADDRESS),
    decimals: 6,
    assetTransferMethod: 'eip3009',
    eip712Name: 'USA₮',
    eip712Version: '1',
  },
  CNGN: {
    symbol: 'cNGN',
    address: getAddress(CELO_CNGN_ADDRESS),
    decimals: 6,
    assetTransferMethod: 'permit2',
    spenderAddress: PERMIT2_ADDRESS,
    eip712Name: 'cNGN',
    eip712Version: '1',
  },
};

export function resolveX402Network(networkInput) {
  const raw = String(
    networkInput || (typeof process !== 'undefined' ? process.env?.X402_NETWORK : '') || X402_V2_NETWORKS.MAINNET
  ).trim();
  if (raw === X402_V2_NETWORKS.SEPOLIA || raw === '11142220' || raw === 'sepolia') {
    return X402_V2_NETWORKS.SEPOLIA;
  }
  return X402_V2_NETWORKS.MAINNET;
}

export function resolveFacilitatorUrl(networkInput) {
  const network = resolveX402Network(networkInput);
  const envUrl = typeof process !== 'undefined' ? process.env?.X402_FACILITATOR_URL : '';
  return envUrl ? envUrl.replace(/\/$/, '') : X402_V2_FACILITATORS[network];
}

/**
 * Resolves an asset descriptor from symbol or contract address against the explicit allowlist.
 * Throws if the asset is not allowlisted.
 */
export function resolveSupportedX402Asset(symbolOrAddress = 'USDC') {
  const raw = String(symbolOrAddress || 'USDC').trim();
  const upper = raw.toUpperCase().replace('USD₮', 'USDT');
  if (X402_SUPPORTED_ASSETS[upper]) {
    return X402_SUPPORTED_ASSETS[upper];
  }
  if (isAddress(raw)) {
    const clean = getAddress(raw).toLowerCase();
    const found = Object.values(X402_SUPPORTED_ASSETS).find((a) => a.address.toLowerCase() === clean);
    if (found) return found;
  }
  throw new Error(`Unsupported x402 asset '${symbolOrAddress}'. Allowed assets: USDC, USDT, USAT, cNGN.`);
}

/**
 * Converts a decimal amount string (e.g. "0.05" or "500") into atomic units using viem parseUnits (no float math).
 */
export function toX402AtomicAmount(humanAmountStr, decimals = 6) {
  const normalized = String(humanAmountStr).trim();
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    throw new Error(`Invalid positive decimal amount '${humanAmountStr}'.`);
  }
  const atomic = parseUnits(normalized, decimals);
  if (atomic <= 0n) {
    throw new Error(`Payment amount must be greater than 0.`);
  }
  return atomic.toString();
}

/**
 * Builds an x402 v2 PaymentRequirements object compliant with @x402/core & Celo facilitator.
 */
export function buildX402V2PaymentRequirement({
  resource,
  description,
  asset = 'USDC',
  humanAmount,
  atomicAmount = null,
  payTo = null,
  network = null,
  maxTimeoutSeconds = 300,
}) {
  const resolvedNetwork = resolveX402Network(network);
  const assetInfo = resolveSupportedX402Asset(asset);
  const envPayTo = typeof process !== 'undefined' ? process.env?.X402_PAY_TO : '';
  const targetPayTo = payTo || envPayTo || OFFICIAL_AGENT_WALLET;
  if (!isAddress(targetPayTo)) {
    throw new Error('Valid X402_PAY_TO address is required.');
  }

  const amount = atomicAmount != null
    ? BigInt(atomicAmount).toString()
    : toX402AtomicAmount(humanAmount, assetInfo.decimals);

  const extra = assetInfo.assetTransferMethod === 'permit2'
    ? {
        name: assetInfo.eip712Name,
        version: assetInfo.eip712Version,
        assetTransferMethod: 'permit2',
        spenderAddress: PERMIT2_ADDRESS,
      }
    : {
        name: assetInfo.eip712Name,
        version: assetInfo.eip712Version,
        assetTransferMethod: 'eip3009',
      };

  return {
    scheme: 'exact',
    network: resolvedNetwork,
    amount,
    asset: assetInfo.address,
    payTo: getAddress(targetPayTo),
    maxTimeoutSeconds,
    extra,
    _meta: {
      symbol: assetInfo.symbol,
      humanAmount: formatUnits(BigInt(amount), assetInfo.decimals),
      resource: resource || null,
      description: description || null,
      attributionTag: CELO_ATTRIBUTION_TAG,
    },
  };
}

/**
 * Builds an x402 v2 HTTP 402 PaymentRequired payload and encoded PAYMENT-REQUIRED header.
 */
export function buildX402V2PaymentRequiredResponse({
  url,
  description,
  accepts = [],
  mimeType = 'application/json',
}) {
  const cleanAccepts = accepts.map(({ _meta, ...req }) => req);
  const paymentRequired = {
    x402Version: 2,
    error: 'Payment Required',
    resource: {
      url: url || '/api/x402',
      description: description || 'Protected NairaTag x402 v2 service',
      mimeType,
    },
    accepts: cleanAccepts,
    extensions: {
      'builder-code': {
        info: { a: CELO_ATTRIBUTION_TAG },
        schema: {
          '$schema': 'https://json-schema.org/draft/2020-12/schema',
          type: 'object',
          properties: {
            a: { type: 'string', pattern: '^[a-z0-9_]{1,32}$', description: 'App builder code' },
            w: { type: 'string', pattern: '^[a-z0-9_]{1,32}$', description: 'Facilitator wallet builder code' },
            s: { type: 'array', items: { type: 'string', pattern: '^[a-z0-9_]{1,32}$' }, description: 'Service builder codes' },
          },
          additionalProperties: false,
        },
      },
    },
  };

  return {
    status: 402,
    headers: {
      'Content-Type': 'application/json',
      'PAYMENT-REQUIRED': encodePaymentRequiredHeader(paymentRequired),
      'Cache-Control': 'no-store',
    },
    body: paymentRequired,
  };
}

/**
 * Creates an official @x402/core HTTPFacilitatorClient configured for Celo Mainnet/Sepolia
 * with server-side X-API-Key authentication when provided.
 */
export function createCeloFacilitatorClient({ network = null, apiKey = null } = {}) {
  const url = resolveFacilitatorUrl(network);
  const key = apiKey || (typeof process !== 'undefined' ? process.env?.X402_API_KEY : '');
  return new HTTPFacilitatorClient({
    url,
    createAuthHeaders: key
      ? async () => ({
          verify: { 'X-API-Key': key },
          settle: { 'X-API-Key': key },
          supported: { 'X-API-Key': key },
        })
      : undefined,
  });
}

/**
 * Checks whether a payer has already granted the one-time Permit2 approval for cNGN on Celo.
 */
export async function checkCngnPermit2Allowance({ publicClient, ownerAddress, requiredAtomicAmount = 1n }) {
  if (!publicClient || !isAddress(ownerAddress)) {
    throw new Error('Valid publicClient and ownerAddress are required to check cNGN Permit2 allowance.');
  }
  const readParams = getPermit2AllowanceReadParams({
    tokenAddress: getAddress(CELO_CNGN_ADDRESS),
    ownerAddress: getAddress(ownerAddress),
  });
  const allowance = await publicClient.readContract(readParams);
  const current = BigInt(allowance || 0);
  const needed = BigInt(requiredAtomicAmount || 1n);
  return {
    approved: current >= needed,
    allowance: current.toString(),
    permit2Address: PERMIT2_ADDRESS,
    tokenAddress: getAddress(CELO_CNGN_ADDRESS),
  };
}

/**
 * Builds the one-time Permit2 ERC-20 approval transaction for cNGN.
 */
export function buildCngnPermit2ApprovalTx() {
  return createPermit2ApprovalTx(getAddress(CELO_CNGN_ADDRESS));
}

/**
 * Extracts an x402 v2 payment payload from either PAYMENT-SIGNATURE / X-PAYMENT header or request body.
 */
export function extractX402V2PaymentPayload(req) {
  const sigHeader = req?.headers?.['payment-signature'] || req?.headers?.['PAYMENT-SIGNATURE'];
  if (sigHeader && typeof sigHeader === 'string') {
    return decodePaymentSignatureHeader(sigHeader);
  }
  const legacyHeader = req?.headers?.['x-payment'] || req?.headers?.['X-PAYMENT'];
  if (legacyHeader && typeof legacyHeader === 'string') {
    return decodePaymentSignatureHeader(legacyHeader);
  }
  if (req?.body?.paymentPayload) {
    return req.body.paymentPayload;
  }
  return null;
}

/**
 * Verifies and settles an x402 v2 payment through Celo's native facilitator,
 * enforcing atomic replay protection in durablePaymentStore.js.
 */
export async function verifyAndSettleX402V2Payment({
  paymentPayload,
  paymentRequirements,
  resourceId,
  agentTag = '₦nairatag',
  network = null,
  facilitatorClient = null,
}) {
  if (!paymentPayload || !paymentRequirements) {
    throw new Error('paymentPayload and paymentRequirements are required.');
  }

  const client = facilitatorClient || createCeloFacilitatorClient({ network });
  const echoedAppCode = paymentPayload.extensions?.['builder-code']?.info?.a;
  if (echoedAppCode != null && echoedAppCode !== CELO_ATTRIBUTION_TAG) {
    throw new Error('x402 payment app-code does not match this Celo hackathon entry.');
  }
  const settlementPayload = {
    ...paymentPayload,
    extensions: {
      ...paymentPayload.extensions,
      'builder-code': {
        ...paymentPayload.extensions?.['builder-code'],
        info: {
          ...paymentPayload.extensions?.['builder-code']?.info,
          a: CELO_ATTRIBUTION_TAG,
        },
      },
    },
  };

  // Celo x402 settlements are submitted by the hosted facilitator. Do not send
  // an untagged settlement when that facilitator lacks builder-code support.
  if (typeof client.getSupported !== 'function') {
    throw new Error('Cannot verify Celo facilitator builder-code support; x402 settlement was not submitted.');
  }
  const capabilities = await client.getSupported();
  const supportsBuilderCode = capabilities?.extensions?.includes('builder-code')
    || capabilities?.kinds?.some((kind) => kind.extra?.extensions?.includes('builder-code'));
  if (!supportsBuilderCode) {
    throw new Error('Celo facilitator does not advertise x402 builder-code support; refusing an untagged settlement.');
  }

  // 1. Verify signature, scheme, and amount with the facilitator
  const verifyResult = await client.verify(settlementPayload, paymentRequirements);
  if (!verifyResult?.isValid) {
    throw new Error(verifyResult?.invalidReason || 'Facilitator rejected x402 payment authorization.');
  }

  // 2. Compute deterministic digest for replay protection
  const sigMaterial = JSON.stringify(paymentPayload?.payload || paymentPayload);
  const digestKey = `x402v2:${paymentRequirements.network}:${paymentRequirements.asset}:${paymentRequirements.payTo}:${paymentRequirements.amount}:${sigMaterial.slice(0, 128)}`;
  if (isPaymentConsumed(digestKey)) {
    const existing = getPaymentRecord(digestKey);
    if (existing?.status !== 'failed') {
      throw new Error('x402 payment authorization has already been redeemed.');
    }
  }

  // 3. Settle on-chain via Celo facilitator (never claim success prior to settlement)
  const settleResult = await client.settle(settlementPayload, paymentRequirements);
  if (!settleResult?.success || !settleResult?.transaction) {
    throw new Error(settleResult?.errorReason || 'Celo x402 facilitator settlement failed.');
  }

  const txHash = settleResult.transaction;
  const nonce = paymentPayload?.payload?.authorization?.nonce || paymentPayload?.payload?.permit?.nonce || txHash;

  await consumePaymentDigestAtomic({
    paymentDigest: digestKey,
    requirement: {
      ...paymentRequirements,
      resourceId: resourceId || 'x402_v2_service',
      agentTag,
    },
    paymentProof: {
      txHash,
      nonce: String(nonce),
      isSimulation: false,
    },
  });

  await updatePaymentExecutionResult(digestKey, 'completed', {
    txHash,
    payer: settleResult.payer || verifyResult.payer || null,
    network: settleResult.network || paymentRequirements.network,
  });

  return {
    settled: true,
    txHash,
    payer: settleResult.payer || verifyResult.payer || null,
    network: settleResult.network || paymentRequirements.network,
    asset: paymentRequirements.asset,
    amount: paymentRequirements.amount,
    payTo: paymentRequirements.payTo,
    paymentDigest: digestKey,
    paymentResponseHeader: encodePaymentResponseHeader(settleResult),
  };
}

export {
  decodePaymentRequiredHeader,
  decodePaymentResponseHeader,
  encodePaymentRequiredHeader,
  encodePaymentResponseHeader,
};
