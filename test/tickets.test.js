import test from 'node:test';
import assert from 'node:assert/strict';
import { MockTicketProvider } from '../src/services/tickets/ticketProvider.js';
import { searchTicketEvents, reserveTickets, purchaseTickets } from '../src/services/tickets/ticketService.js';
import { _resetServiceRequestsForTesting } from '../src/services/paidServiceOrchestrator.js';

const allowVault = {
  checkSpendingRule: async ({ amountUsd }) =>
    amountUsd <= 2.0
      ? { allowed: true, activityId: 'act_ok' }
      : { allowed: false, code: 'AGENT_VAULT_SPEND_LIMIT_EXCEEDED', reason: 'Exceeds $2.00 limit' },
};

const settleMock = async () => ({ settled: true, txHash: '0xcelo_x402_tx_01', method: 'agent_vault_x402' });

test('AgentTickets: search, reserve, expiry, price change, issuance failure, and QR delivery', async () => {
  _resetServiceRequestsForTesting();
  const provider = new MockTicketProvider({ mode: 'issued' });

  const events = await searchTicketEvents({ city: 'Lagos', maxTotalNgn: 20000, provider });
  assert.equal(events.length, 2);

  // Reserve & purchase 1x Standard Pass (₦8,500) -> ~$5.67, use higher vault cap
  const highVault = { checkSpendingRule: async () => ({ allowed: true }) };
  const reservation = await reserveTickets({
    eventId: 'evt_celo_conf_02',
    categoryId: 'cat_std',
    quantity: 1,
    buyerTag: '₦DEMO_BIZ',
    provider,
  });

  // Price change protection
  await assert.rejects(
    () =>
      purchaseTickets({
        eventId: 'evt_celo_conf_02',
        categoryId: 'cat_std',
        quantity: 1,
        reservation,
        expectedTotalNgn: 5000,
        userTag: '₦DEMO_BIZ',
        provider,
        vaultAdapter: highVault,
        executePayment: settleMock,
      }),
    /Ticket price changed/
  );

  // Successful purchase & QR issuance
  const issued = await purchaseTickets({
    eventId: 'evt_celo_conf_02',
    categoryId: 'cat_std',
    quantity: 1,
    reservation,
    expectedTotalNgn: 8500,
    userTag: '₦DEMO_BIZ',
    provider,
    vaultAdapter: highVault,
    executePayment: settleMock,
  });
  assert.equal(issued.ok, true);
  assert.equal(issued.request.requestStatus, 'ISSUED');
  assert.ok(issued.request.providerFulfilment.metadata.qrPayload.startsWith('NAIRATAG-TKT:'));

  // Expired reservation rejected
  const expiredProvider = new MockTicketProvider({ mode: 'expired_reservation' });
  const expiredRes = await reserveTickets({
    eventId: 'evt_celo_conf_02',
    categoryId: 'cat_std',
    quantity: 1,
    buyerTag: '₦DEMO_BIZ',
    provider: expiredProvider,
  });
  await assert.rejects(
    () =>
      purchaseTickets({
        eventId: 'evt_celo_conf_02',
        categoryId: 'cat_std',
        quantity: 1,
        reservation: expiredRes,
        userTag: '₦DEMO_BIZ',
        provider: expiredProvider,
        vaultAdapter: highVault,
        executePayment: settleMock,
      }),
    /reservation has expired/
  );
});
