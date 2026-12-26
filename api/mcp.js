import {
  checkTagAvailability,
  registerAgentOnboarding,
  reserveTagOnboarding,
  authorizeAgentOnboarding,
  claimTagOnboarding,
  verifyAgentOnboarding,
  publishAgentOnboarding,
  getOnboardingStatus,
  listPublishedAgents,
} from '../src/services/agentOnboardingService.js';

const MCP_TOOLS = [
  {
    name: 'check_tag',
    description: 'Check whether a NairaTag (e.g. ₦PLUGGO) is available for onboarding.',
    inputSchema: {
      type: 'object',
      properties: { tag: { type: 'string', description: 'Requested NairaTag' } },
      required: ['tag'],
    },
  },
  {
    name: 'register_agent',
    description: 'Create an idempotent agent onboarding registration on NairaTag.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        requestedTag: { type: 'string' },
        description: { type: 'string' },
        category: { type: 'string' },
        mode: { type: 'string', enum: ['first-party', 'third-party'] },
        endpointUrl: { type: 'string' },
        agentCardUrl: { type: 'string' },
        ownerWallet: { type: 'string' },
        capabilities: { type: 'array', items: { type: 'string' } },
      },
      required: ['requestedTag'],
    },
  },
  {
    name: 'reserve_tag',
    description: 'Temporarily reserve an available NairaTag for 15 minutes.',
    inputSchema: {
      type: 'object',
      properties: { registrationId: { type: 'string' } },
      required: ['registrationId'],
    },
  },
  {
    name: 'authorize_agent',
    description: 'Authorize onboarding via developer/agent wallet signature.',
    inputSchema: {
      type: 'object',
      properties: {
        registrationId: { type: 'string' },
        walletAddress: { type: 'string' },
        signature: { type: 'string' },
      },
      required: ['registrationId'],
    },
  },
  {
    name: 'claim_tag',
    description: 'Claim the NairaTag and persist the agent identity record.',
    inputSchema: {
      type: 'object',
      properties: {
        registrationId: { type: 'string' },
        txHash: { type: 'string' },
      },
      required: ['registrationId'],
    },
  },
  {
    name: 'verify_agent',
    description: 'Verify the agent runtime endpoint and Agent Card.',
    inputSchema: {
      type: 'object',
      properties: { registrationId: { type: 'string' } },
      required: ['registrationId'],
    },
  },
  {
    name: 'publish_agent',
    description: 'Publish a verified agent to NairaTag Discover and Agent Suites.',
    inputSchema: {
      type: 'object',
      properties: { registrationId: { type: 'string' } },
      required: ['registrationId'],
    },
  },
  {
    name: 'get_onboarding_status',
    description: 'Retrieve the current onboarding lifecycle state for a registration.',
    inputSchema: {
      type: 'object',
      properties: { registrationId: { type: 'string' } },
      required: ['registrationId'],
    },
  },
  {
    name: 'list_agents',
    description: 'List published NairaTag agents.',
    inputSchema: { type: 'object', properties: {} },
  },
];

async function executeTool(name, args = {}) {
  switch (name) {
    case 'check_tag':
      return checkTagAvailability(args.tag);
    case 'register_agent':
      return registerAgentOnboarding(args);
    case 'reserve_tag':
      return reserveTagOnboarding(args.registrationId);
    case 'authorize_agent':
      return authorizeAgentOnboarding(args.registrationId, args);
    case 'claim_tag':
      return claimTagOnboarding(args.registrationId, args);
    case 'verify_agent':
      return verifyAgentOnboarding(args.registrationId);
    case 'publish_agent':
      return publishAgentOnboarding(args.registrationId);
    case 'get_onboarding_status':
      return getOnboardingStatus(args.registrationId);
    case 'list_agents':
      return listPublishedAgents();
    default:
      throw new Error(`Unknown MCP tool: ${name}`);
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    return res.status(200).json({
      name: 'nairatag-mcp',
      version: '1.0.0',
      protocolVersion: '2024-11-05',
      tools: MCP_TOOLS,
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id = null, method, params = {} } = req.body || {};

  try {
    if (method === 'initialize') {
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          serverInfo: { name: 'nairatag-mcp', version: '1.0.0' },
          capabilities: { tools: {} },
        },
      });
    }

    if (method === 'tools/list') {
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: { tools: MCP_TOOLS },
      });
    }

    if (method === 'tools/call') {
      const output = await executeTool(params.name, params.arguments || {});
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
        },
      });
    }

    return res.status(400).json({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    return res.status(200).json({
      jsonrpc: '2.0',
      id,
      error: { code: -32000, message: err?.message || 'Tool execution failed' },
    });
  }
}
