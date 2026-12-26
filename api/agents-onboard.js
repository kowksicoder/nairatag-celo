import {
  checkTagAvailability,
  registerAgentOnboarding,
  reserveTagOnboarding,
  authorizeAgentOnboarding,
  claimTagOnboarding,
  verifyAgentOnboarding,
  publishAgentOnboarding,
  getOnboardingStatus,
} from '../src/services/agentOnboardingService.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const action = req.query?.action || req.body?.action;

    if (req.method === 'GET') {
      if (action === 'check-tag') {
        const result = await checkTagAvailability(req.query.tag);
        return res.status(200).json(result);
      }
      if (action === 'status') {
        const status = getOnboardingStatus(req.query.id);
        return res.status(200).json(status);
      }
      return res.status(400).json({ error: 'Unsupported GET action. Use check-tag or status.' });
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      switch (action) {
        case 'register': {
          const reg = await registerAgentOnboarding(body);
          return res.status(201).json(reg);
        }
        case 'reserve-tag': {
          const reg = await reserveTagOnboarding(body.registrationId);
          return res.status(200).json(reg);
        }
        case 'authorize': {
          const reg = await authorizeAgentOnboarding(body.registrationId, body);
          return res.status(200).json(reg);
        }
        case 'claim-tag': {
          const reg = await claimTagOnboarding(body.registrationId, body);
          return res.status(200).json(reg);
        }
        case 'verify': {
          const reg = await verifyAgentOnboarding(body.registrationId);
          return res.status(200).json(reg);
        }
        case 'publish': {
          const reg = await publishAgentOnboarding(body.registrationId);
          return res.status(200).json(reg);
        }
        default:
          return res.status(400).json({
            error: 'Invalid action. Supported: register, reserve-tag, authorize, claim-tag, verify, publish.',
          });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Onboarding request failed' });
  }
}
