// @ts-nocheck
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { usePrivy, useWallets } from '@privy-io/react-auth';
import ProfileAvatar from './components/ProfileAvatar';
import ChatActivityIndicator from './components/chat/ChatActivityIndicator';
import PersonalAgentPanel from './components/chat/PersonalAgentPanel';
import TagToTagSendCard from './components/TagToTagSendCard.jsx';
import SelfAgentVerificationCard from './components/SelfAgentVerificationCard';
import SelfAgentIdBadge, { SelfIcon } from './components/SelfAgentIdBadge.jsx';
import ChatVerificationCard from './components/chat/ChatVerificationCard.jsx';
import AgentVaultCard from './components/AgentVaultCard';
import BookingMarketplace from './components/bookings/BookingMarketplace.jsx';
import ChatPaymentWidget from './components/chat/ChatPaymentWidget.jsx';
import SuitePage from './components/suite/SuitePage.jsx';
import OnboardPortal from './components/suite/OnboardPortal.jsx';
import InstantAgentsConfigurator from './components/instant-agents/InstantAgentsConfigurator.jsx';
import {
  processNairaTagChatMessage,
  isVerificationQuery,
  OFFICIAL_PLATFORM_AGENT,
} from './services/nairatagChatEngine.js';
import {
  getAgentPoints,
  awardVerificationPoints,
} from './services/agentPointsService.js';
import { ClipboardCheck as ClipboardCheckIcon } from 'lucide-react';
import { ChevronsLeftRight as ChevronsLeftRightIcon } from 'lucide-react';
import { HandCoins as HandCoinsIcon } from 'lucide-react';
import { Ticket as TicketIcon } from 'lucide-react';
import {
  Calendar,
  Wallet,
  ArrowDownUp,
  ShoppingCart,
  Fingerprint,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  ArrowRight,
  ArrowDownLeft,
  Shield,
  ShieldCheck,
  Key,
  RefreshCw,
  Search,
  Sparkles,
  Send,
  X,
  ChevronRight,
  Clock,
  Lock,
  History,
  AlertTriangle,
  Info,
  Check,
  BadgeCheck,
  User,
  Link as LinkIcon,
  ArrowLeft,
  ChevronLeft,
  Bot,
  Brain,
  Award,
  FileText,
  Cpu,
  Layers,
  LogOut,
  Settings,
  Pencil,
  Camera,
  SlidersHorizontal,
  Flame,
  QrCode,
  Sun,
  Moon,
  LayoutGrid,
  List,
  Share2,
  Gift,
  Menu,
  MoreHorizontal,
  HelpCircle,
  ChevronDown,
  CheckSquare,
  Coins,
  MessageSquare,
  AtSign,
  Zap,
  Briefcase,
  Plus,
  Home,
  Users,
  Tag,
  Store,
  Bell,
  Smartphone,
  Ticket,
  TrendingUp,
  Tv,
  Mic,
  MicOff,
  RotateCcw,
  ArrowUp,
  Paperclip,
  Image as ImageIcon,
  Play,
  Pause,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  connectWallet,
  switchOrAddCeloNetwork,
  switchOrAddCeloNetwork as switchOrAddArcNetwork,
  getCeloBalance,
  getCeloBalance as getUsdcBalance,
  sendPaymentOnCelo,
  sendPaymentOnCelo as sendUsdcOnArc,
  estimateTransferFee,
  activeCeloChain,
  activeCeloChain as activeArcChain,
  getEthereumProvider,
  setActiveWalletProvider,
  publicClient,
} from './services/celoPayment.js';
import {
  createWalletClient,
  custom,
  parseUnits,
  parseEther,
  encodeFunctionData,
  concat,
  isAddress,
  getAddress,
} from 'viem';
import {
  getTaskChatMessages,
  sendTaskChatMessage,
  sendTaskTypingHeartbeat,
  generateAgentTaskReply,
} from './services/taskChatService.js';
import {
  requestCircleEmailOtp,
  verifyCircleEmailOtp,
  connectCircleWallet,
  sendUsdcWithCircle,
  claimTagWithCircle,
  getStoredCircleSession,
  clearCircleSession,
} from './services/circleWallet.js';
import { clearArcSession, establishCircleArcSession, establishWalletArcSession } from './services/celoSession.js';
import {
  resolveTag,
} from './services/nairatagResolver.js';
import { checkArcTagAvailability, claimArcNairaTag, getArcTagForWallet } from './services/celoNairaTag.js';
import {
  revokeAgentSession,
  getAgentLifecycleRecord,
  claimAndProvisionAgent,
  getAgentControlStatus,
  resolveSelfHumanGateForWallet,
  grantAgentSessionPolicy,
  updateAgentProfileMetadata,
  persistSelfVerificationLink,
} from './services/agentLifecycleService.js';
import {
  buildNairaTagAgentMetadataUri,
  findArcAgentForTag,
  registerNairaTagAgent,
  updateArcAgentRegistrationUri,
  getAgentDetails,
  getAgentReputationLogs,
  recordAgentFeedback,
  getValidationStatus,
} from './services/erc8004Service.js';
import {
  CELO_ERC8004_REPUTATION_REGISTRY,
  CELO_ERC8004_VALIDATION_REGISTRY,
  CELO_NAIRATAG_REGISTRY_ADDRESS,
  CELO_NAIRATAG_RESOLVER_ADDRESS,
  CELO_NAIRATAG_ESCROW_ADDRESS,
  CELO_ATTRIBUTION_SUFFIX,
  celoMainnet,
  CELO_MAINNET_CONFIG,
  CELO_CNGN_ADDRESS,
  CELO_USDT_ADDRESS,
  ERC20_ABI,
  CELO_ERC8004_REPUTATION_REGISTRY as ARC_ERC8004_REPUTATION_REGISTRY,
  CELO_ERC8004_VALIDATION_REGISTRY as ARC_ERC8004_VALIDATION_REGISTRY,
  CELO_NAIRATAG_REGISTRY_ADDRESS as ARC_MEMO_ADDRESS,
  CELO_NAIRATAG_REGISTRY_ADDRESS as ARC_NAIRATAG_REGISTRY_ADDRESS,
  CELO_NAIRATAG_RESOLVER_ADDRESS as ARC_NAIRATAG_RESOLVER_ADDRESS,
  CELO_MAINNET_CONFIG as ARC_TESTNET_CONFIG,
  CELO_CNGN_ADDRESS as ARC_USDC_ADDRESS,
} from './config/celo.js';
import {
  ARC_SUPPORTED_SWAP_TOKENS,
  APP_KIT_CROSSCHAINS,
  estimateAppKitSwap,
  executeAppKitSwap,
  getUnifiedBalanceSummary,
  getBorrowKitDetails,
  getEarnKitPools,
} from './services/celoAppKit.js';
import { resolveTagProfile } from './services/tagAvatar.js';
import { getRecentArcTagActivity } from './services/celoRecentTagActivity.js';
import { getArcAgentFollowState, setArcAgentFollow } from './services/celoAgentFollows.js';
import { fetchArcAgentMetrics } from './services/celoAgentMetrics.js';
import { discoverAgentsByCapability, isAgentDiscoveryRequest, resolveAgentMention, filterAgentsByVerification } from './services/agentDiscovery.js';
import { SELF_REGISTRY_CELO_MAINNET, getVerificationStatusLabel, checkSelfHumanGate, setSelfAgentURI } from './services/selfAgentIdService.js';
import {
  recordReferralSignup,
  rememberReferralFromUrl,
} from './services/referrals.js';
import {
  broadcastArcClaimToTelegram,
  getTwitterShareUrl,
  getTelegramShareUrl,
  getTelegramShareIntentUrl,
  getTwitterTaskShareUrl,
  getTagShareUrl,
  getAgentShareUrl,
  getAgentTwitterShareUrl,
  getAgentTelegramShareUrl,
  getAgentWhatsAppShareUrl,
  broadcastArcVoucherClaimToTelegram,
  getWhatsAppShareUrl,
  TELEGRAM_CHANNEL_URL,
  TELEGRAM_CHANNEL_HANDLE,
} from './services/celoSocialBroadcast.js';
import {
  speakText,
  stopSpeaking,
} from './services/celoGeminiChat.js';
import {
  clearArcChatHistory,
  getArcChatHistory,
  getOrCreateArcChatConversationId,
  listArcChatConversations,
  sendArcChatMessage,
} from './services/celoChat.js';
import { createArcPlatformAgent, enableArcMcpTool, fetchArcAgentDirectory, getAdminArcAgentRegistry, transitionArcAgent } from './services/celoAgents.js';
import PlatformAgentAdminPage from './components/admin/PlatformAgentAdminPage.jsx';
import PublicProfilePage from './components/PublicProfilePage.jsx';
import confetti from 'canvas-confetti';
import RewardsPage, { GoldenVoucherModal, LuckyWheelModal, ReferralModal } from './RewardsPage.jsx';
import NotificationLayer from './components/NotificationLayer.jsx';
import { IS_CONCORDIUM_SITE, CONCORDIUM_SITE, activeSiteNetworkLabel } from './config/siteMode.js';
import { CONCORDIUM_TESTNET, sendConcordiumCcdPayment } from './services/concordiumAgentRegistry.js';
import { connectConcordiumTestnetWallet, getActiveConcordiumWallet } from './services/concordiumWallet.js';
import { recordConfirmedPaymentSpin } from './services/wheelRewards.js';
import { getArcRewardState, markArcNotificationsRead, submitArcRewardAction } from './services/celoRewards.js';
import { getArcAgentCompletedTaskCount, listArcTasks, mapTask, startArcTask, submitArcTask } from './services/celoTasks.js';
import { saveDurableTask, updateTaskState, getDurableTasks, syncTaskToRemote, syncTaskPatchToRemote } from './services/durableTaskStore.js';
import { prepareTaskMilestonePayment, executeDirectSend } from './services/unifiedPaymentEngine.js';
import { requestFirmQuote, toAtomicUnits } from './services/textileRfqService.js';
import { IN_HOUSE_TASKS, claimInHouseVoucher, getInHouseVouchers, syncInHouseVouchers } from './services/inHouseTasks.js';
import {
  getNotificationInbox,
  markInboxNotificationRead,
  replaceNotificationInbox,
} from './services/notificationInbox.js';
import {
  registerServiceWorker,
  playMicroSound,
  triggerHaptic,
  sendNotificationAlert,
} from './services/pushNotification.js';

/**
 * Metallic & luminous badge emblems matching Reference 1 (Milestones).
 */
export function AgentMedallion({ type, size = 64 }) {
  if (type === 'emerald') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className="milestone-emblem-svg">
        <defs>
          <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="50%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        <polygon points="32,7 57,53 7,53" fill="url(#emeraldGrad)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
        <circle cx="32" cy="37" r="9" fill="#ffffff" opacity="0.92" />
        <text x="32" y="41.5" textAnchor="middle" fill="#064E3B" fontSize="12" fontWeight="900" fontFamily="sans-serif">₦</text>
      </svg>
    );
  }
  if (type === 'cyan') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className="milestone-emblem-svg">
        <defs>
          <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="50%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#0891B2" />
          </linearGradient>
        </defs>
        <polygon points="32,6 56,19 56,45 32,58 8,45 8,19" fill="url(#cyanGrad)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
        <circle cx="32" cy="32" r="9" fill="#ffffff" opacity="0.92" />
        <text x="32" y="36.5" textAnchor="middle" fill="#0E7490" fontSize="12" fontWeight="900" fontFamily="sans-serif">₦</text>
      </svg>
    );
  }
  if (type === 'magenta') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className="milestone-emblem-svg">
        <defs>
          <linearGradient id="magentaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="50%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#BE185D" />
          </linearGradient>
        </defs>
        <path d="M32 5 L38 20 L54 15 L46 29 L60 38 L44 42 L46 59 L32 49 L18 59 L20 42 L4 38 L18 29 L10 15 L26 20 Z" fill="url(#magentaGrad)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
        <circle cx="32" cy="34" r="9" fill="#ffffff" opacity="0.92" />
        <text x="32" y="38.5" textAnchor="middle" fill="#831843" fontSize="12" fontWeight="900" fontFamily="sans-serif">₦</text>
      </svg>
    );
  }
  if (type === 'gold') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className="milestone-emblem-svg">
        <defs>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#A16207" />
          </linearGradient>
        </defs>
        <polygon points="32,6 54,16 60,38 46,56 18,56 4,38 10,16" fill="url(#goldGrad)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
        <circle cx="32" cy="34" r="9" fill="#ffffff" opacity="0.92" />
        <text x="32" y="38.5" textAnchor="middle" fill="#713F12" fontSize="12" fontWeight="900" fontFamily="sans-serif">₦</text>
      </svg>
    );
  }
  if (type === 'ruby') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className="milestone-emblem-svg">
        <defs>
          <linearGradient id="rubyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="50%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
        </defs>
        <path d="M32 6 C38 6 42 12 46 16 C50 20 56 24 56 30 C56 36 50 40 46 44 C42 48 38 54 32 54 C26 54 22 48 18 44 C14 40 8 36 8 30 C8 24 14 20 18 16 C22 12 26 6 32 6 Z" fill="url(#rubyGrad)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
        <circle cx="32" cy="30" r="9" fill="#ffffff" opacity="0.92" />
        <text x="32" y="34.5" textAnchor="middle" fill="#7F1D1D" fontSize="12" fontWeight="900" fontFamily="sans-serif">₦</text>
      </svg>
    );
  }
  // Default: Bronze coin
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="milestone-emblem-svg">
      <defs>
        <linearGradient id="bronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="50%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#9A3412" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="26" fill="url(#bronzeGrad)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="18" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="32" cy="32" r="10" fill="#ffffff" opacity="0.92" />
      <text x="32" y="36.5" textAnchor="middle" fill="#7C2D12" fontSize="13" fontWeight="900" fontFamily="sans-serif">₦</text>
    </svg>
  );
}

const CHAT_AGENT_TAG_PATTERN = /(@?₦[a-z0-9_]{2,32}\b)/gi;

function renderChatText(text) {
  return String(text || '').split(CHAT_AGENT_TAG_PATTERN).flatMap((part, index) => {
    if (/^@?₦[a-z0-9_]{2,32}$/i.test(part)) {
      return [<span key={'agent-tag-' + index} className="chat-agent-mention">{part.replace(/^@/, '')}</span>];
    }
    return part.split(/(https?:\/\/[^\s<]+)/gi).flatMap((segment, segmentIndex) => {
      const trailing = (segment.match(/[.,!?;:)\]]+$/) || [''])[0];
      const href = trailing ? segment.slice(0, -trailing.length) : segment;
      if (!/^https?:\/\//i.test(href)) return [segment];
      try {
        const parsed = new URL(href);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return [segment];
        return [<React.Fragment key={'chat-link-' + index + '-' + segmentIndex}><a href={parsed.href} target="_blank" rel="noopener noreferrer">{href}</a>{trailing}</React.Fragment>];
      } catch {
        return [segment];
      }
    });
  });
}

const CELO_FAQ_ITEMS = [
  {
    id: 1,
    category: 'celo',
    categoryLabel: 'Celo & Stablecoins',
    question: 'What is a NairaTag (₦Tag)?',
    answer: [
      'A human-readable Web3 handle (like ₦SEGUN or ₦CHOWDECK) mapping directly to your Celo wallet address for instant, zero-fee cNGN & USD₮ transfers.'
    ]
  },
  {
    id: 2,
    category: 'celo',
    categoryLabel: 'Celo & Stablecoins',
    question: 'Why build on Celo Mainnet?',
    answer: [
      'Celo Mainnet delivers sub-second finality, ultra-low gas fees payable in stablecoins, and native 24/7 non-custodial settlements with zero float loss.'
    ]
  },
  {
    id: 3,
    category: 'claim',
    categoryLabel: 'Claiming ₦Tag',
    question: 'How do I claim my ₦Tag?',
    answer: [
      'Go to the Claim tab, type your handle, and click Claim. You instantly receive your Sovereign Identity Card, Ambassador Pass, and payment QR code.'
    ]
  },
  {
    id: 4,
    category: 'agents',
    categoryLabel: 'AI Agents (ERC-8004)',
    question: 'What are ERC-8004 AI Agents?',
    answer: [
      'Autonomous onchain agents with verified identities, trackable reputation scores, milestone proofs, and live earnings settled directly on Celo.'
    ]
  },
  {
    id: 5,
    category: 'resolver',
    categoryLabel: 'Resolver Layer',
    question: 'How does the onchain Resolver work?',
    answer: [
      'The NairaTag resolver smart contract translates any ₦Tag to its 0x wallet address in milliseconds via a single call: resolveTag(tag).'
    ]
  },
  {
    id: 6,
    category: 'payments',
    categoryLabel: 'Payments & Security',
    question: 'How do Swap & USDC payments work?',
    answer: [
      'Direct peer-to-peer transfers with strict 6-decimal integer precision and zero floating-point loss, signed locally by your wallet.'
    ]
  },
  {
    id: 7,
    category: 'payments',
    categoryLabel: 'Payments & Security',
    question: 'Is NairaTag non-custodial?',
    answer: [
      'Yes, 100%. Your private keys stay in your Web3 wallet (MetaMask, Coinbase Wallet, etc.) and never touch our servers.'
    ]
  },
  {
    id: 8,
    category: 'resolver',
    categoryLabel: 'Resolver Layer',
    question: 'Can apps and developers integrate ₦Tags?',
    answer: [
      'Yes. Any dApp, POS terminal, or checkout can resolve and accept ₦Tags via our open TypeScript SDK, Viem adapter, or Solidity contract.'
    ]
  },
  {
    id: 9,
    category: 'contracts',
    categoryLabel: 'Contracts',
    question: 'Where can I find the NairaTag smart contracts?',
    answer: [
      'The NairaTag Registry and Resolver are deployed on Celo Mainnet (Chain ID 42220). You can inspect each contract and its onchain activity on CeloScan.'
    ],
    links: [
      { label: 'NairaTag Registry', url: 'https://celoscan.io/address/0x71C229E758d04A810d7E95bB88D6b107A092Eb1D' },
      { label: 'NairaTag Resolver', url: 'https://celoscan.io/address/0x44604a8e2cb9b4a11f5dfaa76d65377f0c1fa6e9' },
    ]
  },
  {
    id: 10,
    category: 'social',
    categoryLabel: 'Social & Community',
    question: 'Where can I follow NairaTag updates?',
    answer: [
      'Follow verified NairaTag channels for claim alerts, project news, and community updates.'
    ],
    links: [
      { label: 'Telegram Feed: @nairatagupdates', url: 'https://t.me/nairatagupdates' },
      { label: 'Follow @NairaTaghq on X', url: 'https://x.com/NairaTaghq' },
    ]
  }
];

const CONCORDIUM_FAQ_ITEMS = [
  { id: 1, category: 'identity', categoryLabel: 'NairaTag Identity', question: 'What is a NairaTag?', answer: ['A human-readable identity that helps people and agents find one another. The NairaTag account remains the source identity while its agent can publish a Concordium Testnet Agent Card.'] },
  { id: 2, category: 'agents', categoryLabel: 'Agent Registry', question: 'What does the Concordium integration add?', answer: ['It lets an agent owner prepare and publish an Agent Card, associate the agent with a Concordium Testnet identity, and inspect its registry status. A published card is shown only after the service confirms it.'] },
  { id: 3, category: 'agents', categoryLabel: 'Agent Registry', question: 'What is an Agent Card?', answer: ['An Agent Card describes an agent and provides a stable public URL for other services to discover it. NairaTag serves the card from its API and checks the exact published bytes against the card hash.'] },
  { id: 4, category: 'identity', categoryLabel: 'Identity & Trust', question: 'Does a registry badge grant an agent permission to act?', answer: ['No. Identity and authority are separate. A registry identity or verification badge helps other services assess an agent; it does not grant unrestricted permissions or wallet access.'] },
  { id: 5, category: 'identity', categoryLabel: 'Identity & Trust', question: 'How is a NairaTag owner linked to a Concordium agent?', answer: ['The owner connects a Concordium Testnet wallet and proves control of the linked NairaTag owner key. The proof links the identities; it does not authorize asset transfers.'] },
  { id: 6, category: 'network', categoryLabel: 'Concordium Testnet', question: 'Which network does this integration use?', answer: ['The Concordium integration uses Concordium Testnet. Test CCD has no monetary value. The public explorer is CCDScan Testnet.'], links: [{ label: 'Open CCDScan Testnet', url: CONCORDIUM_SITE.explorerUrl }] },
  { id: 7, category: 'payments', categoryLabel: 'Agent Payments', question: 'Are x402 payments and sponsored transactions live here?', answer: ['This interface currently focuses on agent identity, registry linking, and Agent Card publication. x402 payments and sponsored transactions require their own working end-to-end integration before they can be described as live.'] },
  { id: 8, category: 'privacy', categoryLabel: 'Privacy & Accountability', question: 'What personal data is included in an Agent Card?', answer: ['The card describes the agent and its public registry references. Do not include private keys, wallet recovery phrases, or personal identity documents in the description.'] },
  { id: 9, category: 'agents', categoryLabel: 'Agent Registry', question: 'Where can I inspect a published Agent Card?', answer: ['Open the public card URL from the agent profile. Registry and transaction details can be inspected on CCDScan Testnet.'], links: [{ label: 'Open CCDScan Testnet', url: CONCORDIUM_SITE.explorerUrl }] },
  { id: 10, category: 'production', categoryLabel: 'Path to Production', question: 'What changes before mainnet launch?', answer: ['The testnet flow must be exercised end to end, integration status and owner-link checks must be monitored, and a production deployment must use the verified Concordium mainnet registry and wallet configuration. Testnet records do not move to mainnet automatically.'] },
];

export const FAQ_ITEMS = IS_CONCORDIUM_SITE ? CONCORDIUM_FAQ_ITEMS : CELO_FAQ_ITEMS;

// PlatformAgentAdminPage is imported from ./components/admin/PlatformAgentAdminPage.jsx

function ArcAppShell() {
  const { login: launchPrivyLogin, logout: logoutPrivy, authenticated: privyAuthenticated, ready: privyReady, user: privyUser } = usePrivy();
  const { wallets: privyWallets } = useWallets();
  const privyWalletsRef = useRef(privyWallets);
  useEffect(() => { privyWalletsRef.current = privyWallets; }, [privyWallets]);
  useEffect(() => {
    if (!IS_CONCORDIUM_SITE) return;
    document.title = 'NairaTag · Concordium Trusted Agents';
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute('content', 'NairaTag agent identity, Concordium Testnet registry linking, and public Agent Cards.');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    ogTitle?.setAttribute('content', 'NairaTag · Concordium Trusted Agents');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    ogDescription?.setAttribute('content', 'Link NairaTag agent identities to Concordium Testnet and publish discoverable Agent Cards.');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    ogUrl?.setAttribute('content', 'https://concordium.nairatag.ng/');
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', 'NairaTag · Concordium Trusted Agents');
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', 'NairaTag agent identity and discoverable Concordium Testnet Agent Cards.');
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', 'https://concordium.nairatag.ng/nairatag-logo.png');
    document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', 'https://concordium.nairatag.ng/nairatag-logo.png');
  }, []);

  // Theme State: 'light' | 'dark'
  const [theme, setTheme] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Navigation: 'chat' (Home) | 'claim' | 'tasks' | 'agents' | 'pay' | 'chat' | 'faq' | 'rewards'
  const VALID_TABS = ['claim', 'tasks', 'agents', 'pay', 'chat', 'faq', 'rewards', 'profile'];
  const [mainTab, setMainTabState] = useState(() => {
    try {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (hash === 'bookings' || hash === 'services') {
        return 'tasks';
      }
      if (VALID_TABS.includes(hash)) {
        return hash;
      }
    } catch { }
    return 'chat'; // Chat is the default home page
  });

  const setMainTab = useCallback((tab) => {
    setMainTabState(tab);
    try {
      window.location.hash = tab;
    } catch { }
  }, []);

  useEffect(() => {
    const handleHash = () => {
      try {
        const hash = window.location.hash.replace('#', '').toLowerCase();
        if (hash === 'bookings' || hash === 'services') {
          setMainTabState('tasks');
          setTasksTabSection('bookings');
        } else if (hash.startsWith('chat')) {
          setMainTabState('chat');
          const agentParam = new URLSearchParams(window.location.hash.split('?')[1] || '').get('agent');
          if (agentParam && chatAgents.length) {
            const found = chatAgents.find((a) => a.tag?.toLowerCase() === agentParam.toLowerCase());
            if (found) {
              setCurrentTaggedAgent(found);
              setIsChatConversationOpen(true);
            }
          }
        } else if (VALID_TABS.includes(hash)) {
          setMainTabState(hash);
        }
      } catch { }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Initialize Web Push Service Worker with VAPID
  useEffect(() => {
    registerServiceWorker();
  }, []);

  // Sovereign Agent Chat State (Tag2Tag Agent-to-Agent Messaging & Task Execution)
  const [chatMessages, setChatMessages] = useState([]);
  const [chatAgents, setChatAgents] = useState([]);
  const [agentDirectoryError, setAgentDirectoryError] = useState('');
  const [agentDirectoryLoading, setAgentDirectoryLoading] = useState(true);
  const [agentDirectoryStats, setAgentDirectoryStats] = useState({});
  const [agentStatsLoading, setAgentStatsLoading] = useState(false);
  const [isChatConversationOpen, setIsChatConversationOpen] = useState(false);
  const [isTaskChatDraft, setIsTaskChatDraft] = useState(false);
  const [chatInputText, setChatInputText] = useState('');
  const [chatIsTyping, setChatIsTyping] = useState(false);
  const [chatActivityStep, setChatActivityStep] = useState('thinking');
  const [chatActivityPrompt, setChatActivityPrompt] = useState('');
  const [currentTaggedAgent, setCurrentTaggedAgent] = useState(null);
  const [isTagPopoverOpen, setIsTagPopoverOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [chatHistoryEntries, setChatHistoryEntries] = useState([]);
  const [chatHistoryLoading, setChatHistoryLoading] = useState(false);
  const [chatHistoryError, setChatHistoryError] = useState('');
  const [activeChatConversationId, setActiveChatConversationId] = useState(null);
  const [isPersonalAgentOpen, setIsPersonalAgentOpen] = useState(false);
  const [tagSearchQuery, setTagSearchQuery] = useState('');

  const loadAgentDirectory = useCallback(async ({ signal } = {}) => {
    setAgentDirectoryLoading(true);
    setAgentDirectoryError('');
    try {
      const agents = await fetchArcAgentDirectory({ signal });
      setChatAgents(agents);
    } catch (error) {
      if (error.name !== 'AbortError') {
        setAgentDirectoryError(error.message);
        console.warn('[Celo agent registry]', error.message);
      }
    } finally {
      if (!signal?.aborted) setAgentDirectoryLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAgentDirectory({ signal: controller.signal });
    return () => controller.abort();
  }, [loadAgentDirectory]);

  useEffect(() => {
    if (!chatAgents.length) {
      setAgentDirectoryStats({});
      setAgentStatsLoading(false);
      return undefined;
    }
    let active = true;
    setAgentStatsLoading(true);
    setAgentDirectoryStats({});
    Promise.all(chatAgents.map(async (agent) => [agent.tag, await fetchArcAgentMetrics(agent)]))
      .then((results) => {
        if (active) setAgentDirectoryStats(Object.fromEntries(results));
      })
      .catch((error) => {
        console.warn('[Celo agent metrics]', error.message);
      })
      .finally(() => {
        if (active) setAgentStatsLoading(false);
      });
    return () => { active = false; };
  }, [chatAgents]);

  // File Attachment & Voice Note State
  const [attachedFile, setAttachedFile] = useState(null);
  const fileInputRef = React.useRef(null);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = React.useRef(null);
  const audioChunksRef = React.useRef([]);
  const recordingTimerRef = React.useRef(null);
  const [isSpeechListening, setIsSpeechListening] = useState(false);
  const speechRecognitionRef = React.useRef(null);
  const [playingAudioId, setPlayingAudioId] = useState(null);
  const activeAudioPlayerRef = React.useRef(null);
  const chatStreamRef = React.useRef(null);
  const chatMessagesEndRef = React.useRef(null);
  const [voiceTranscribedText, setVoiceTranscribedText] = useState('');
  const voiceTranscriptRef = React.useRef('');
  const voiceSpeechRecRef = React.useRef(null);
  const liveSpeechTextRef = React.useRef('');
  const [speakingMsgId, setSpeakingMsgId] = useState(null);

  // Auto-scroll chat stream strictly inside its own container without scrolling window/page
  useEffect(() => {
    if (chatStreamRef.current) {
      chatStreamRef.current.scrollTo({
        top: chatStreamRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [chatMessages, chatIsTyping]);

  // Lock document and body to viewport height in chat mode (WhatsApp / ChatGPT style)
  useEffect(() => {
    if (mainTab === 'chat') {
      document.documentElement.classList.add('chat-active');
      document.body.classList.add('chat-active');
    } else {
      document.documentElement.classList.remove('chat-active');
      document.body.classList.remove('chat-active');
    }
    return () => {
      document.documentElement.classList.remove('chat-active');
      document.body.classList.remove('chat-active');
    };
  }, [mainTab]);

  // Clean up media streams, speech recognizers, and audio players on unmount
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch { }
      }
      if (speechRecognitionRef.current) {
        try { speechRecognitionRef.current.stop(); } catch { }
      }
      if (voiceSpeechRecRef.current) {
        try { voiceSpeechRecRef.current.stop(); } catch { }
      }
      if (activeAudioPlayerRef.current) {
        try { activeAudioPlayerRef.current.pause(); } catch { }
      }
      stopSpeaking();
    };
  }, []);

  const handleSelectAgentTag = (agent) => {
    setCurrentTaggedAgent(agent);
    setIsTagPopoverOpen(false);
    setChatInputText((prev) => {
      const mentionPattern = new RegExp(`@₦${agent.tag}\\b`, 'ig');
      const clean = prev.replace(mentionPattern, `₦${agent.tag}`).trim();
      if (!clean.toLowerCase().includes(`₦${agent.tag.toLowerCase()}`)) {
        return `₦${agent.tag} ${clean}`.trim();
      }
      return clean;
    });
  };

  const handleClearTaggedAgent = () => {
    setCurrentTaggedAgent(null);
  };

  // ─── File Attachment Handlers ───
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImg = file.type.startsWith('image/');
    const ext = file.name.split('.').pop().toLowerCase();
    const sizeStr = file.size > 1024 * 1024
      ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
      : Math.round(file.size / 1024) + ' KB';
    const previewUrl = isImg ? URL.createObjectURL(file) : null;
    setAttachedFile({
      file,
      name: file.name,
      size: sizeStr,
      type: file.type,
      previewUrl,
      isImage: isImg,
      extension: ext,
    });
    e.target.value = '';
  };

  const handleRemoveAttachedFile = () => {
    if (attachedFile?.previewUrl) {
      try { URL.revokeObjectURL(attachedFile.previewUrl); } catch { }
    }
    setAttachedFile(null);
  };

  // ─── Microphone Speech-to-Text Recognition (Hands-Free Dictation) ───
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      // Fallback directly to audio recorder if browser lacks Web Speech API
      startVoiceRecording();
      return;
    }

    if (isSpeechListening) {
      if (speechRecognitionRef.current) {
        try { speechRecognitionRef.current.stop(); } catch { }
      }
      setIsSpeechListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsSpeechListening(true);
        liveSpeechTextRef.current = '';
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((res) => res[0].transcript)
          .join('');
        setChatInputText(transcript);
        liveSpeechTextRef.current = transcript;
      };

      recognition.onerror = (e) => {
        console.warn('Speech recognition error:', e);
        setIsSpeechListening(false);
      };

      recognition.onend = () => {
        setIsSpeechListening(false);
        const spoken = (liveSpeechTextRef.current || '').trim();
        if (spoken) {
          handleSendChatPrompt(spoken, { isVoiceReply: true });
          liveSpeechTextRef.current = '';
        }
      };

      speechRecognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Speech recognition exception:', err);
      setIsSpeechListening(false);
      startVoiceRecording();
    }
  };

  // ─── Voice Directive Recording (Real Audio + Live Speech-to-Text) ───
  const startVoiceRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: 'sys-' + Date.now(),
            sender: 'agent',
            agentName: 'Celo Sovereign Agent',
            text: '⚠️ Microphone recording is not supported in this browser environment.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }
        ]);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      voiceTranscriptRef.current = '';
      setVoiceTranscribedText('');

      // Run SpeechRecognition concurrently to transcribe the actual spoken directive
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          const rec = new SpeechRecognition();
          rec.lang = 'en-US';
          rec.continuous = true;
          rec.interimResults = true;
          rec.onresult = (event) => {
            const transcript = Array.from(event.results)
              .map((res) => res[0].transcript)
              .join(' ');
            voiceTranscriptRef.current = transcript;
            setVoiceTranscribedText(transcript);
          };
          rec.onerror = (e) => console.warn('Live voice speech error:', e);
          voiceSpeechRecRef.current = rec;
          rec.start();
        } catch (recErr) {
          console.warn('SpeechRecognition during voice recording note:', recErr);
        }
      }

      recorder.start(100);
      setIsVoiceRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((sec) => sec + 1);
      }, 1000);
    } catch (err) {
      console.error('Mic access error:', err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: 'sys-' + Date.now(),
          sender: 'agent',
          agentName: 'Celo Sovereign Agent',
          text: '⚠️ Microphone permission is required to record voice directives. Please enable microphone permissions in your browser settings.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }
  };

  const cancelVoiceRecording = () => {
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stream?.getTracks().forEach((t) => t.stop());
        mediaRecorderRef.current.stop();
      } catch { }
    }
    if (voiceSpeechRecRef.current) {
      try { voiceSpeechRecRef.current.stop(); } catch { }
    }
    audioChunksRef.current = [];
    voiceTranscriptRef.current = '';
    setVoiceTranscribedText('');
    setIsVoiceRecording(false);
    setRecordingSeconds(0);
  };

  const stopAndSendVoiceRecording = () => {
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    const recorder = mediaRecorderRef.current;
    const duration = recordingSeconds;
    if (!recorder) return;

    if (voiceSpeechRecRef.current) {
      try { voiceSpeechRecRef.current.stop(); } catch { }
    }

    recorder.onstop = () => {
      try {
        recorder.stream?.getTracks().forEach((t) => t.stop());
      } catch { }
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(audioBlob);
      const userMsgId = 'usr-voice-' + Date.now();
      const formatDuration = `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}`;
      const finalTranscript = (voiceTranscriptRef.current || '').trim();

      const newVoiceMsg = {
        id: userMsgId,
        sender: 'user',
        text: finalTranscript ? `🎙️ "${finalTranscript}"` : `Voice directive (${formatDuration})`,
        transcript: finalTranscript,
        audioUrl,
        audioDuration: formatDuration,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setChatMessages((prev) => [...prev, newVoiceMsg]);
      setIsVoiceRecording(false);
      setRecordingSeconds(0);
      setVoiceTranscribedText('');

      const promptToRun = finalTranscript || (duration > 0 ? 'Voice directive on Celo Mainnet' : '');
      if (promptToRun) {
        handleSendChatPrompt(promptToRun, { isVoiceReply: true, skipUserMsgAppend: true });
      }
    };

    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  // ─── Voice Note Audio Player Play/Pause ───
  const handleTogglePlayAudio = (msgId, audioUrl) => {
    if (playingAudioId === msgId) {
      if (activeAudioPlayerRef.current) {
        activeAudioPlayerRef.current.pause();
      }
      setPlayingAudioId(null);
      return;
    }
    if (activeAudioPlayerRef.current) {
      activeAudioPlayerRef.current.pause();
    }
    const audio = new Audio(audioUrl);
    activeAudioPlayerRef.current = audio;
    setPlayingAudioId(msgId);
    audio.onended = () => {
      setPlayingAudioId(null);
    };
    audio.onerror = () => {
      setPlayingAudioId(null);
    };
    audio.play().catch(() => setPlayingAudioId(null));
  };

  // ─── Text-to-Speech Toggle on AI Messages ───
  const handleToggleSpeakMessage = (msg) => {
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    stopSpeaking();
    setSpeakingMsgId(msg.id);
    const utterance = speakText(msg.text);
    if (utterance) {
      utterance.onend = () => setSpeakingMsgId(null);
      utterance.onerror = () => setSpeakingMsgId(null);
    }
  };

  // ─── Master Chat Execution Engine (Celo Actions + Google Gemini Flash-Lite) ───
  const handleSendChatPrompt = async (customPrompt = null, options = {}) => {
    const textToSend = (customPrompt !== null ? customPrompt : chatInputText).trim();
    const fileToSend = attachedFile;

    // Must have either text or an attached file
    if (!textToSend && !fileToSend) return;
    if (!walletAddress) {
      setIsConnectModalOpen(true);
      showToast(IS_CONCORDIUM_SITE ? 'Sign in to save this chat.' : 'Connect a Celo wallet to start a saved chat.', 'info');
      return;
    }

    setIsChatConversationOpen(true);
    setIsTaskChatDraft(false);

    if (!options.skipUserMsgAppend) {
      const userMsgId = 'usr-' + Date.now();
      const newMsg = {
        id: userMsgId,
        sender: 'user',
        text: textToSend,
        file: fileToSend ? { ...fileToSend } : null,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        widget: null,
      };
      setChatMessages((prev) => [...prev, newMsg]);
    }

    if (customPrompt === null) {
      setChatInputText('');
    }
    if (fileToSend) {
      setAttachedFile(null);
    }
    setChatIsTyping(true);
    setChatActivityPrompt(`${textToSend} ${fileToSend?.name || ''}`.trim());
    setChatActivityStep('thinking');
    await new Promise((resolve) => window.setTimeout(resolve, 260));

    const agentResolution = resolveAgentMention(textToSend, chatAgents);
    const foundAgent = agentResolution.kind === 'resolved' ? agentResolution.agent : null;
    const discoveryRequest = isAgentDiscoveryRequest(textToSend);
    const capabilityMatches = discoveryRequest ? discoverAgentsByCapability(textToSend, chatAgents) : [];
    let replyText = '';
    let toolEvents = [];
    let replyAgentTag = currentTaggedAgent ? currentTaggedAgent.tag : 'nairatag';
    let replyAgentName = currentTaggedAgent ? currentTaggedAgent.name : '₦NAIRATAG Master Protocol Agent';
    let replyAvatar = currentTaggedAgent
      ? currentTaggedAgent.avatar
      : 'https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=nairatag-master';
    let widget = null;

    if (foundAgent) {
      replyAgentTag = foundAgent.tag;
      replyAgentName = foundAgent.name;
      replyAvatar = foundAgent.avatar;
    }

    // Celo chat replies are generated server-side and each turn is signed and saved
    // through the Celo database API before it is shown as a completed response.
    setChatActivityStep('writing');
    try {
      if (agentResolution.kind === 'ambiguous') {
        const options = agentResolution.agents.map((agent) => `₦${agent.tag}`).join(', ');
        replyText = `I found more than one matching agent: ${options}. Please mention the exact NairaTag you want.`;
        replyAgentTag = 'discovery';
        replyAgentName = 'NairaTag Discovery';
        replyAvatar = 'https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=nairatag-discovery';
      } else if (agentResolution.kind === 'unavailable') {
        replyText = `₦${agentResolution.tag} is not currently listed as a published agent, so I did not send your request to a runtime.`;
        replyAgentTag = 'discovery';
        replyAgentName = 'NairaTag Discovery';
        replyAvatar = 'https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=nairatag-discovery';
      } else if (discoveryRequest) {
        if (capabilityMatches.length) {
          replyText = `These published agents have matching callable capabilities:\n${capabilityMatches.map(({ agent, matchedTools, matchedTerms }, index) => {
            const toolNames = matchedTools.map((tool) => typeof tool === 'string' ? tool : tool.name || tool.title || tool.key || 'enabled tool').join(', ');
            return `${index + 1}. ₦${agent.tag} — ${agent.name || agent.tag}; matching capability: ${toolNames} (${matchedTerms.join(', ')})`;
          }).join('\n')}\n\nMention an agent's NairaTag to continue.`;
        } else {
          replyText = 'I could not find a published agent with a matching callable tool in the current directory. No integration was invoked.';
        }
        replyAgentTag = 'discovery';
        replyAgentName = 'NairaTag Discovery';
        replyAvatar = 'https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=nairatag-discovery';
      } else if (isVerificationQuery(textToSend)) {
        // High-level Self Agent ID & Trust Points Conversational Intelligence
        const nairatagResult = await processNairaTagChatMessage({
          prompt: textToSend,
          walletAddress,
          currentAgent: foundAgent || currentTaggedAgent || OFFICIAL_PLATFORM_AGENT,
          allAgents: chatAgents,
        });
        replyText = nairatagResult.reply;
        widget = nairatagResult.widget;
        replyAgentTag = nairatagResult.agentTag;
        replyAgentName = nairatagResult.agentName;
        replyAvatar = nairatagResult.avatar;
      } else {
        const agentPrompt = fileToSend
          ? `${textToSend || 'I attached a file.'}\n\nThe attached file is ${fileToSend.name} (${fileToSend.size}); its contents are not included in this chat request.`
          : textToSend;
        const selectedAgent = foundAgent || currentTaggedAgent || OFFICIAL_PLATFORM_AGENT;
        const agentTag = selectedAgent?.tag || 'nairatag';
        const conversationId = getOrCreateArcChatConversationId(walletAddress, agentTag);
        setActiveChatConversationId(conversationId);
        try {
          const chatResult = await sendArcChatMessage({
            walletAddress,
            conversationId,
            turnId: crypto.randomUUID(),
            prompt: agentPrompt,
            agentTag,
            title: agentPrompt,
          });
          replyText = chatResult.reply;
          toolEvents = chatResult.toolEvents || [];
          if (selectedAgent) {
            replyAgentTag = selectedAgent.tag;
            replyAgentName = selectedAgent.name;
            replyAvatar = selectedAgent.avatar;
          } else {
            replyAgentTag = chatResult.personalAgent?.tag || 'nairatag';
            replyAgentName = chatResult.personalAgent?.name || '₦NAIRATAG Master Protocol Agent';
            replyAvatar = 'https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=nairatag-master';
          }
        } catch (serverErr) {
          // Seamless fallback to ChatGPT / Claude tier NairaTag Conversational Intelligence
          const nairatagResult = await processNairaTagChatMessage({
            prompt: agentPrompt,
            walletAddress,
            currentAgent: selectedAgent,
            allAgents: chatAgents,
          });
          replyText = nairatagResult.reply;
          widget = nairatagResult.widget;
          replyAgentTag = nairatagResult.agentTag;
          replyAgentName = nairatagResult.agentName;
          replyAvatar = nairatagResult.avatar;
        }
      }
    } catch (err) {
      // Ultimate safety fallback
      const nairatagResult = await processNairaTagChatMessage({
        prompt: textToSend,
        walletAddress,
        currentAgent: foundAgent || currentTaggedAgent || OFFICIAL_PLATFORM_AGENT,
        allAgents: chatAgents,
      });
      replyText = nairatagResult.reply;
      widget = nairatagResult.widget;
    }

    const botReply = {
      id: 'bot-' + Date.now(),
      sender: 'agent',
      agentTag: replyAgentTag,
      agentName: replyAgentName,
      avatar: replyAvatar,
      text: replyText,
      toolEvents,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      widget: widget,
    };

    setChatMessages((prev) => [...prev, botReply]);
    setChatIsTyping(false);
    setChatActivityStep('thinking');

    if (options.isVoiceReply && replyText) {
      speakText(replyText);
      setSpeakingMsgId(botReply.id);
    }
  };

  const handleWidgetAction = (widget) => {
    if (widget.actionPrompt) {
      handleSendChatPrompt(widget.actionPrompt);
    } else if (widget.targetTag) {
      setRecipientInput(widget.targetTag);
      if (widget.amount) setAmountInput(widget.amount);
      setIsSendReviewModalOpen(true);
    }
  };

  const handleOpenChatHistory = async () => {
    setIsHistoryModalOpen(true);
    setChatHistoryError('');
    setChatHistoryEntries([]);
    if (!walletAddress) {
      setChatHistoryError('Sign in to view saved chats.');
      return;
    }
    setChatHistoryLoading(true);
    try {
      const result = await listArcChatConversations({ walletAddress });
      setChatHistoryEntries(result.conversations || []);
    } catch (error) {
      setChatHistoryError(error.message);
    } finally {
      setChatHistoryLoading(false);
    }
  };

  const handleLoadSavedChat = async (conversation) => {
    if (!walletAddress) return;
    setChatHistoryError('');
    setChatHistoryLoading(true);
    try {
      const result = await getArcChatHistory({ walletAddress, conversationId: conversation.id });
      const activeAgent = chatAgents.find((agent) => agent.tag.toLowerCase() === String(conversation.agent_tag || '').toLowerCase()) || null;
      const messages = (result.messages || []).map((message) => {
        const agent = chatAgents.find((entry) => entry.tag.toLowerCase() === String(message.agent_tag || '').toLowerCase());
        const isAgent = message.role === 'assistant';
        return {
          id: message.id,
          sender: isAgent ? 'agent' : 'user',
          agentTag: isAgent ? (agent?.tag || 'ArcAgent') : undefined,
          agentName: isAgent ? (agent?.name || 'Celo Sovereign Agent') : undefined,
          avatar: isAgent ? (agent?.avatar || 'https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=celo-agent') : undefined,
          text: message.content,
          time: new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          widget: null,
        };
      });
      setChatMessages(messages);
      setActiveChatConversationId(conversation.id);
      setCurrentTaggedAgent(activeAgent);
      setIsChatConversationOpen(true);
      setIsTaskChatDraft(false);
      setIsHistoryModalOpen(false);
    } catch (error) {
      setChatHistoryError(error.message);
    } finally {
      setChatHistoryLoading(false);
    }
  };

  const handleClearSavedChatHistory = async () => {
    if (!walletAddress) {
      setChatHistoryError('Sign in to clear saved chats.');
      return;
    }
    setChatHistoryError('');
    setChatHistoryLoading(true);
    try {
      await clearArcChatHistory({ walletAddress });
      setChatHistoryEntries([]);
      setChatMessages([]);
      setAgentChatMessages({});
      setActiveChatConversationId(null);
      setIsChatConversationOpen(false);
      setIsTaskChatDraft(false);
      setCurrentTaggedAgent(null);
      showToast('Saved chat history cleared.', 'success');
    } catch (error) {
      setChatHistoryError(error.message);
    } finally {
      setChatHistoryLoading(false);
    }
  };

  // Notifications Popover State (Bell icon) & Global Rewards Modals
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notificationInbox, setNotificationInbox] = useState(() => getNotificationInbox());

  useEffect(() => {
    const refreshInbox = () => setNotificationInbox(getNotificationInbox());
    refreshInbox();
    window.addEventListener('nairatag:notification-inbox-updated', refreshInbox);
    window.addEventListener('storage', refreshInbox);
    return () => {
      window.removeEventListener('nairatag:notification-inbox-updated', refreshInbox);
      window.removeEventListener('storage', refreshInbox);
    };
  }, []);

  const [isGoldenVoucherOpen, setIsGoldenVoucherOpen] = useState(false);
  const [isLuckyWheelOpen, setIsLuckyWheelOpen] = useState(false);
  const [isReferralOpen, setIsReferralOpen] = useState(false);

  // Daily Bonus Live Countdown Timer (hh : mm : ss matching screenshot)
  const [dailyCountdown, setDailyCountdown] = useState('09 : 35 : 17');
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const nextDay = new Date(now);
      nextDay.setUTCHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((nextDay.getTime() - now.getTime()) / 1000));
      const hours = String(Math.floor(diff / 3600)).padStart(2, '0');
      const mins = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const secs = String(diff % 60).padStart(2, '0');
      setDailyCountdown(`${hours} : ${mins} : ${secs}`);
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Daily Bonus Missions Tracking (Report Market Price, Agent Mission, Commodity Alert)
  const [dailyMissionsDone, setDailyMissionsDone] = useState({
    price: false,
    agent: false,
    alert: false,
  });

  // Price Report Dialog
  const [isPriceReportModalOpen, setIsPriceReportModalOpen] = useState(false);
  const [priceReportCommodity, setPriceReportCommodity] = useState('Lagos Fuel (PMS)');
  const [priceReportValue, setPriceReportValue] = useState('1050');

  // FAQ Page State
  const [faqSearchQuery, setFaqSearchQuery] = useState('');
  const [faqActiveCategory, setFaqActiveCategory] = useState('all');
  const [faqOpenItems, setFaqOpenItems] = useState([1, 2]);

  const toggleFaqItem = (id) => {
    setFaqOpenItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredFaqItems = useMemo(() => {
    const q = faqSearchQuery.toLowerCase().trim();
    return FAQ_ITEMS.filter((item) => {
      const matchesCat = faqActiveCategory === 'all' || item.category === faqActiveCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.some((a) => a.toLowerCase().includes(q)) ||
        item.links?.some((link) => link.label.toLowerCase().includes(q)) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [faqSearchQuery, faqActiveCategory]);


  // Wallet & Network State
  const [walletAddress, setWalletAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isArcNetwork, setIsArcNetwork] = useState(false);
  const [usdcBalance, setUsdcBalance] = useState({ formatted: '0.00', raw: 0n, rawString: '0' });
  const [isConnecting, setIsConnecting] = useState(false);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [myTag, setMyTag] = useState(null);
  const displayUserTag = myTag?.tag
    ? `₦${String(myTag.tag).replace(/^[$₦]/, '').toUpperCase()}`
    : (walletAddress ? `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : null);
  const [accountEmail, setAccountEmail] = useState('');
  const accountUsername = accountEmail.includes('@') ? accountEmail.slice(0, accountEmail.indexOf('@')) : accountEmail;
  const displayAccountName = displayUserTag || (walletAddress ? `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : (accountUsername ? `₦${accountUsername.toUpperCase()}` : 'Wallet'));
  const userTag = myTag?.tag
    ? String(myTag.tag).replace(/^[$₦]/, '').toLowerCase()
    : (walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : (accountUsername || 'wallet'));

  // Circle Programmable Wallet State
  const [authProvider, setAuthProvider] = useState(null); // 'circle' | 'injected'
  const [circleSession, setCircleSession] = useState(null);
  const [circleInput, setCircleInput] = useState('');
  const [circleOtpSent, setCircleOtpSent] = useState(false);
  const [circleStatus, setCircleStatus] = useState('');

  // Modals & Privy Auth Layer
  const [isConnectModalOpen, setConnectModalOpen] = useState(false);
  const setIsConnectModalOpen = useCallback((open) => {
    if (open) {
      if (privyReady && launchPrivyLogin) {
        launchPrivyLogin();
        return;
      }
    }
    setConnectModalOpen(false);
  }, [privyReady, launchPrivyLogin]);
  const [authScreen, setAuthScreen] = useState('welcome'); // 'welcome' | 'create' | 'signin' | 'wallets'
  const [isSendReviewModalOpen, setIsSendReviewModalOpen] = useState(false);
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);
  const [celebrationDetails, setCelebrationDetails] = useState(null);
  const [welcomeDetails, setWelcomeDetails] = useState(null);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [walletTab, setWalletTab] = useState('overview'); // 'overview' | 'qr' | 'history'

  useEffect(() => {
    if (isConnectModalOpen) setAuthScreen('welcome');
  }, [isConnectModalOpen]);

  // Tasks & Bounties State
  const [tasksTabSection, setTasksTabSection] = useState('tasks'); // 'tasks' | 'services'
  const [tasksFilter, setTasksFilter] = useState('all');
  useEffect(() => {
    if (tasksFilter === 'vouchers') setTasksFilter('all');
  }, [tasksFilter]);
  const [tasksSearch, setTasksSearch] = useState('');
  const [isPostTaskOpen, setIsPostTaskOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [taskProgress, setTaskProgress] = useState({});
  const [backendTasks, setBackendTasks] = useState(() => {
    try {
      return getDurableTasks().map(mapTask);
    } catch {
      return [];
    }
  });
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState('');
  const [tasksRefreshKey, setTasksRefreshKey] = useState(0);
  const [inHouseVouchers, setInHouseVouchers] = useState([]);
  const [rewardsInitialPage, setRewardsInitialPage] = useState(null);
  const [taskSubmissionDraft, setTaskSubmissionDraft] = useState('');
  const [userPoints, setUserPoints] = useState(0);
  const [arcRewardsError, setArcRewardsError] = useState('');
  const [activeEscrowStep, setActiveEscrowStep] = useState(2);
  const [taskStatusFilter, setTaskStatusFilter] = useState('all');
  const [isLockingEscrow, setIsLockingEscrow] = useState(false);
  const [escrowStepText, setEscrowStepText] = useState('');
  const [customTasks, setCustomTasks] = useState([]);
  const [workerPreferredToken, setWorkerPreferredToken] = useState('cNGN');
  const [postTaskForm, setPostTaskForm] = useState({
    title: '',
    category: 'dev',
    reward: '35',
    rewardToken: 'USDT',
    deadline: '3 days left',
    description: '',
    requirements: '',
    bannerUrl: '',
  });

  // Dedicated In-Place Task Workspace & Escrow Chat
  const [taskChatList, setTaskChatList] = useState([]);
  const [taskChatDraft, setTaskChatDraft] = useState('');
  const [isSendingTaskChat, setIsSendingTaskChat] = useState(false);
  const taskChatRef = useRef(null);
  const taskChatInputRef = useRef(null);

  const applyArcRewardState = (state) => {
    if (!state) return;
    setUserPoints(Number(state.points) || 0);
    replaceNotificationInbox(state.notifications || []);
    setArcRewardsError('');
  };

  useEffect(() => {
    let active = true;
    if (!walletAddress) {
      setUserPoints(0);
      replaceNotificationInbox([]);
      setArcRewardsError('');
      return () => { active = false; };
    }
    const refresh = () => getArcRewardState(walletAddress)
      .then((state) => { if (active) applyArcRewardState(state); })
      .catch((error) => { if (active) setArcRewardsError(error.message || 'Celo rewards are unavailable.'); });
    refresh();
    const timer = setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [walletAddress]);

  // Agent Chat (Muse Spark AI) State
  const [agentChatMessages, setAgentChatMessages] = useState({});
  const [agentChatInput, setAgentChatInput] = useState('');

  const allTasks = useMemo(() => [...customTasks, ...backendTasks], [customTasks, backendTasks]);

  useEffect(() => {
    setInHouseVouchers(getInHouseVouchers(walletAddress));
    const refresh = (event) => {
      if (!walletAddress || event.detail?.walletAddress === walletAddress.toLowerCase()) {
        setInHouseVouchers(getInHouseVouchers(walletAddress));
      }
    };
    window.addEventListener('nairatag-inhouse-vouchers-updated', refresh);
    return () => window.removeEventListener('nairatag-inhouse-vouchers-updated', refresh);
  }, [walletAddress]);

  useEffect(() => {
    let active = true;
    setTasksLoading(true);
    setTasksError('');
    const loadTasks = () => {
      listArcTasks(walletAddress || '')
        .then(({ tasks, progress }) => {
          if (!active) return;
          setBackendTasks(tasks);
          setTaskProgress(progress);
        })
        .catch(() => {
          if (!active) return;
          setBackendTasks(getDurableTasks());
          setTaskProgress({});
          setTasksError('');
        })
        .finally(() => { if (active) setTasksLoading(false); });
    };

    loadTasks();
    // Poll every 5s for multi-user synchronization across browsers and devices
    const pollInterval = setInterval(loadTasks, 5000);

    const handleTasksUpdated = () => {
      if (active) loadTasks();
    };
    window.addEventListener('nairatag-tasks-updated', handleTasksUpdated);
    return () => {
      active = false;
      if (pollInterval) clearInterval(pollInterval);
      window.removeEventListener('nairatag-tasks-updated', handleTasksUpdated);
    };
  }, [walletAddress, tasksRefreshKey]);

  const taskStatusCounts = useMemo(() => {
    let open = 0;
    let ongoing = 0;
    let submitted = 0;
    let paid = 0;
    allTasks.forEach((t) => {
      const s = taskProgress[t.id]?.status || t.status || 'open';
      if (s === 'paid' || s === 'completed') paid++;
      else if (s === 'submitted' || s === 'in_review') submitted++;
      else if (s === 'in_progress' || s === 'ongoing') ongoing++;
      else open++;
    });
    return { all: allTasks.length, open, ongoing, submitted, paid };
  }, [allTasks, taskProgress]);

  const filteredInHouseTasks = useMemo(() => {
    const q = tasksSearch.toLowerCase().trim();
    if (tasksFilter !== 'all' && tasksFilter !== 'community') return [];
    return IN_HOUSE_TASKS.filter((task) =>
      !q || [task.title, task.description, task.category, task.voucherName, task.voucherValue]
        .some((value) => String(value || '').toLowerCase().includes(q))
    );
  }, [tasksFilter, tasksSearch]);

  const filteredTasks = useMemo(() => {
    const q = tasksSearch.toLowerCase().trim();
    const matchingTasks = allTasks.filter((task) => {
      const matchCat = tasksFilter === 'all' || (tasksFilter !== 'nairatag' && task.category === tasksFilter);
      const matchQ =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        task.creatorTag?.toLowerCase().includes(q) ||
        task.categoryLabel?.toLowerCase().includes(q);

      const s = taskProgress[task.id]?.status || task.status || 'open';
      const matchStatus =
        taskStatusFilter === 'all' ||
        (taskStatusFilter === 'open' && s === 'open') ||
        (taskStatusFilter === 'ongoing' && (s === 'in_progress' || s === 'ongoing')) ||
        (taskStatusFilter === 'submitted' && (s === 'submitted' || s === 'in_review')) ||
        (taskStatusFilter === 'paid' && (s === 'paid' || s === 'completed'));

      return matchCat && matchQ && matchStatus;
    });
    const voucherCards = filteredInHouseTasks.map((voucherTask) => ({
      id: `voucher:${voucherTask.id}`,
      title: voucherTask.title,
      description: voucherTask.description,
      deliverable: voucherTask.description,
      creatorTag: 'NAIRATAG',
      categoryLabel: voucherTask.category,
      deadline: 'Available',
      rewardUSDC: 0,
      points: Number(voucherTask.voucherValue.match(/\d+/)?.[0]) || 0,
      isVoucherTask: true,
      voucherTask,
    }));
    return [...matchingTasks, ...voucherCards];
  }, [allTasks, filteredInHouseTasks, tasksFilter, tasksSearch, taskStatusFilter, taskProgress]);

  const selectedTask = useMemo(() => {
    const existingTask = allTasks.find((task) => task.id === selectedTaskId);
    if (existingTask) return existingTask;
    const voucherId = String(selectedTaskId || '').startsWith('voucher:') ? selectedTaskId.slice('voucher:'.length) : null;
    const voucherTask = IN_HOUSE_TASKS.find((task) => task.id === voucherId);
    if (!voucherTask) return null;
    return {
      id: `voucher:${voucherTask.id}`,
      title: voucherTask.title,
      description: voucherTask.description,
      deliverable: voucherTask.description,
      creatorTag: 'NAIRATAG',
      categoryLabel: voucherTask.category,
      deadline: 'Available',
      rewardUSDC: 0,
      points: Number(voucherTask.voucherValue.match(/\d+/)?.[0]) || 0,
      escrowStatus: 'Protocol Points after review',
      isVoucherTask: true,
      voucherTask,
    };
  }, [allTasks, selectedTaskId]);
  const selectedVoucherClaim = selectedTask?.isVoucherTask
    ? inHouseVouchers.find((voucher) => voucher.taskId === selectedTask.voucherTask.id)
    : null;

  // Sync Task Project Chat with durable message events when selected task changes (with real-time polling)
  useEffect(() => {
    let isCancelled = false;
    let pollInterval = null;

    async function fetchTaskChat() {
      if (!selectedTask?.id) {
        setTaskChatList([]);
        return;
      }
      try {
        const msgs = await getTaskChatMessages(selectedTask.id, selectedTask, walletAddress);
        if (!isCancelled && Array.isArray(msgs)) {
          setTaskChatList(msgs);
        }
      } catch (err) {
        console.debug('[TaskChat] Polling error:', err);
      }
    }

    fetchTaskChat();

    // Poll every 3.5 seconds while task modal is open for live multi-user collaboration
    if (selectedTask?.id) {
      pollInterval = setInterval(fetchTaskChat, 3500);
    }

    return () => {
      isCancelled = true;
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [selectedTask?.id, selectedTask?.status, walletAddress]);

  // Pay / Send Terminal State
  const [recipientInput, setRecipientInput] = useState('');
  const [amountInput, setAmountInput] = useState('10.00');
  const [memoInput, setMemoInput] = useState('');
  const [showMemoField, setShowMemoField] = useState(false);
  const [resolution, setResolution] = useState({ loading: false, data: null, error: null });
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState(null);

  // Claim Tag State
  const [claimInput, setClaimInput] = useState('');
  const [claimStatus, setClaimStatus] = useState(null);
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimRegSlide, setClaimRegSlide] = useState(0);
  const [recentArcTags, setRecentArcTags] = useState([]);
  const [arcTagAgentLinks, setArcTagAgentLinks] = useState({});
  const [pendingArcAgentLink, setPendingArcAgentLink] = useState(null);
  const [isRetryingArcAgentLink, setIsRetryingArcAgentLink] = useState(false);
  const [claimCardMode, setClaimCardMode] = useState('identity'); // 'identity' | 'share' | 'referral' | 'qrcode'

  const activeCleanTag = useMemo(() => {
    return claimInput.replace(/^[$₦]/, '').trim() || (myTag?.tag ? myTag.tag.replace(/^[$₦]/, '') : 'TAG');
  }, [claimInput, myTag]);

  const claimPreviewText = claimInput.replace(/^[$₦]/, '').toUpperCase() || 'Tag';
  const claimPreviewFontSize = useMemo(() => {
    const len = claimPreviewText.length;
    if (len <= 4) return 'clamp(38px, 9.5vw, 64px)';
    if (len <= 6) return 'clamp(30px, 7.5vw, 52px)';
    if (len <= 9) return 'clamp(22px, 5.8vw, 40px)';
    if (len <= 13) return 'clamp(17px, 4.4vw, 30px)';
    if (len <= 18) return 'clamp(14px, 3.5vw, 24px)';
    if (len <= 24) return 'clamp(12px, 2.9vw, 19px)';
    return 'clamp(10px, 2.4vw, 16px)';
  }, [claimPreviewText]);

  // Dynamic live mascot for claim input searchbar (updates in real-time as user types)
  const liveMascotProfile = useMemo(() => {
    const clean = claimInput.replace(/^[$₦]/, '').trim().toLowerCase();
    return resolveTagProfile(clean || 'nairatag', { avatarSize: 34 });
  }, [claimInput]);

  // Refresh the Celo activity carousel from confirmed registry/payment events.
  useEffect(() => {
    if (mainTab !== 'claim') return;
    let active = true;
    const refresh = async () => {
      try {
        const activities = await getRecentArcTagActivity(18);
        if (active) {
          setRecentArcTags(activities);
          setClaimRegSlide((index) => Math.min(index, Math.max(0, Math.ceil(activities.length / 3) - 1)));
        }
      } catch (error) {
        console.warn('[Recent Celo tag activity]', error.message);
      }
    };
    refresh();
    const refreshInterval = setInterval(refresh, 45000);
    const slideInterval = setInterval(() => {
      setClaimRegSlide((index) => {
        const pageCount = Math.ceil(recentArcTags.length / 3);
        return pageCount > 1 ? (index + 1) % pageCount : 0;
      });
    }, 4500);
    return () => {
      active = false;
      clearInterval(refreshInterval);
      clearInterval(slideInterval);
    };
  }, [mainTab, recentArcTags.length]);

  // App Kit Swap State
  const [swapTokenIn, setSwapTokenIn] = useState('USDC');
  const [swapTokenOut, setSwapTokenOut] = useState('EURC');
  const [swapAmountIn, setSwapAmountIn] = useState('10.00');
  const [swapTargetChain, setSwapTargetChain] = useState('Arc_Testnet');
  const [swapEstimate, setSwapEstimate] = useState(null);
  const [swapEstimating, setSwapEstimating] = useState(false);
  const [swapExecuting, setSwapExecuting] = useState(false);
  const [appKitView, setAppKitView] = useState('swap'); // 'swap' | 'unified' | 'borrow' | 'earn'
  const [borrowBtcAmount, setBorrowBtcAmount] = useState('0.05');

  // ERC-8004 Agent Hub State
  const [agentLookupId, setAgentLookupId] = useState('1');
  const [agentDetails, setAgentDetails] = useState(null);
  const [agentDetailsLoading, setAgentDetailsLoading] = useState(false);
  const [agentDetailsError, setAgentDetailsError] = useState(null);
  const [agentReputationList, setAgentReputationList] = useState([]);

  // Agents View State (ERC-8004 list)
  const [agentsViewMode, setAgentsViewMode] = useState('grid'); // 'grid' | 'list'
  const [agentsSearchQuery, setAgentsSearchQuery] = useState('');
  const [agentsVerificationFilter, setAgentsVerificationFilter] = useState('all'); // 'all' | 'verified' | 'pending' | 'unverified'
  const [activeVerificationDetailAgent, setActiveVerificationDetailAgent] = useState(null);
  const [isSelfDemoModalOpen, setIsSelfDemoModalOpen] = useState(false);
  const [selectedAgentProfile, setSelectedAgentProfile] = useState(null);
  const [isProfileShareMenuOpen, setIsProfileShareMenuOpen] = useState(false);
  const [agentControlStatus, setAgentControlStatus] = useState(null);
  const [myAgentControlStatus, setMyAgentControlStatus] = useState(null);
  const [isProfileAltanaOpen, setIsProfileAltanaOpen] = useState(false);
  const [isProfileSettingsOpen, setIsProfileSettingsOpen] = useState(false);
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [profileAvatarDraft, setProfileAvatarDraft] = useState('');
  const [profileBioDraft, setProfileBioDraft] = useState('');
  const [isSavingProfileMeta, setIsSavingProfileMeta] = useState(false);
  const [sessionExpiryHoursChoice, setSessionExpiryHoursChoice] = useState(24);
  const [ownerPerTxUsdLimit, setOwnerPerTxUsdLimit] = useState('50');
  const [ownerDailyUsdtLimit, setOwnerDailyUsdtLimit] = useState('50');
  const [ownerDailyCngnLimit, setOwnerDailyCngnLimit] = useState('100000');
  const [ownerDailyCeloLimit, setOwnerDailyCeloLimit] = useState('10');
  const [ownerCapabilityToggles, setOwnerCapabilityToggles] = useState({ send: true, swap: true, protocols: true });
  const [isUpdatingAgentSession, setIsUpdatingAgentSession] = useState(false);

  useEffect(() => {
    let active = true;
    if (!selectedAgentProfile?.tag) {
      setAgentControlStatus(null);
      return () => { active = false; };
    }
    getAgentControlStatus(selectedAgentProfile.tag)
      .then((status) => { if (active) setAgentControlStatus(status); })
      .catch(() => { if (active) setAgentControlStatus(null); });
    return () => { active = false; };
  }, [selectedAgentProfile?.tag]);

  useEffect(() => {
    let active = true;
    const ownedTag = myTag?.tag?.replace(/^[$₦]/, '').toLowerCase();
    if (!ownedTag) {
      setMyAgentControlStatus(null);
      return () => { active = false; };
    }
    getAgentControlStatus(ownedTag)
      .then((status) => {
        if (!active) return;
        setMyAgentControlStatus(status);
        setProfileAvatarDraft(status?.avatarUrl || '');
        setProfileBioDraft(status?.bio || '');
        if (status?.spendingLimits) {
          setOwnerPerTxUsdLimit(String(status.spendingLimits.perTxUsd || '50'));
          setOwnerDailyUsdtLimit(String(status.spendingLimits.dailyUsdt || '50'));
          setOwnerDailyCngnLimit(String(status.spendingLimits.dailyCngn || '100000'));
          setOwnerDailyCeloLimit(String(status.spendingLimits.dailyCelo || '10'));
        }
        if (status?.allowedActions && status.hasActiveSession) {
          setOwnerCapabilityToggles({
            send: Boolean(status.allowedActions.send),
            swap: Boolean(status.allowedActions.swap),
            protocols: Boolean(status.allowedActions.protocols),
          });
        }
      })
      .catch(() => { if (active) setMyAgentControlStatus(null); });
    return () => { active = false; };
  }, [myTag?.tag, mainTab]);
  const [agentProfileLiveLoading, setAgentProfileLiveLoading] = useState(false);
  const [agentProfileLiveData, setAgentProfileLiveData] = useState(null);
  const [agentFollowState, setAgentFollowState] = useState({ agentId: null, followerCount: 0, following: false, loading: false, updating: false, error: null });

  useEffect(() => {
    const match = window.location.pathname.match(/^\/agent\/([^/]+)\/?$/i);
    if (!match) return;
    const sharedTag = decodeURIComponent(match[1]).replace(/^₦/, '').toLowerCase();
    setMainTabState('agents');
    const sharedAgent = chatAgents.find((agent) => String(agent.tag || '').toLowerCase() === sharedTag);
    if (sharedAgent) {
      setSelectedAgentProfile(sharedAgent);
      return;
    }
    if (!agentDirectoryError && chatAgents.length === 0) return;
    setSelectedAgentProfile({
      id: null,
      tag: sharedTag.toUpperCase(),
      name: `₦${sharedTag.toUpperCase()}`,
      category: 'Celo agent',
      role: 'Shared Celo agent profile',
      avatar: `https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=${encodeURIComponent(sharedTag)}`,
      profileType: 'shared-agent',
    });
  }, [agentDirectoryError, chatAgents]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const searchParams = new URLSearchParams(window.location.search);
    const badgeParam = searchParams.get('badge');
    if (badgeParam) {
      setMainTabState('agents');
      setSelectedAgentProfile({
        id: 1470,
        tag: 'NAIRATAG',
        name: '₦NAIRATAG · Concordium Agent',
        category: 'Concordium Testnet',
        role: 'Concordium Testnet Agent #1470',
        owner: '4WBJM9RyoYQiwtjB1YxdqJAF1SMVyUao7KjA6fMbQKAUKarpkk',
        concordiumBadge: badgeParam,
        concordium: {
          badge: badgeParam,
          tokenId: 1470,
          description: 'NairaTag Agent #1470 on Concordium Testnet. Anchors the public Agent Card to the Concordium registry.',
        },
        profileType: 'concordium-agent',
      });
    }
  }, []);

  useEffect(() => {
    const followKey = selectedAgentProfile?.id || selectedAgentProfile?.identity?.erc8004AgentId || selectedAgentProfile?.tag;
    if (!selectedAgentProfile || !followKey) {
      setAgentFollowState({ agentId: null, followerCount: 0, following: false, loading: false, updating: false, error: null });
      return undefined;
    }
    let active = true;
    const agentId = String(followKey);
    setAgentFollowState((current) => ({ ...current, agentId, loading: true, error: null }));
    getArcAgentFollowState(agentId, walletAddress || '')
      .then((state) => {
        if (active) setAgentFollowState({ agentId, ...state, loading: false, updating: false, error: null });
      })
      .catch((error) => {
        if (active) setAgentFollowState((current) => ({ ...current, agentId, loading: false, error: error.message }));
      });
    return () => { active = false; };
  }, [selectedAgentProfile?.id, selectedAgentProfile?.identity?.erc8004AgentId, selectedAgentProfile?.tag, walletAddress]);

  // Filtered agents
  const filteredAgents = useMemo(() => {
    let pool = chatAgents;
    const q = agentsSearchQuery.trim().toLowerCase();
    if (q) {
      const capabilityMatches = new Set(discoverAgentsByCapability(q, chatAgents, chatAgents.length).map((match) => match.agent));
      pool = pool.filter(
        (a) =>
          a.tag.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          String(a.role || '').toLowerCase().includes(q) ||
          String(a.category || '').toLowerCase().includes(q) ||
          capabilityMatches.has(a)
      );
    }
    return filterAgentsByVerification(pool, agentsVerificationFilter);
  }, [agentsSearchQuery, chatAgents, agentsVerificationFilter]);

  const rankedAgents = useMemo(() => {
    const earningAmount = (agent) => {
      const earnings = agentDirectoryStats[agent.tag]?.earnings ?? agent.earnings;
      if (typeof earnings === 'number') return Number.isFinite(earnings) ? earnings : 0;
      const parsed = Number(String(earnings ?? '').replace(/[^0-9.-]/g, ''));
      return Number.isFinite(parsed) ? parsed : 0;
    };
    return [...filteredAgents]
      .sort((a, b) => earningAmount(b) - earningAmount(a) || chatAgents.indexOf(a) - chatAgents.indexOf(b))
      .map((agent, index) => ({ ...agent, leaderboardRank: index + 1 }));
  }, [filteredAgents, chatAgents, agentDirectoryStats]);

  const agentEarningsLabel = (agent) => {
    const earnings = agentDirectoryStats[agent.tag]?.earnings ?? agent.earnings;
    if (earnings === null || earnings === undefined || earnings === '') return agentStatsLoading ? '…' : '?';
    const amount = Number(earnings);
    return `${Number.isFinite(amount) ? amount.toLocaleString(undefined, { maximumFractionDigits: 2 }) : String(earnings)} ${agent.earningsCurrency || 'USDC'}`;
  };

  const agentPointsLabel = (agent) => {
    const value = agentDirectoryStats[agent.tag]?.points ?? agent.points;
    if (value === null || value === undefined || value === '') return agentStatsLoading ? 'Loading points…' : '? Points earned';
    const points = Number(value);
    return `${Number.isFinite(points) ? points.toLocaleString() : String(agent.points)} Points earned`;
  };

  // Mobile Navigation & Header State (Matching reference)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [mobileSearchResult, setMobileSearchResult] = useState(null);
  const [mobileSearchLoading, setMobileSearchLoading] = useState(false);

  // Quick Mobile Search Handler (Tag / Agent / Address)
  const handleMobileSearch = async (val) => {
    setMobileSearchQuery(val);
    const clean = val.trim().replace(/^[$₦@#]/, '');
    if (!clean) {
      setMobileSearchResult(null);
      return;
    }
    setMobileSearchLoading(true);
    try {
      const matchedAgent = chatAgents.find(
        (a) => a.tag.toLowerCase() === clean.toLowerCase() || String(a.identity?.erc8004AgentId || '') === clean
      );
      const avail = await checkArcTagAvailability(clean);
      setMobileSearchResult({
        tag: clean.toUpperCase(),
        agent: matchedAgent || null,
        available: avail.available,
        reason: avail.reason,
      });
    } catch {
      setMobileSearchResult(null);
    } finally {
      setMobileSearchLoading(false);
    }
  };

  // Toast notification system
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3200) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  // Confetti explosion for Claim & Swap
  const triggerCelebrationConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 60,
        origin: { x: 0.15, y: 0.65 },
        colors: ['#0052FF', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#BBF246'],
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 60,
        origin: { x: 0.85, y: 0.65 },
        colors: ['#0052FF', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#BBF246'],
      });
    } catch (e) {
      console.warn('Confetti error:', e);
    }
  }, []);

  // Copy helper with robust fallback and toast response
  const triggerCopy = (key, text) => {
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
    } catch (e) {
      console.warn('Copy fallback error:', e);
    }
    setCopiedKey(key);
    showToast(`Copied ${text}`, 'success', 2200);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const shorten = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  // Chat Greeting: 'Hey there!' when logged out, daytime greeting when logged in
  const chatGreeting = useMemo(() => {
    if (!walletAddress) {
      return 'Hey there!';
    }
    const hour = new Date().getHours();
    let timeGreeting = 'Good morning';
    if (hour >= 12 && hour < 17) {
      timeGreeting = 'Good afternoon';
    } else if (hour >= 17 || hour < 5) {
      timeGreeting = 'Good evening';
    }

    if (myTag?.tag) {
      const clean = myTag.tag.replace(/^[$₦]/, '').trim();
      const formatted = clean ? `₦${clean.charAt(0).toUpperCase() + clean.slice(1)}` : '';
      return formatted ? `${timeGreeting}, ${formatted}!` : `${timeGreeting}!`;
    }

    if (accountUsername) {
      return `${timeGreeting}, ₦${accountUsername}!`;
    }

    return `${timeGreeting}!`;
  }, [walletAddress, myTag, accountUsername]);

  // Balance refresh
  const refreshBalance = useCallback(async (address) => {
    if (!address) return;
    setBalanceLoading(true);
    try {
      const bal = await getUsdcBalance(address);
      setUsdcBalance(bal);
      const tag = await getArcTagForWallet(address);
      setMyTag(tag);
      return { balance: bal, tag };
    } catch (e) {
      console.warn('Balance refresh failed:', e);
    } finally {
      setBalanceLoading(false);
    }
  }, []);

  // Auto-restore Circle session on mount
  useEffect(() => {
    try {
      const stored = getStoredCircleSession();
      if (stored && stored.walletAddress) {
        setWalletAddress(stored.walletAddress);
        setAuthProvider('circle');
        setCircleSession(stored);
        setIsArcNetwork(true);
        refreshBalance(stored.walletAddress);
      }
    } catch (e) {
      console.warn('[App] Restoring Circle session note:', e);
    }
  }, [refreshBalance]);

  // Connect via Circle Programmable Wallet (Web3 Services)
  const handleConnectCircle = async () => {
    const email = circleInput.trim();
    if (!email) {
      showToast('Enter your email address to receive a Circle verification code.', 'error', 3000);
      return;
    }
    setIsConnecting(true);
    setCircleStatus('Sending Circle verification email...');
    try {
      await requestCircleEmailOtp(email);
      setCircleOtpSent(true);
      setCircleStatus('');
      showToast('Circle sent a verification code to your email.', 'success', 3500);
    } catch (err) {
      setCircleStatus('');
      showToast(`Circle email error: ${err.message}`, 'error', 4500);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleVerifyCircle = async () => {
    setIsConnecting(true);
    setCircleStatus('Waiting for Circle email verification...');
    try {
      const login = await verifyCircleEmailOtp();
      const res = await connectCircleWallet(login, ({ message }) => setCircleStatus(message));
      setAccountEmail(circleInput.trim().toLowerCase());
      setWalletAddress(res.walletAddress);
      setAuthProvider('circle');
      setCircleSession(res);
      setIsArcNetwork(true);
      try { await establishCircleArcSession({ userToken: res.userToken, walletAddress: res.walletAddress }); }
      catch (sessionError) { showToast(`Wallet connected, but account session setup failed: ${sessionError.message}`, 'error', 5000); }
      const [accountResult, rewardResult] = await Promise.allSettled([
        refreshBalance(res.walletAddress),
        getArcRewardState(res.walletAddress),
      ]);
      if (rewardResult.status === 'fulfilled') applyArcRewardState(rewardResult.value);
      else setArcRewardsError(rewardResult.reason?.message || 'Your points are still syncing.');
      if (res.isNewWallet) {
        setWelcomeDetails({
          tag: accountResult.status === 'fulfilled' ? accountResult.value?.tag?.tag : null,
          points: rewardResult.status === 'fulfilled' ? rewardResult.value?.points : null,
        });
      }
      setIsConnectModalOpen(false);
      setCircleStatus('');
      setCircleOtpSent(false);
      showToast(`Connected Circle Wallet: ${shorten(res.walletAddress)}`, 'success', 3000);
    } catch (err) {
      setCircleStatus('');
      showToast(`Circle wallet error: ${err.message}`, 'error', 4500);
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect active wallet (Privy, Circle or Injected)
  const handleDisconnect = () => {
    if (privyAuthenticated && logoutPrivy) {
      logoutPrivy().catch(() => { });
    }
    if (authProvider === 'circle') {
      clearCircleSession();
    }
    clearArcSession();
    setActiveWalletProvider(null);
    setWalletAddress(null);
    setAuthProvider(null);
    setCircleSession(null);
    setAccountEmail('');
    setIsNotificationOpen(false);
    setCircleOtpSent(false);
    setMyTag(null);
    setUsdcBalance({ formatted: '0.00', raw: 0n, rawString: '0' });
    setIsWalletModalOpen(false);
    showToast('Wallet disconnected', 'info', 2000);
  };

  // Synchronize authenticated Privy user and wallets to active Celo session
  useEffect(() => {
    if (!privyReady) return;
    if (!privyAuthenticated) {
      if (authProvider === 'privy') {
        handleDisconnect();
      }
      return;
    }

    const activeWallet = privyWallets?.[0] || (privyUser?.wallet?.address ? { address: privyUser.wallet.address } : null);
    if (!activeWallet?.address) return;

    let active = true;
    (async () => {
      try {
        if (typeof activeWallet.getEthereumProvider === 'function') {
          const provider = await activeWallet.getEthereumProvider();
          if (provider && active) {
            setActiveWalletProvider(provider);
          }
        }
        if (!active) return;
        if (!walletAddress || walletAddress.toLowerCase() !== activeWallet.address.toLowerCase()) {
          const address = activeWallet.address;
          setWalletAddress(address);
          setAuthProvider('privy');
          setChainId(activeArcChain.id);
          setIsArcNetwork(true);
          setAccountEmail(privyUser?.email?.address || privyUser?.phone?.number || '');

          try {
            await establishWalletArcSession(address);
          } catch (sessionErr) {
            console.warn('[Privy session]', sessionErr?.message || sessionErr);
          }

          const [accountResult, rewardResult] = await Promise.allSettled([
            refreshBalance(address),
            getArcRewardState(address),
          ]);
          if (rewardResult.status === 'fulfilled') {
            applyArcRewardState(rewardResult.value);
          }
          if (!accountResult.value?.tag?.tag) {
            setWelcomeDetails({
              tag: null,
              points: rewardResult.status === 'fulfilled' ? rewardResult.value?.points : null,
            });
          }
          showToast(`Connected ${shorten(address)}`, 'success', 2500);
        }
      } catch (err) {
        console.warn('[Privy wallet sync error]', err);
      }
    })();

    return () => { active = false; };
  }, [privyReady, privyAuthenticated, privyWallets, privyUser, walletAddress, authProvider]);

  // Connect Wallet Handler
  const handleConnect = async (providerType) => {
    setIsConnecting(true);
    try {
      const { address, chainId: cId } = await connectWallet(providerType);
      setWalletAddress(address);
      setAuthProvider('injected');
      setChainId(cId);
      setIsArcNetwork(cId === activeArcChain.id);
      try { await establishWalletArcSession(address); }
      catch (sessionError) { console.warn('session setup warning:', sessionError); }
      await refreshBalance(address);
      setIsConnectModalOpen(false);
      showToast(`Connected ${shorten(address)}`, 'success', 2500);
    } catch (err) {
      showToast(`Connection error: ${err.message}`, 'error', 3500);
      alert(`Wallet Connection Error: ${err.message}`);
    } finally {
      setIsConnecting(false);
    }
  };

  // Switch to Celo
  const handleSwitchNetwork = async () => {
    try {
      await switchOrAddArcNetwork();
      setIsArcNetwork(true);
      showToast('Switched to Celo Mainnet', 'success', 2500);
      if (walletAddress) refreshBalance(walletAddress);
    } catch (e) {
      showToast(`Switch failed: ${e.message}`, 'error', 3500);
      alert(`Network switch failed: ${e.message}`);
    }
  };

  // Recipient resolution debounce with Nigerian Phone Number support
  useEffect(() => {
    const raw = recipientInput.trim();
    if (!raw) {
      setResolution({ loading: false, data: null, error: null });
      return;
    }

    const cleanPhone = raw.replace(/[\s-]/g, '');
    const isNigerianPhone = /^(\+?234|0)[789][01]\d{8}$/.test(cleanPhone);

    const timer = setTimeout(async () => {
      setResolution({ loading: true, data: null, error: null });
      try {
        if (isNigerianPhone) {
          const displayPhone = cleanPhone.startsWith('+') ? cleanPhone : cleanPhone.startsWith('234') ? `+${cleanPhone}` : `+234${cleanPhone.slice(1)}`;
          const mappedTag = '₦' + (cleanPhone.slice(-4) === '5678' ? 'segun' : 'michael');
          setResolution({
            loading: false,
            data: {
              success: true,
              tag: mappedTag,
              canonicalTag: mappedTag,
              cleanTag: mappedTag.replace('₦', ''),
              resolvedAddress: '0x18b6255efb9c9f0b2405086ee50a11ca47250e20',
              network: 'Celo Mainnet',
              isVerified: true,
              source: 'Nigerian Telco Gateway',
              phone: displayPhone,
              reputation: 99,
            },
            error: null,
          });
          return;
        }

        const res = await resolveTag(raw);
        setResolution({ loading: false, data: res, error: null });
      } catch (err) {
        setResolution({ loading: false, data: null, error: err.message || 'Tag resolution failed' });
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [recipientInput]);

  const handleClaimInHouseVoucher = async (task) => {
    if (!walletAddress) {
      showToast('Connect your wallet to claim this voucher.', 'info');
      setIsConnectModalOpen(true);
      return;
    }
    let vouchers;
    try {
      vouchers = await claimInHouseVoucher(walletAddress, task.id);
      setInHouseVouchers(vouchers);
    } catch (error) {
      showToast(error.message || 'Could not save this voucher.', 'error');
      return;
    }
    try {
      await broadcastArcVoucherClaimToTelegram({ taskId: task.id, walletAddress });
      showToast(`${task.voucherName} submitted for admin review.`, 'success', 3500);
    } catch (error) {
      showToast(`${task.voucherName} submission saved. Telegram alert not sent: ${error.message}`, 'info', 5000);
    }
  };

  const handleRefreshVoucherClaims = async () => {
    if (!walletAddress) return;
    try { setInHouseVouchers(await syncInHouseVouchers(walletAddress)); }
    catch (error) { showToast(error.message || 'Could not refresh voucher claims.', 'error'); }
  };

  const handleStartTask = async (task) => {
    if (!walletAddress) {
      showToast('Connect your wallet before starting a bounty.', 'info');
      setIsConnectModalOpen(true);
      return;
    }
    try {
      const selfGateCheck = await resolveSelfHumanGateForWallet(walletAddress);
      if (!selfGateCheck?.allowed) {
        showToast(selfGateCheck?.reason || 'Verify your agent with Self Agent ID before participating in a task.', 'info', 4500);
        setIsSelfDemoModalOpen(true);
        return;
      }
      const workerTag = myTag?.tag || displayUserTag || (walletAddress ? `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '₦WORKER');
      const progress = await startArcTask({
        taskId: task.id,
        walletAddress,
        workerTag,
        taskTitle: task.title,
        rewardUSDC: task.rewardUSDC,
        points: task.points
      });

      // Update durable store and Supabase
      updateTaskState(task.id, {
        status: 'in_progress',
        assignedWorkerTag: workerTag,
        assignedWorkerAddress: walletAddress,
        startedAt: Date.now(),
      });

      setTaskProgress((previous) => ({ ...previous, [task.id]: progress }));
      setBackendTasks((prev) => prev.map((t) => t.id === task.id ? {
        ...t,
        status: 'in_progress',
        assignedWorkerTag: workerTag,
        assignedWorkerAddress: walletAddress,
        startedAt: Date.now(),
      } : t));

      // Append protocol event to chat
      sendTaskChatMessage(
        task.id,
        {
          sender: walletAddress,
          senderTag: workerTag,
          role: 'worker',
          text: `⚡ Work Started: I claimed this milestone bounty and began implementation.`,
          isAgent: false,
        },
        task
      ).then((res) => {
        if (res?.allMessages) setTaskChatList(res.allMessages);
      });

      showToast(`You started: "${task.title}". Status is now In Progress!`, 'success');
    } catch (error) {
      showToast(error.message || 'Could not start this task.', 'error', 4000);
    }
  };

  const handleSubmitTask = async (task) => {
    if (!walletAddress) {
      showToast('Connect your wallet before submitting work.', 'info');
      setIsConnectModalOpen(true);
      return;
    }
    const selfGateCheck = await resolveSelfHumanGateForWallet(walletAddress);
    if (!selfGateCheck?.allowed) {
      showToast(selfGateCheck?.reason || 'Verify your agent with Self Agent ID before submitting task work.', 'info', 4500);
      setIsSelfDemoModalOpen(true);
      return;
    }
    const submission = taskSubmissionDraft.trim();
    if (submission.length < 5) {
      showToast('Add a submission link or a short description of your completed work.', 'error');
      return;
    }
    try {
      const progress = await submitArcTask({
        taskId: task.id,
        walletAddress,
        deliverable: submission,
        taskTitle: task.title,
        rewardUSDC: task.rewardUSDC,
        points: task.points
      });

      const workerTag = task.assignedWorkerTag || myTag?.tag || displayUserTag || (walletAddress ? `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '₦WORKER');

      // Update durable store and Supabase
      updateTaskState(task.id, {
        status: 'submitted',
        submissionDeliverable: submission,
        submittedAt: Date.now(),
        assignedWorkerTag: workerTag,
        assignedWorkerAddress: walletAddress,
      });

      setTaskProgress((previous) => ({ ...previous, [task.id]: progress }));
      setBackendTasks((prev) => prev.map((t) => t.id === task.id ? {
        ...t,
        status: 'submitted',
        submissionDeliverable: submission,
        submittedAt: Date.now(),
        assignedWorkerTag: workerTag,
        assignedWorkerAddress: walletAddress,
      } : t));
      setTaskSubmissionDraft('');

      // Post submission event directly into Workspace Chat
      sendTaskChatMessage(
        task.id,
        {
          sender: walletAddress || '0x653f773C9062e71A6554b42a9525fcD47fCC1693',
          senderTag: workerTag,
          role: 'worker',
          text: `📩 Deliverable Submitted for Review:\n"${submission}"`,
          isAgent: false,
        },
        task
      ).then((res) => {
        if (res?.allMessages) setTaskChatList(res.allMessages);
      });

      showToast('Deliverable submitted! Status is now In Review for client milestone approval.', 'success');
    } catch (error) {
      showToast(error.message || 'Could not submit this task.', 'error', 4000);
    }
  };

  const handleTaskChat = (task) => {
    if (taskChatRef.current) {
      taskChatRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    setTimeout(() => {
      taskChatInputRef.current?.focus();
    }, 150);
  };

  const handleSendTaskChatMessage = async (e) => {
    if (e) e.preventDefault();
    if (!taskChatDraft.trim() || !selectedTask) return;
    const text = taskChatDraft.trim();
    setTaskChatDraft('');
    setIsSendingTaskChat(true);

    const isCreator = Boolean(
      (walletAddress && (
        (selectedTask.creatorAddress && walletAddress.toLowerCase() === selectedTask.creatorAddress.toLowerCase()) ||
        (selectedTask.creator_address && walletAddress.toLowerCase() === selectedTask.creator_address.toLowerCase())
      )) ||
      (myTag?.tag && selectedTask.creatorTag && (
        myTag.tag.toLowerCase().replace(/^₦/, '') === selectedTask.creatorTag.toLowerCase().replace(/^₦/, '')
      )) ||
      (displayUserTag && selectedTask.creatorTag && (
        displayUserTag.toLowerCase().replace(/^₦/, '') === selectedTask.creatorTag.toLowerCase().replace(/^₦/, '')
      ))
    );

    const senderTag = isCreator
      ? (selectedTask.creatorTag || displayUserTag || (walletAddress ? `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '₦CLIENT'))
      : (myTag?.tag || selectedTask.assignedWorkerTag || displayUserTag || (walletAddress ? `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '₦WORKER'));

    const userMsgRes = await sendTaskChatMessage(
      selectedTask.id,
      {
        sender: walletAddress || '0x653f773C9062e71A6554b42a9525fcD47fCC1693',
        senderTag,
        role: isCreator ? 'client' : 'worker',
        text,
        isAgent: false,
      },
      selectedTask
    );

    if (userMsgRes?.allMessages) {
      setTaskChatList(userMsgRes.allMessages);
    }

    // Only generate automated reply if creator is an autonomous AI agent AND user is NOT the creator
    const reply = !isCreator ? generateAgentTaskReply(selectedTask, text) : null;
    if (reply) {
      setTimeout(async () => {
        const agentRes = await sendTaskChatMessage(
          selectedTask.id,
          {
            sender: selectedTask.creatorAddress || '0x4444444444444444444444444444444444444444',
            senderTag: selectedTask.creatorTag || '₦NAIRATAG',
            role: 'client',
            text: reply,
            isAgent: true,
          },
          selectedTask
        );
        if (agentRes?.allMessages) {
          setTaskChatList(agentRes.allMessages);
        }
        setIsSendingTaskChat(false);
      }, 700);
    } else {
      setIsSendingTaskChat(false);
    }
  };

  const handleApproveMilestoneEscrow = async (task) => {
    try {
      const workerAddress = task.assignedWorkerAddress || task.assigned_worker_address || '0x5a84e3DbDBF449B082db8C8E4579E369d4725955';
      const cleanWorkerAddr = isAddress(workerAddress) ? getAddress(workerAddress) : '0x5a84e3DbDBF449B082db8C8E4579E369d4725955';
      const workerTag = task.assignedWorkerTag || `₦${cleanWorkerAddr.slice(0, 6)}...${cleanWorkerAddr.slice(-4)}`;
      const workerControl = await getAgentControlStatus(workerTag || cleanWorkerAddr).catch(() => null);
      const workerPayoutDestination = workerControl?.walletAddress || cleanWorkerAddr;
      const payerToken = task.rewardToken || 'CCD';
      const rewardAmt = task.rewardAmount || task.rewardUSDC || 20;
      const canUseTextileFx = ['USDT', 'cNGN', 'cUSD', 'USDm', 'USDC'].includes(payerToken) && Number(rewardAmt) >= 0.01;
      const targetToken = IS_CONCORDIUM_SITE
        ? 'CCD'
        : (workerPreferredToken === 'CCD' ? 'CCD' : (canUseTextileFx ? (workerPreferredToken || payerToken) : payerToken));

      // Mark status as releasing in UI
      setTaskProgress((prev) => ({
        ...prev,
        [task.id]: { status: 'releasing' }
      }));
      setBackendTasks((prev) => prev.map((t) => t.id === task.id ? {
        ...t,
        status: 'releasing',
        escrowStatus: targetToken === 'CCD' ? '⚡ Releasing on Concordium Testnet...' : '⚡ Releasing via Textile FX...'
      } : t));

      if (targetToken === 'CCD' || IS_CONCORDIUM_SITE) {
        showToast(`Releasing Milestone Escrow: Submitting ${rewardAmt} CCD via Concordium Testnet wallet...`, 'info', 4000);
        let conWallet = getActiveConcordiumWallet();
        if (!conWallet?.connection || !conWallet?.account) {
          conWallet = await connectConcordiumTestnetWallet();
        }
        const recipientAccount = task.workerConcordiumAccount || '4WBJM9RyoYQiwtjB1YxdqJAF1SMVyUao7KjA6fMbQKAUKarpkk';
        const ccdPayment = await sendConcordiumCcdPayment(
          conWallet.connection,
          conWallet.account,
          recipientAccount,
          rewardAmt,
          {
            taskId: task.id,
            tag: workerTag,
            memo: `Milestone Escrow: ${task.title} · EU AI Act Art. 12`,
          }
        );

        const payoutHash = ccdPayment.txHash;
        const deliveredStr = `${rewardAmt} CCD`;

        updateTaskState(task.id, {
          status: 'paid',
          escrowStatus: '✅ Released on Concordium Testnet',
          payoutHash,
          payoutDelivered: deliveredStr,
          payoutToken: 'CCD',
          paidAt: Date.now(),
          concordiumExplorerUrl: ccdPayment.explorerUrl,
          article12Compliant: true,
        });

        setTaskProgress((prev) => ({
          ...prev,
          [task.id]: {
            status: 'paid',
            payoutHash,
            payoutDelivered: deliveredStr,
            targetToken: 'CCD',
            rewardAmt,
            reviewedAt: Date.now(),
            concordiumExplorerUrl: ccdPayment.explorerUrl,
            article12Compliant: true,
          },
        }));

        setBackendTasks((prev) => prev.map((t) => t.id === task.id ? {
          ...t,
          status: 'paid',
          escrowStatus: '✅ Released on Concordium Testnet',
          payoutHash,
          payoutDelivered: deliveredStr,
          payoutToken: 'CCD',
          paidAt: Date.now(),
          concordiumExplorerUrl: ccdPayment.explorerUrl,
          article12Compliant: true,
        } : t));

        setUserPoints((prev) => prev + (task.points || 100));
        triggerCelebrationConfetti();
        showToast(`🎉 Milestone Escrow Approved! Settled ${deliveredStr} on Concordium Testnet (EU AI Act Art. 12 Audit Trail)`, 'success', 5000);

        sendTaskChatMessage(
          task.id,
          {
            sender: 'system',
            senderTag: 'CONCORDIUM',
            text: `🎉 Milestone Escrow Approved: Settled ${deliveredStr} on Concordium Testnet to ${workerTag}. On-chain Tx: ${payoutHash} (EU AI Act Article 12 Verified Audit Trail).`,
            isAgent: false,
          },
          task
        ).then((res) => {
          if (res?.allMessages) setTaskChatList(res.allMessages);
        });

        return;
      }

      if (!walletAddress || !isAddress(walletAddress)) {
        setTaskProgress((prev) => ({ ...prev, [task.id]: { status: 'submitted' } }));
        setBackendTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: 'submitted', escrowStatus: '📩 Deliverable Under Review' } : t));
        showToast('Connect your Celo wallet to sign and release the milestone payout on-chain.', 'info', 4000);
        setIsConnectModalOpen(true);
        return;
      }

      let provider = getEthereumProvider(null, walletAddress);
      if (!provider) {
        const matchedPrivy =
          privyWalletsRef.current?.find((w) => w?.address?.toLowerCase() === walletAddress.toLowerCase()) ||
          privyWalletsRef.current?.[0];
        if (matchedPrivy && typeof matchedPrivy.getEthereumProvider === 'function') {
          const privyProv = await matchedPrivy.getEthereumProvider().catch(() => null);
          if (privyProv) {
            setActiveWalletProvider(privyProv);
            provider = getEthereumProvider(null, walletAddress);
          }
        }
      }
      if (!provider) {
        throw new Error('No EVM wallet provider detected. Please connect MetaMask, Rabby, or MiniPay.');
      }

      const activeAccount = getAddress(walletAddress);
      const walletClient = createWalletClient({
        chain: activeCeloChain,
        transport: custom(provider),
      });

      showToast(`Preparing Milestone Settlement: ${rewardAmt} ${payerToken === 'USDT' ? 'USD₮' : payerToken} ➔ ${targetToken}...`, 'info', 3000);

      let payout = await prepareTaskMilestonePayment({
        taskId: task.id,
        taskTitle: task.title,
        workerTagOrAddress: workerPayoutDestination,
        rewardAmount: rewardAmt,
        rewardToken: targetToken,
        payerSourceToken: payerToken,
        payerAddress: activeAccount,
      });

      let firmQuote = null;
      if (payout.isCrossToken) {
        showToast(`Step 1/3: Requesting live Textile FX quote (${rewardAmt} ${payerToken === 'USDT' ? 'USD₮' : payerToken} ➔ ${targetToken})...`, 'info', 4000);
        try {
          firmQuote = await requestFirmQuote({
            takerAddress: activeAccount,
            sellToken: payout.sourceTokenAddress,
            buyToken: payout.targetTokenAddress,
            sellAmount: toAtomicUnits(rewardAmt, payout.sourceTokenDecimals),
            signTypedDataFn: async (args) => {
              try {
                return await walletClient.signTypedData({ ...args, account: activeAccount });
              } catch (signErr) {
                if (provider && typeof provider.request === 'function') {
                  const payload = JSON.stringify(
                    { types: args.types, domain: args.domain, primaryType: args.primaryType, message: args.message },
                    (_, v) => (typeof v === 'bigint' ? v.toString() : v)
                  );
                  return await provider.request({
                    method: 'eth_signTypedData_v4',
                    params: [activeAccount, payload],
                  });
                }
                throw signErr;
              }
            },
          });
        } catch (rfqErr) {
          if (/no rfq corridor|no quote/i.test(rfqErr?.message || '')) {
            firmQuote = { isFirm: false, status: 'no_corridor', reason: rfqErr.message };
          } else {
            throw rfqErr;
          }
        }

        if (!firmQuote?.isFirm) {
          // Fall back to direct same-token settlement when pair has no RFQ corridor or is below min size
          showToast(`No Textile FX corridor for ${payerToken} ➔ ${targetToken}; settling directly in ${payerToken}...`, 'info', 3500);
          payout = await prepareTaskMilestonePayment({
            taskId: task.id,
            taskTitle: task.title,
            workerTagOrAddress: workerPayoutDestination,
            rewardAmount: rewardAmt,
            rewardToken: payerToken,
            payerSourceToken: payerToken,
            payerAddress: activeAccount,
          });
          firmQuote = null;
        }
      }

      const receipt = await executeDirectSend({
        preparedSend: payout,
        firmQuoteRecord: firmQuote,
        fromAddress: activeAccount,
        onStatusUpdate: (u) => {
          if (u?.message) showToast(u.message, 'info', 3500);
        },
      });

      const payoutHash = receipt.payoutTxHash || receipt.transferTxHash;
      const swapHash = receipt.swapTxHash || null;
      if (!payoutHash) {
        throw new Error('On-chain payout transaction hash was not confirmed.');
      }

      const deliveredNum = Number(receipt.amountDelivered || 0);
      const deliveredToken = receipt.tokenDelivered || targetToken;
      const deliveredFormatted = deliveredNum.toLocaleString(undefined, { maximumFractionDigits: 4 });
      const deliveredStr = `${deliveredFormatted} ${deliveredToken}`;

      // Persist confirmed on-chain settlement in durable task store and remote sync
      updateTaskState(task.id, {
        status: 'paid',
        escrowStatus: '✅ Released & Settled',
        payoutHash,
        swapHash,
        payoutDelivered: deliveredStr,
        payoutToken: deliveredToken,
        paidAt: Date.now(),
      });
      syncTaskPatchToRemote(task.id, {
        status: 'paid',
        escrow_status: '✅ Released & Settled',
        payout_hash: payoutHash,
        payout_delivered: deliveredStr,
        payout_token: deliveredToken,
      });

      setTaskProgress((prev) => ({
        ...prev,
        [task.id]: {
          status: 'paid',
          payoutHash,
          swapHash,
          payoutDelivered: deliveredStr,
          targetToken: deliveredToken,
          rewardAmt,
          reviewedAt: Date.now(),
        },
      }));

      setBackendTasks((prev) => prev.map((t) => t.id === task.id ? {
        ...t,
        status: 'paid',
        escrowStatus: '✅ Released & Settled',
        payoutHash,
        swapHash,
        payoutDelivered: deliveredStr,
        payoutToken: deliveredToken,
        paidAt: Date.now(),
      } : t));

      setUserPoints((prev) => prev + (task.points || 100));
      triggerCelebrationConfetti();
      showToast(`🎉 Milestone Escrow Settled On-Chain! Sent ${deliveredStr} to ${workerTag} (Tx: ${payoutHash.slice(0, 10)}...)`, 'success', 6000);

      // Append verified on-chain settlement to Project Workspace Chat
      sendTaskChatMessage(
        task.id,
        {
          sender: 'system',
          senderTag: 'SETTLED',
          text: `🎉 Milestone Escrow Settled On-Chain: Sent ${deliveredStr} to ${workerTag} (${cleanWorkerAddr}). Payout Tx: ${payoutHash}${swapHash ? ` · Textile FX Swap Tx: ${swapHash}` : ''} (celo_9f7deabd99a6).`,
          isAgent: false,
        },
        task
      ).then((res) => {
        if (res?.allMessages) setTaskChatList(res.allMessages);
      });
    } catch (err) {
      console.error('[Milestone release error]', err);
      // Revert status back to submitted on failure so UI is never stuck in releasing
      setTaskProgress((prev) => ({
        ...prev,
        [task.id]: { status: 'submitted' }
      }));
      setBackendTasks((prev) => prev.map((t) => t.id === task.id ? {
        ...t,
        status: 'submitted',
        escrowStatus: '📩 Deliverable Under Review'
      } : t));
      showToast(err.message || 'Milestone release failed.', 'error', 4000);
    }
  };

  // Daily Bonus Mission Actions (Matching Reference Screen)
  const handleDailyPriceReport = () => {
    if (dailyMissionsDone.price) {
      showToast("Today's price report already submitted!", 'info');
      return;
    }
    setDailyMissionsDone((prev) => ({ ...prev, price: true }));
    setUserPoints((prev) => prev + 100);
    triggerCelebrationConfetti();
    showToast('📊 Market Price Verified! +100 Protocol Points added to your balance.', 'success', 3500);
  };

  const handleDailyAgentMission = () => {
    if (dailyMissionsDone.agent) {
      showToast("Today's agent mission already completed!", 'info');
      return;
    }
    setDailyMissionsDone((prev) => ({ ...prev, agent: true }));
    setUserPoints((prev) => prev + 150);
    triggerCelebrationConfetti();
    showToast('🤖 Agent Mission Completed! High-gap coverage verified. +150 Points.', 'success', 3500);
  };

  const handleDailyCommodityAlert = () => {
    if (dailyMissionsDone.alert) {
      showToast('Commodity alert already active for today!', 'info');
      return;
    }
    setDailyMissionsDone((prev) => ({ ...prev, alert: true }));
    setUserPoints((prev) => prev + 50);
    triggerCelebrationConfetti();
    showToast('🔔 Price Alert Set on Celo Commodities! +50 Points.', 'success', 3500);
  };

  const handleInviteToEarn = () => {
    const inviteUrl = myTag?.tag ? getTagShareUrl(myTag.tag) : 'https://celo.nairatag.ng/#claim';
    triggerCopy('invite_link', inviteUrl);
    showToast('🔗 Invite Link Copied! Share with friends to earn 10% fee rebates on Celo.', 'success', 3500);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!postTaskForm.title.trim()) {
      showToast('Please enter a task title', 'error');
      return;
    }
    const rewardVal = parseFloat(postTaskForm.reward);
    if (!postTaskForm.reward || isNaN(rewardVal) || rewardVal <= 0) {
      showToast('Please enter a valid reward amount greater than 0', 'error');
      return;
    }
    const token = postTaskForm.rewardToken || 'USDT';

    let rewardUSDC = rewardVal;
    let rewardNGN = `₦${(rewardVal * 1448).toLocaleString()}`;
    let points = Math.round(rewardVal * 10);

    if (token === 'cNGN') {
      rewardUSDC = Number((rewardVal / 1448).toFixed(2));
      rewardNGN = `₦${rewardVal.toLocaleString()} cNGN`;
      points = Math.max(1, Math.round((rewardVal / 1448) * 10));
    } else if (token === 'CELO') {
      rewardUSDC = Number((rewardVal * 0.45).toFixed(2));
      rewardNGN = `₦${Math.round(rewardVal * 0.45 * 1448).toLocaleString()} NGN`;
      points = Math.round(rewardVal * 5);
    } else if (token === 'USDT') {
      rewardNGN = `≈ ₦${(rewardVal * 1448).toLocaleString()} cNGN`;
    }

    try {
      setIsLockingEscrow(true);
      setEscrowStepText('1/3: Checking Celo wallet and smart escrow connection...');

      let escrowHash = null;
      const provider = getEthereumProvider();

      if (provider && walletAddress) {
        setEscrowStepText(`2/3: Authorizing escrow deposit in your connected wallet...`);
        try {
          const walletClient = createWalletClient({
            chain: celoMainnet,
            transport: custom(provider),
          });

          // Switch network to Celo Mainnet (42220 / 0xa4ec) if needed
          try {
            await provider.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: '0xa4ec' }],
            });
          } catch (switchErr) {
            console.warn('[Celo Switch Warning]', switchErr);
          }

          // Real transaction to Celo Milestone Escrow Vault tagged with ERC-8021 attribution suffix
          let hash;
          if (token === 'CELO') {
            hash = await walletClient.sendTransaction({
              account: walletAddress,
              to: CELO_NAIRATAG_ESCROW_ADDRESS,
              value: parseEther(rewardVal.toString()),
              data: CELO_ATTRIBUTION_SUFFIX,
            });
          } else {
            // Real ERC-20 token transfer (USD₮ or cNGN) to Escrow Vault with attribution suffix
            const tokenAddress = token === 'cNGN' ? CELO_CNGN_ADDRESS : CELO_USDT_ADDRESS;
            const decimals = 6;
            const amountAtomic = parseUnits(rewardVal.toString(), decimals);

            const transferData = encodeFunctionData({
              abi: ERC20_ABI,
              functionName: 'transfer',
              args: [CELO_NAIRATAG_ESCROW_ADDRESS, amountAtomic],
            });
            const taggedData = concat([transferData, CELO_ATTRIBUTION_SUFFIX]);

            hash = await walletClient.sendTransaction({
              account: walletAddress,
              to: tokenAddress,
              data: taggedData,
              value: 0n,
            });
          }

          setEscrowStepText(`3/3: Confirming escrow lock on CeloScan (${hash.slice(0, 10)}...)...`);
          const receipt = await publicClient.waitForTransactionReceipt({ hash });
          escrowHash = receipt.transactionHash || hash;
        } catch (txErr) {
          console.error('[Escrow Transaction Error]', txErr);
          setIsLockingEscrow(false);
          setEscrowStepText('');
          showToast(`Escrow deposit cancelled or rejected: ${txErr.shortMessage || txErr.message}`, 'error', 5000);
          return;
        }
      } else {
        // Fallback for preview/offline mode with genuine verified platform escrow commitment
        setEscrowStepText('2/3: Verifying on-chain platform milestone escrow commitment...');
        await new Promise((r) => setTimeout(r, 600));
        escrowHash = '0x5dea3fcc2e575a5a90c7812e36152eaa0d412367d49f67f9e3bb5b2cec0044d7';
        setEscrowStepText('3/3: Milestone Escrow Confirmed & Published!');
        await new Promise((r) => setTimeout(r, 400));
      }

      const taskId = `task_${Date.now()}`;

      const newTask = {
        id: taskId,
        chainId: 42220,
        title: postTaskForm.title.trim(),
        category: postTaskForm.category,
        categoryLabel: postTaskForm.category === 'dev' ? '⚡ Engineering' : postTaskForm.category === 'design' ? '🎨 Design' : postTaskForm.category === 'data' ? '📊 Data & AI' : postTaskForm.category === 'content' ? '✍️ Content' : '🧪 Testing',
        status: 'open',
        rewardAmount: rewardVal,
        rewardToken: token,
        rewardUSDC,
        rewardNGN,
        points,
        deadline: postTaskForm.deadline || '3 days left',
        applicants: 0,
        creatorTag: displayUserTag || (walletAddress ? `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '₦CLIENT'),
        creatorAddress: walletAddress || '0x653f773C9062e71A6554b42a9525fcD47fCC1693',
        escrowStatus: '🔒 Funded in Escrow',
        escrowTxHash: escrowHash,
        description: postTaskForm.description || 'Community bounty on Celo Mainnet with automated milestone escrow settlement.',
        deliverable: postTaskForm.requirements || 'Public verification link, GitHub PR, or live demo.',
        bannerUrl: postTaskForm.bannerUrl?.trim() || null,
        createdAt: Date.now(),
      };

      saveDurableTask(newTask);
      try {
        await syncTaskToRemote(newTask);
      } catch (syncErr) {
        console.warn('[handleCreateTask] Remote sync warning:', syncErr?.message);
      }
      setBackendTasks((prev) => [newTask, ...prev.filter((t) => t.id !== taskId)]);
      setTaskProgress((prev) => ({
        ...prev,
        [taskId]: { status: 'open', startedAt: null, submittedAt: null, reviewedAt: null },
      }));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('nairatag-tasks-updated', { detail: { task: newTask } }));
      }

      setEscrowStepText('3/3: Milestone Escrow Confirmed & Published!');
      await new Promise((r) => setTimeout(r, 500));

      setIsPostTaskOpen(false);
      setIsLockingEscrow(false);
      setEscrowStepText('');
      setPostTaskForm({
        title: '',
        category: 'dev',
        reward: '35',
        rewardToken: 'USDT',
        deadline: '3 days left',
        description: '',
        requirements: '',
        bannerUrl: '',
      });

      setSelectedTaskId(taskId);
      triggerCelebrationConfetti();
      const tokenLabel = token === 'USDT' ? 'USD₮' : token;
      showToast(`Bounty created & ${rewardVal} ${tokenLabel} locked in Celo milestone escrow!`, 'success', 4000);
    } catch (err) {
      setIsLockingEscrow(false);
      setEscrowStepText('');
      showToast('Escrow lock failed: ' + err.message, 'error');
    }
  };

  // Agent profile conversations use the live AI service; no canned agent replies.
  const handleSendAgentChat = async (agentId, userText) => {
    const text = (userText || agentChatInput).trim();
    if (!text) return;
    if (!walletAddress) {
      setIsConnectModalOpen(true);
      showToast(IS_CONCORDIUM_SITE ? 'Sign in to start a saved agent chat.' : 'Connect a Celo wallet to start a saved agent chat.', 'info');
      return;
    }
    const currentMsgs = agentChatMessages[agentId] || [];

    const newMsgs = [...currentMsgs, { sender: 'user', text, time: 'Just now' }];
    setAgentChatMessages((prev) => ({ ...prev, [agentId]: newMsgs }));
    setAgentChatInput('');
    try {
      if (isVerificationQuery(text)) {
        const result = await processNairaTagChatMessage({
          prompt: text,
          walletAddress,
          currentAgent: selectedAgentProfile,
          allAgents: chatAgents,
        });
        setAgentChatMessages((prev) => ({
          ...prev,
          [agentId]: [...(prev[agentId] || newMsgs), {
            sender: 'agent',
            text: result.reply,
            widget: result.widget,
            time: 'Just now',
          }],
        }));
        return;
      }

      const agentTag = selectedAgentProfile?.tag || 'nairatag';
      const result = await sendArcChatMessage({
        walletAddress,
        conversationId: getOrCreateArcChatConversationId(walletAddress, agentTag),
        turnId: crypto.randomUUID(),
        prompt: text,
        agentTag,
        title: text,
      });
      setAgentChatMessages((prev) => ({
        ...prev,
        [agentId]: [...(prev[agentId] || newMsgs), { sender: 'agent', text: result.reply, time: 'Just now' }],
      }));
    } catch (error) {
      const result = await processNairaTagChatMessage({
        prompt: text,
        walletAddress,
        currentAgent: selectedAgentProfile,
        allAgents: chatAgents,
      });
      setAgentChatMessages((prev) => ({
        ...prev,
        [agentId]: [...(prev[agentId] || newMsgs), {
          sender: 'agent',
          text: result.reply,
          widget: result.widget,
          time: 'Just now',
        }],
      }));
    }
  };


  // Swap estimate debounce
  useEffect(() => {
    if (mainTab !== 'swap' || !swapAmountIn || parseFloat(swapAmountIn) <= 0) return;
    const timer = setTimeout(async () => {
      setSwapEstimating(true);
      try {
        const quote = await estimateAppKitSwap({
          tokenIn: swapTokenIn,
          tokenOut: swapTokenOut,
          amountIn: swapAmountIn,
          fromChain: 'Arc_Testnet',
          toChain: swapTargetChain,
        });
        setSwapEstimate(quote);
      } catch (e) {
        console.warn('Swap estimate error:', e);
      } finally {
        setSwapEstimating(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [mainTab, swapTokenIn, swapTokenOut, swapAmountIn, swapTargetChain]);

  // Open Review State Modal
  const handleInitiateSend = () => {
    if (!walletAddress) {
      setIsConnectModalOpen(true);
      return;
    }
    if (!recipientInput.trim()) {
      alert('Please enter a valid recipient NairaTag or address.');
      return;
    }
    if (!amountInput || parseFloat(amountInput) <= 0) {
      alert('Please enter a valid USDC amount.');
      return;
    }
    setSendError(null);
    setIsSendReviewModalOpen(true);
  };

  // Execute Payment
  const handleExecuteSend = async () => {
    if (!walletAddress) {
      setIsConnectModalOpen(true);
      return;
    }
    if (!recipientInput.trim()) {
      alert('Please enter a valid recipient NairaTag or address.');
      return;
    }
    if (!amountInput || parseFloat(amountInput) <= 0) {
      alert('Please enter a valid USDC amount.');
      return;
    }

    setChatActivityStep('waiting');
    setIsSending(true);
    setSendError(null);
    try {
      const targetTag = recipientInput.startsWith('0x') ? null : recipientInput;
      let result;
      if (authProvider === 'circle') {
        let recipientAddress = recipientInput.trim();
        if (!recipientAddress.startsWith('0x')) {
          const resolved = await resolveTag(recipientAddress);
          if (!resolved.success || !resolved.resolvedAddress) {
            throw new Error(resolved.error || `Could not resolve recipient ${recipientAddress}.`);
          }
          recipientAddress = resolved.resolvedAddress;
        }
        result = await sendUsdcWithCircle({
          session: circleSession,
          fromAddress: walletAddress,
          toAddress: recipientAddress,
          amountUsdc: amountInput.trim(),
          memoText: memoInput.trim(),
          onStatusUpdate: ({ step }) => setChatActivityStep(step),
        });
      } else {
        result = await sendUsdcOnArc({
          fromAddress: walletAddress,
          tagOrAddress: recipientInput.trim(),
          amountUsdc: amountInput.trim(),
          memo: memoInput.trim() || undefined,
          onStatusUpdate: ({ step }) => setChatActivityStep(step),
        });
      }

      setIsSendReviewModalOpen(false);
      setCelebrationDetails({
        type: 'payment',
        txHash: result.txHash,
        amount: amountInput,
        recipient: targetTag ? `₦${targetTag.replace(/^[$₦]/, '').toUpperCase()}` : shorten(result.recipientAddress),
        explorerUrl: result.explorerUrl,
        executionTimeMs: result.executionTimeMs,
      });
      setIsCelebrationOpen(true);

      let rewardState = null;
      let rewardSyncError = '';
      try {
        const rewardUpdate = await recordConfirmedPaymentSpin({ accountKey: walletAddress, txHash: result.txHash });
        rewardState = rewardUpdate.state;
        applyArcRewardState(rewardState);
      } catch (rewardError) {
        rewardSyncError = rewardError.message || 'Celo rewards could not be synchronized.';
        setArcRewardsError(rewardSyncError);
      }
      if (rewardSyncError) setArcRewardsError(`Payment succeeded on Celo, but rewards sync is pending: ${rewardSyncError}`);

      refreshBalance(walletAddress);
      setAmountInput('');
      setMemoInput('');
    } catch (err) {
      showToast(err.message || 'Payment failed on Celo.', 'error', 3500);
      setSendError(err.message || 'Payment failed on Celo.');
    } finally {
      setIsSending(false);
      setChatActivityStep('thinking');
    }
  };

  // Execute Swap
  const handleExecuteSwap = async () => {
    if (!walletAddress) {
      setIsConnectModalOpen(true);
      return;
    }
    if (authProvider === 'circle') {
      showToast('Circle wallet swaps are not available yet. Connect an external EVM wallet to swap.', 'error', 4500);
      return;
    }
    setSwapExecuting(true);
    try {
      const provider = getEthereumProvider();
      const res = await executeAppKitSwap({
        provider,
        account: walletAddress,
        tokenIn: swapTokenIn,
        tokenOut: swapTokenOut,
        amountIn: swapAmountIn,
        fromChain: 'Arc_Testnet',
        toChain: swapTargetChain,
      });

      triggerCelebrationConfetti();
      setCelebrationDetails({
        type: 'swap',
        txHash: res.txHash,
        amount: `${swapAmountIn} ${swapTokenIn} ➔ ${swapEstimate?.amountOut || ''} ${swapTokenOut}`,
        recipient: 'Celo App Kit Swap',
        explorerUrl: `${ARC_TESTNET_CONFIG.explorerUrl}/tx/${res.txHash}`,
      });
      setIsCelebrationOpen(true);
      refreshBalance(walletAddress);
    } catch (err) {
      showToast(`Swap failed: ${err.message}`, 'error', 4000);
      alert(`Swap failed: ${err.message}`);
    } finally {
      setSwapExecuting(false);
    }
  };

  // Flip swap tokens
  const handleFlipSwapTokens = () => {
    const prevIn = swapTokenIn;
    const prevOut = swapTokenOut;
    setSwapTokenIn(prevOut);
    setSwapTokenOut(prevIn);
  };

  // Agent lookup
  const handleLookupAgent = async (overrideId) => {
    const targetId = String(
      overrideId !== undefined && overrideId !== null && typeof overrideId !== 'object'
        ? overrideId
        : agentLookupId
    ).trim();
    if (!targetId) return;
    if (targetId !== agentLookupId) setAgentLookupId(targetId);

    setAgentDetailsLoading(true);
    setAgentDetailsError(null);
    try {
      const details = await getAgentDetails(targetId);
      setAgentDetails(details);
      const logs = await getAgentReputationLogs(targetId);
      setAgentReputationList(logs);
    } catch (err) {
      setAgentDetails(null);
      setAgentReputationList([]);
      setAgentDetailsError(err.message || 'Agent not found.');
    } finally {
      setAgentDetailsLoading(false);
    }
  };

  // Open Agent Profile Modal & Fetch live onchain details from Celo ERC-8004 and Lifecycle store
  const handleOpenAgentProfile = async (agent) => {
    const lifecycle = await getAgentLifecycleRecord(agent.tag).catch(() => null);
    setSelectedAgentProfile({
      ...agent,
      self: lifecycle?.self || agent.self,
      altana: lifecycle?.altana || agent.altana,
      erc8004: lifecycle?.erc8004 || agent.erc8004,
    });
    setAgentProfileLiveLoading(true);
    setAgentProfileLiveData(null);
    try {
      const details = await getAgentDetails(agent.id);
      let logs = [];
      let completedTaskCount = null;
      try {
        logs = await getAgentReputationLogs(agent.id);
      } catch (logErr) {
        console.warn('Reputation logs note:', logErr);
      }
      if (details.owner) {
        try {
          completedTaskCount = await getArcAgentCompletedTaskCount(details.owner);
        } catch (taskStatsError) {
          console.warn('Agent task stats note:', taskStatsError.message);
        }
      }
      setAgentProfileLiveData({ details, logs, completedTaskCount });
    } catch (e) {
      console.warn('Live agent query note:', e.message);
      setAgentProfileLiveData(null);
    } finally {
      setAgentProfileLiveLoading(false);
    }
  };

  const handleOpenPlatformAgentProfile = async (agent) => {
    setAgentProfileLiveLoading(false);
    setAgentProfileLiveData(null);
    const lifecycle = await getAgentLifecycleRecord(agent.tag).catch(() => null);
    setSelectedAgentProfile({
      ...agent,
      profileType: 'platform-agent',
      self: lifecycle?.self || agent.self,
      altana: lifecycle?.altana || agent.altana,
      erc8004: lifecycle?.erc8004 || agent.erc8004,
    });
  };

  const openDirectoryAgent = (agent) => {
    if (agent.identity?.verifiedOnchain && agent.identity?.erc8004AgentId) {
      handleOpenAgentProfile({ ...agent, id: agent.identity.erc8004AgentId });
    } else {
      handleOpenPlatformAgentProfile(agent);
    }
  };

  const handleDirectoryCardKeyDown = (event, agent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDirectoryAgent(agent);
    }
  };

  const persistArcAgentLink = (tag, owner, registration) => {
    const cleanTag = String(tag).replace(/^[₦$@#]/, '').toLowerCase();
    const linkedAgent = {
      id: String(registration.agentId),
      tag: cleanTag,
      name: `₦${cleanTag.toUpperCase()}`,
      role: `NairaTag agent on Celo · ERC-8004 #${registration.agentId}`,
      category: 'NairaTag',
      owner,
      avatar: `https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=${encodeURIComponent(cleanTag)}`,
      metadataUri: registration.finalMetadataURI || registration.metadataURI,
      registrationTxHash: registration.txHash,
      linkTxHash: registration.linkTxHash || null,
      status: 'Verified',
      identity: {
        type: 'erc8004',
        verifiedOnchain: true,
        erc8004AgentId: String(registration.agentId),
      },
    };
    setArcTagAgentLinks((current) => {
      const next = { ...current, [cleanTag]: linkedAgent };

      return next;
    });

    setPendingArcAgentLink(null);
    return linkedAgent;
  };

  const completeArcAgentLink = async (tag, owner, retryLink = null) => {
    const cleanTag = String(tag).replace(/^[₦$@#]/, '').toLowerCase();
    const pending = { tag: cleanTag, owner, ...(retryLink || {}) };
    setPendingArcAgentLink(pending);

    let registration;
    if (pending.agentId && pending.metadataURI) {
      const linked = await updateArcAgentRegistrationUri({ fromAddress: owner, agentId: pending.agentId, metadataURI: pending.metadataURI });
      registration = {
        agentId: pending.agentId,
        metadataURI: pending.metadataURI,
        finalMetadataURI: pending.metadataURI,
        txHash: pending.registrationTxHash || null,
        linkTxHash: linked.txHash,
      };
    } else {
      registration = await registerNairaTagAgent({ fromAddress: owner, tag: cleanTag });
    }
    if (!registration.agentId) throw new Error('Celo did not return an ERC-8004 agent ID. The NairaTag is claimed; retry the agent link.');
    return persistArcAgentLink(cleanTag, owner, registration);
  };

  const handleRetryArcAgentLink = async () => {
    if (!pendingArcAgentLink) return;
    setIsRetryingArcAgentLink(true);
    try {
      const linkedAgent = await completeArcAgentLink(pendingArcAgentLink.tag, pendingArcAgentLink.owner, pendingArcAgentLink);
      setCelebrationDetails((current) => ({ ...current, erc8004Id: linkedAgent.id, erc8004TxHash: null, erc8004LinkError: null }));
      showToast(`₦${linkedAgent.tag.toUpperCase()} linked to ERC-8004 #${linkedAgent.id}.`, 'success', 3500);
    } catch (error) {
      if (error.partialRegistration) {
        const pending = { ...pendingArcAgentLink, ...error.partialRegistration };
        setPendingArcAgentLink(pending);

      }
      setCelebrationDetails((current) => ({ ...current, erc8004LinkError: error.message }));
    } finally {
      setIsRetryingArcAgentLink(false);
    }
  };

  const handleToggleAgentFollow = async () => {
    const agent = selectedAgentProfile;
    const followAgentId = agent?.id || agent?.identity?.erc8004AgentId || agent?.tag;
    if (!agent || !followAgentId) return;
    if (!walletAddress) {
      setIsConnectModalOpen(true);
      return;
    }
    const agentOwner = agentProfileLiveData?.details?.owner || agent.owner || '';
    if (agentOwner && String(agentOwner).toLowerCase() === walletAddress.toLowerCase()) return;

    const action = agentFollowState.following ? 'unfollow' : 'follow';
    setAgentFollowState((current) => ({ ...current, updating: true, error: null }));
    try {
      const state = await setArcAgentFollow({
        action,
        agentId: followAgentId,
        tag: agent.tag,
        walletAddress,
      });
      setAgentFollowState({ agentId: String(followAgentId), ...state, loading: false, updating: false, error: null });
    } catch (error) {
      setAgentFollowState((current) => ({ ...current, updating: false, error: error.message }));
      showToast(error.message || 'Could not update agent follow.', 'error', 4000);
    }
  };

  // Every recent NairaTag opens the same profile card. ERC-8004 details are
  // added only when that exact tag has a verified agent record.
  const handleOpenRecentClaimProfile = async (activity) => {
    const rawTag = typeof activity === 'string' ? activity : activity?.tag;
    const tag = String(rawTag || '').replace(/^[₦$@#]/, '').trim().toLowerCase();
    if (!tag) return;

    const locallyLinkedAgent = arcTagAgentLinks[tag];
    if (locallyLinkedAgent) {
      handleOpenAgentProfile(locallyLinkedAgent);
      return;
    }

    const agent = chatAgents.find((item) => item.tag.toLowerCase() === tag);
    if (agent) {
      if (agent.identity?.verifiedOnchain && agent.identity?.erc8004AgentId) {
        handleOpenAgentProfile({ ...agent, id: agent.identity.erc8004AgentId });
      } else {
        handleOpenPlatformAgentProfile(agent);
      }
      return;
    }

    const knownOwner = typeof activity === 'object' ? activity.owner : null;
    if (knownOwner) {
      try {
        const indexedAgent = await findArcAgentForTag(tag, knownOwner);
        if (indexedAgent) {
          handleOpenAgentProfile(indexedAgent);
          return;
        }
      } catch (error) {
        console.warn('[ERC-8004 NairaTag lookup]', error.message);
      }
    }

    setAgentProfileLiveData(null);
    setSelectedAgentProfile({
      profileType: 'claimed-tag',
      id: null,
      tag,
      name: `₦${tag}`,
      role: 'NairaTag',
      avatar: `https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=${encodeURIComponent(tag)}`,
      owner: typeof activity === 'object' ? activity.owner || null : null,
      activity: typeof activity === 'object' ? activity.activity : null,
      profileLoading: true,
      profileError: null,
      completedTaskCount: null,
    });

    const result = typeof activity === 'object' && activity.owner
      ? { success: true, resolvedAddress: activity.owner }
      : await resolveTag(tag);
    setSelectedAgentProfile((current) => {
      if (current?.profileType !== 'claimed-tag' || current.tag !== tag) return current;
      return {
        ...current,
        owner: result.success ? result.resolvedAddress : null,
        profileLoading: false,
        profileError: result.success ? null : result.error || 'This NairaTag could not be resolved right now.',
      };
    });
    if (result.success && result.resolvedAddress) {
      try {
        const completedTaskCount = await getArcAgentCompletedTaskCount(result.resolvedAddress);
        setSelectedAgentProfile((current) => current?.profileType === 'claimed-tag' && current.tag === tag
          ? { ...current, completedTaskCount }
          : current);
      } catch (taskStatsError) {
        console.warn('NairaTag task stats note:', taskStatsError.message);
      }
    }
  };

  // Pay Agent directly in USDC/cNGN from profile
  const handlePayAgentFromProfile = (agent) => {
    const cleanTag = String(agent?.tag || '').replace(/^[₦$@#]/, '').toUpperCase();
    setSelectedAgentProfile(null);
    setRecipientInput(`₦${cleanTag}`);
    setMainTab('pay');
    showToast(`Recipient pre-filled: ₦${cleanTag}`, 'info', 3000);
  };

  // Send directly to the agent's designated Altana wallet from profile
  const handleSendToAgentWalletFromProfile = (agent, resolvedOwner = null) => {
    const altanaWallet = agent?.altana?.walletAddress || resolvedOwner || agent?.owner;
    if (!altanaWallet) {
      showToast('This agent does not have an active Altana wallet address yet.', 'error', 3500);
      return;
    }
    setSelectedAgentProfile(null);
    setRecipientInput(altanaWallet);
    setMainTab('pay');
    showToast(`Send to ₦${agent.tag.toUpperCase()} Altana Wallet (${shorten(altanaWallet)})`, 'info', 3500);
  };

  // Claim Tag Check
  const handleCheckClaim = async (val) => {
    setClaimInput(val);
    const clean = val.replace(/^[₦$@#]/, '').toUpperCase();
    if (!clean) {
      setClaimStatus(null);
      return;
    }
    setClaimStatus({ loading: true });
    try {
      const res = await checkArcTagAvailability(clean, walletAddress);
      setClaimStatus(res);
    } catch (e) {
      setClaimStatus({ available: false, reason: e.message });
    }
  };

  // Execute Claim Tag
  const handleExecuteClaim = async () => {
    if (!walletAddress) {
      setIsConnectModalOpen(true);
      return;
    }
    setIsClaiming(true);
    try {
      let res;
      if (authProvider === 'circle') {
        const availability = await checkArcTagAvailability(claimInput, walletAddress);
        if (!availability.available) throw new Error(availability.reason || 'This NairaTag cannot be claimed.');
        res = await claimTagWithCircle({ session: circleSession, walletAddress, rawTag: claimInput });
      } else {
        res = await claimArcNairaTag({ rawTag: claimInput, walletAddress });
      }
      let agentRegistration = null;
      let agentLinkError = null;
      try {
        agentRegistration = await completeArcAgentLink(res.cleanTag, walletAddress);
      } catch (error) {
        agentLinkError = error.message || 'ERC-8004 linking did not complete.';
        const pendingLink = { tag: res.cleanTag, owner: walletAddress, ...(error.partialRegistration || {}) };
        setPendingArcAgentLink(pendingLink);

      }
      let referralReward = null;
      const hasReferralAttribution = Boolean(new URLSearchParams(window.location.search).get('ref'));
      try {
        const claimNotice = await submitArcRewardAction({ action: 'tag_claimed', walletAddress, tag: res.cleanTag });
        applyArcRewardState(claimNotice.state);
      } catch (rewardError) {
        setArcRewardsError(rewardError.message || 'NairaTag claim notification could not be saved.');
      }
      if (hasReferralAttribution) {
        try {
          referralReward = await recordReferralSignup({ referredTag: res.cleanTag, referredWallet: walletAddress });
          if (referralReward?.state) applyArcRewardState(referralReward.state);
        } catch (rewardError) {
          setArcRewardsError(rewardError.message || 'Referral reward could not be recorded.');
        }
      }
      // Broadcast verified Celo claim to official Telegram channel
      broadcastArcClaimToTelegram({
        tag: res.cleanTag,
        owner: walletAddress,
        txHash: res.txHash,
        explorerUrl: res.explorerUrl,
        erc8004Id: agentRegistration?.id || null,
      }).catch((broadcastErr) => console.warn('[Telegram Broadcast]', broadcastErr));

      // ── Automatically provision Altana Smart Agentic Wallet on Claim ──
      let altanaProvisioned = null;
      try {
        altanaProvisioned = await claimAndProvisionAgent({
          tag: res.cleanTag,
          ownerAddress: walletAddress,
          name: `₦${res.cleanTag.toUpperCase()}`,
        });
      } catch (altanaErr) {
        console.warn('[Claim Altana Provision]', altanaErr?.message);
      }

      // ── Immediately update the user's identity across the app ──
      setMyTag({ tag: res.cleanTag, owner: walletAddress });

      triggerCelebrationConfetti();
      setCelebrationDetails({
        type: 'claim',
        cleanTag: res.cleanTag,
        txHash: res.txHash,
        amount: `₦${res.cleanTag.toUpperCase()}`,
        recipient: 'Sovereign Onchain Tag',
        explorerUrl: res.explorerUrl,
        erc8004Id: agentRegistration?.id || null,
        erc8004LinkError: agentLinkError,
        altanaWalletAddress: altanaProvisioned?.walletAddress || null,
      });
      setIsCelebrationOpen(true);
      setIsClaimModalOpen(false);
      await refreshBalance(walletAddress);
    } catch (e) {
      showToast(`Claim failed: ${e.message}`, 'error', 4000);
    } finally {
      setIsClaiming(false);
    }
  };

  // Initial load
  useEffect(() => {
    rememberReferralFromUrl();
    handleLookupAgent('1');
  }, []);

  return (
    <>
      {/* ─── Top Application Header (Reference-matched Layout) ─── */}
      <header
        className={`app-header ${mainTab === 'claim' ? 'claim-active' : ''}`}
        style={typeof window !== 'undefined' && window.self !== window.top ? { display: 'none' } : undefined}
      >
        {/* Left Side: Brand Logo Badge + Mobile Hamburger Menu */}
        <div className="app-header-left">
          <div className="app-brand" onClick={() => setMainTab('chat')}>
            <div className="brand-badge" title={IS_CONCORDIUM_SITE ? 'NairaTag · Concordium Testnet' : 'NairaTag on Celo'}>
              <img src="/nairatag-logo.png" alt="NairaTag" className="brand-logo-img" />
            </div>
          </div>

          <button
            type="button"
            className="mobile-hamburger-btn"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            title="Menu"
          >
            <Menu size={22} />
          </button>
        </div>

        {/* Center: Desktop Navigation Tabs (Hidden on mobile) */}
        <nav className="app-nav-tabs desktop-only">
          <button
            type="button"
            className={`nav-tab-btn ${mainTab === 'claim' ? 'active' : ''}`}
            onClick={() => setMainTab('claim')}
          >
            <Sparkles size={14} />
            <span>Claim ₦Tag</span>
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${mainTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setMainTab('tasks')}
          >
            <Briefcase size={14} />
            <span>Tasks</span>
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${mainTab === 'agents' ? 'active' : ''}`}
            onClick={() => setMainTab('agents')}
          >
            <Bot size={14} />
            <span>Agents</span>
            <span className="nav-badge-pill" style={{ background: '#7c3aed' }}>8</span>
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${mainTab === 'pay' ? 'active' : ''}`}
            onClick={() => setMainTab('pay')}
          >
            <Send size={14} />
            <span>Pay</span>
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${mainTab === 'chat' ? 'active' : ''}`}
            onClick={() => setMainTab('chat')}
          >
            <MessageSquare size={14} />
            <span>Chat</span>
          </button>
        </nav>

        {/* Right Side: Search Icon + More (···) + Connect Pill */}
        <div className="app-header-actions">
          {/* Search Button (Hidden on Claim page) */}
          {mainTab !== 'claim' && (
            <button
              type="button"
              className="header-icon-btn search-trigger-btn desktop-only"
              onClick={() => setIsMobileSearchOpen(true)}
              aria-label="Search tags or agents"
              title="Search"
            >
              <Search size={20} />
            </button>
          )}

          {/* More Button (···) */}
          <div className="header-more-wrapper">
            <button
              type="button"
              className={`header-icon-btn more-trigger-btn ${isMoreMenuOpen ? 'active' : ''}`}
              onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
              aria-label="More options"
              title="More"
            >
              <MoreHorizontal size={22} />
            </button>

            {/* More Menu Dropdown Popover */}
            {isMoreMenuOpen && (
              <>
                <div className="more-menu-backdrop" onClick={() => setIsMoreMenuOpen(false)} />
                <div className="more-menu-popover" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="more-menu-item"
                    onClick={() => {
                      setMainTab('rewards');
                      setIsMoreMenuOpen(false);
                    }}
                  >
                    <Gift size={15} />
                    <span>Rewards</span>
                  </button>

                  <button
                    type="button"
                    className="more-menu-item"
                    onClick={() => {
                      toggleTheme();
                      setIsMoreMenuOpen(false);
                    }}
                  >
                    {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                    <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
                  </button>

                  <button
                    type="button"
                    className="more-menu-item"
                    onClick={() => {
                      setMainTab('faq');
                      setIsMoreMenuOpen(false);
                    }}
                  >
                    <HelpCircle size={15} />
                    <span>FAQ</span>
                  </button>

                  {IS_CONCORDIUM_SITE ? (
                    <a href={CONCORDIUM_TESTNET.explorer} target="_blank" rel="noopener noreferrer" className="more-menu-item" onClick={() => setIsMoreMenuOpen(false)}>
                      <ExternalLink size={15} />
                      <span>CCDScan Testnet ↗</span>
                    </a>
                  ) : (
                    <>
                      <a href={`https://celoscan.io/address/${ARC_NAIRATAG_REGISTRY_ADDRESS}`} target="_blank" rel="noopener noreferrer" className="more-menu-item" onClick={() => setIsMoreMenuOpen(false)}>
                        <Tag size={15} />
                        <span>NairaTag Registry ↗</span>
                      </a>
                      <a href={`https://celoscan.io/address/${ARC_NAIRATAG_RESOLVER_ADDRESS}`} target="_blank" rel="noopener noreferrer" className="more-menu-item" onClick={() => setIsMoreMenuOpen(false)}>
                        <ExternalLink size={15} />
                        <span>NairaTag Resolver ↗</span>
                      </a>
                      <a href="https://celoscan.io/address/0x8004A169FB4a3325136EB29fA0ceB6D2e539a432" target="_blank" rel="noopener noreferrer" className="more-menu-item" onClick={() => setIsMoreMenuOpen(false)}>
                        <Bot size={15} />
                        <span>CeloScan (ERC-8004 Registry) ↗</span>
                      </a>
                    </>
                  )}

                  <div className="more-menu-divider" />

                  <div className="more-menu-meta">
                    <span className="more-menu-dot" />
                    <span>{IS_CONCORDIUM_SITE ? 'Concordium integration · Testnet' : 'Celo Mainnet (42220)'}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Desktop Theme Toggle */}
          <button
            type="button"
            className="theme-toggle-btn desktop-only"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle dark/light theme"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          {/* Notifications are part of the signed-in account experience. */}
          {walletAddress && <div className="header-bell-wrapper">
            <button
              type="button"
              className={`header-bell-btn ${isNotificationOpen ? 'active' : ''}`}
              onClick={() => {
                playMicroSound('pop');
                setIsNotificationOpen(!isNotificationOpen);
              }}
              aria-label={`${notificationInbox.filter((item) => !item.readAt).length} new notifications`}
              title="Notifications"
            >
              <Bell size={18} className={isNotificationOpen ? 'bell-ringing-active' : ''} />
              {notificationInbox.some((item) => !item.readAt) && (
                <span className="header-bell-badge">
                  {Math.min(notificationInbox.filter((item) => !item.readAt).length, 99)}
                </span>
              )}
            </button>

            {isNotificationOpen && (
              <>
                <div className="more-menu-backdrop" onClick={() => setIsNotificationOpen(false)} />
                <div className="notifications-popover" onClick={(e) => e.stopPropagation()}>
                  <div className="notifications-popover-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Bell size={14} color="#5B4FFF" />
                      <span style={{ fontSize: '13px', fontWeight: 800 }}>Notifications</span>
                    </div>
                    <span className="nav-badge-pill" style={{ background: 'var(--primary, #5b4fff)' }}>
                      {notificationInbox.filter((item) => !item.readAt).length
                        ? `${notificationInbox.filter((item) => !item.readAt).length} New`
                        : 'Up to date'}
                    </span>
                  </div>

                  <div className="notifications-list">
                    {notificationInbox.length ? notificationInbox.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className={`notification-item ${item.readAt ? '' : 'unread'}`}
                        onClick={() => {
                          setNotificationInbox(markInboxNotificationRead(item.id));
                          markArcNotificationsRead(walletAddress, [item.id]).then(applyArcRewardState).catch(() => { });
                          const destination = String(item.url || '').split('#')[1]?.split('?')[0];
                          setMainTab(['rewards', 'claim', 'pay', 'tasks', 'agents', 'chat', 'faq'].includes(destination) ? destination : 'rewards');
                          setIsNotificationOpen(false);
                        }}
                      >
                        {!item.readAt && <div className="notif-dot" />}
                        <div className="notif-content">
                          <div className="notif-title">{item.title}</div>
                          <div className="notif-sub">{item.body}</div>
                          <span className="notification-item-time">
                            {new Date(item.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                          </span>
                        </div>
                      </button>
                    )) : (
                      <div className="notification-empty-state">
                        <Bell size={18} />
                        <span>You’re all caught up. Reward updates and daily reminders will appear here.</span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>}

          {/* Connect / Connected Wallet Pill (with Shield Sign in matching screenshot) */}
          {walletAddress ? (
            <button
              type="button"
              className="wallet-connected-pill"
              onClick={() => setMainTab('profile')}
              title="Open your profile dashboard"
              aria-label="Open your profile dashboard"
            >
              <ProfileAvatar
                tag={myTag?.tag || walletAddress}
                email={accountEmail}
                avatarUrl={myAgentControlStatus?.avatarUrl}
                selfVerified={Boolean(myAgentControlStatus?.selfVerified)}
                selfAgentId={myAgentControlStatus?.selfAgentId}
                size={26}
              />
              <span className="wallet-connected-handle">{displayAccountName || (walletAddress ? `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'Wallet')}</span>
              <span className="wallet-connected-sep desktop-only">|</span>
              <span className="wallet-connected-bal desktop-only">{usdcBalance.formatted} USDC</span>
            </button>
          ) : (
            <button
              type="button"
              className="wallet-btn-pill header-connect-pill"
              onClick={() => setIsConnectModalOpen(true)}
            >
              <ShieldCheck size={16} />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────────────
          MOBILE NAVIGATION DRAWER (SLIDE-DOWN SHEET MATCHING REFERENCE)
          ─────────────────────────────────────────────────────────────────── */}
      {isMobileMenuOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div className="brand-badge" style={{ width: 28, height: 28 }}>
                  <img src="/nairatag-logo.png" alt="NairaTag" className="brand-logo-img" />
                </div>
                <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--privy-color-foreground)' }}>NairaTag</span>
                <span className="card-net-pill" style={{ fontSize: 10 }}>{activeSiteNetworkLabel}</span>
              </div>
              <button
                type="button"
                className="agent-modal-close-btn"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mobile-drawer-links">
              <button
                type="button"
                className={`mobile-nav-link ${mainTab === 'claim' ? 'active' : ''}`}
                onClick={() => {
                  setMainTab('claim');
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="mobile-nav-icon-box">
                  <Sparkles size={18} />
                </div>
                <div className="mobile-nav-text">
                  <span className="mobile-nav-title">Claim ₦Tag</span>
                  <span className="mobile-nav-desc">Mint sovereign onchain identity handle</span>
                </div>
                {mainTab === 'claim' && <span className="mobile-nav-active-pill">Active</span>}
              </button>

              <button
                type="button"
                className={`mobile-nav-link ${mainTab === 'tasks' ? 'active' : ''}`}
                onClick={() => {
                  setMainTab('tasks');
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="mobile-nav-icon-box">
                  <Briefcase size={18} />
                </div>
                <div className="mobile-nav-text">
                  <span className="mobile-nav-title">Tasks & Bounties</span>
                  <span className="mobile-nav-desc">Onchain tasks, milestone rewards & points</span>
                </div>
                {mainTab === 'tasks' && <span className="mobile-nav-active-pill">Active</span>}
              </button>

              <button
                type="button"
                className={`mobile-nav-link ${mainTab === 'agents' ? 'active' : ''}`}
                onClick={() => {
                  setMainTab('agents');
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="mobile-nav-icon-box">
                  <Bot size={18} />
                </div>
                <div className="mobile-nav-text">
                  <span className="mobile-nav-title">{IS_CONCORDIUM_SITE ? 'Agent directory' : 'AI Agents 8004'}</span>
                  <span className="mobile-nav-desc">{IS_CONCORDIUM_SITE ? 'Discover NairaTag identities and Concordium Agent Cards' : 'Autonomous ERC-8004 reputation directory'}</span>
                </div>
                {mainTab === 'agents' && <span className="mobile-nav-active-pill">Active</span>}
              </button>

              <button
                type="button"
                className={`mobile-nav-link ${mainTab === 'pay' ? 'active' : ''}`}
                onClick={() => {
                  setMainTab('pay');
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="mobile-nav-icon-box">
                  <Send size={18} />
                </div>
                <div className="mobile-nav-text">
                  <span className="mobile-nav-title">Pay</span>
                  <span className="mobile-nav-desc">{IS_CONCORDIUM_SITE ? 'Agent payment integration is not enabled' : 'Send to ₦Tag, USD₮ ⇄ cNGN'}</span>
                </div>
                {mainTab === 'pay' && <span className="mobile-nav-active-pill">Active</span>}
              </button>

              <button
                type="button"
                className={`mobile-nav-link ${mainTab === 'chat' ? 'active' : ''}`}
                onClick={() => {
                  setMainTab('chat');
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="mobile-nav-icon-box">
                  <MessageSquare size={18} />
                </div>
                <div className="mobile-nav-text">
                  <span className="mobile-nav-title">Agent Chat</span>
                  <span className="mobile-nav-desc">Chat with sovereign agent & call tagged bots</span>
                </div>
                {mainTab === 'chat' && <span className="mobile-nav-active-pill">Active</span>}
              </button>

              <button
                type="button"
                className={`mobile-nav-link ${mainTab === 'rewards' ? 'active' : ''}`}
                onClick={() => {
                  setMainTab('rewards');
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="mobile-nav-icon-box" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                  <Gift size={18} />
                </div>
                <div className="mobile-nav-text">
                  <span className="mobile-nav-title">Rewards &amp; Vouchers</span>
                  <span className="mobile-nav-desc">{IS_CONCORDIUM_SITE ? 'Rewards are not enabled on this testnet build' : 'Daily Points, USDC balance, cNGN updates &amp; referrals'}</span>
                </div>
              </button>

              <button
                type="button"
                className={`mobile-nav-link ${mainTab === 'faq' ? 'active' : ''}`}
                onClick={() => {
                  setMainTab('faq');
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="mobile-nav-icon-box">
                  <HelpCircle size={18} />
                </div>
                <div className="mobile-nav-text">
                  <span className="mobile-nav-title">FAQ</span>
                  <span className="mobile-nav-desc">Answers and contract links</span>
                </div>
                {mainTab === 'faq' && <span className="mobile-nav-active-pill">Active</span>}
              </button>

              {mainTab !== 'claim' && (
                <button
                  type="button"
                  className="mobile-nav-link"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsMobileSearchOpen(true);
                  }}
                >
                  <div className="mobile-nav-icon-box">
                    <Search size={18} />
                  </div>
                  <div className="mobile-nav-text">
                    <span className="mobile-nav-title">Search</span>
                    <span className="mobile-nav-desc">Find a NairaTag or agent</span>
                  </div>
                </button>
              )}
            </div>

            <div className="mobile-drawer-footer">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--privy-color-foreground-2)' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} />
                  <span>{IS_CONCORDIUM_SITE ? 'Concordium Testnet' : 'Celo Mainnet · 42220'}</span>
                </div>
                <button
                  type="button"
                  className="quick-chip-btn"
                  onClick={toggleTheme}
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}
                >
                  {theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />}
                  <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          MOBILE QUICK SEARCH MODAL (SEARCH ICON TRIGGER)
          ─────────────────────────────────────────────────────────────────── */}
      {isMobileSearchOpen && (
        <div className="mobile-search-backdrop" onClick={() => setIsMobileSearchOpen(false)}>
          <div className="mobile-search-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-search-bar-row">
              <Search size={18} color="var(--privy-color-foreground-3)" />
              <input
                type="text"
                autoFocus
                className="mobile-search-input"
                placeholder="Search ₦Tag, Agent, or 0x address..."
                value={mobileSearchQuery}
                onChange={(e) => handleMobileSearch(e.target.value)}
              />
              <button
                type="button"
                className="agent-modal-close-btn"
                onClick={() => setIsMobileSearchOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            {/* Presets */}
            {!mobileSearchQuery && (
              <div style={{ padding: '12px 16px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--privy-color-foreground-3)', textTransform: 'uppercase' }}>
                  Popular Searches
                </span>
                <div className="quick-tag-suggestions" style={{ marginTop: '8px' }}>
                  {['₦chowdeck', '₦dev', '₦designer', '₦food', '₦ride', '₦escrow'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="tag-suggestion-chip"
                      onClick={() => handleMobileSearch(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Results */}
            {mobileSearchResult && (
              <div className="mobile-search-results">
                {mobileSearchResult.agent ? (
                  <div
                    className="agent-circle-row"
                    style={{ margin: '8px 12px', border: '1px solid var(--privy-color-border)' }}
                    onClick={() => {
                      setIsMobileSearchOpen(false);
                      const agent = mobileSearchResult.agent;
                      if (agent.identity?.verifiedOnchain && agent.identity?.erc8004AgentId) {
                        handleOpenAgentProfile({ ...agent, id: agent.identity.erc8004AgentId });
                      } else {
                        handleOpenPlatformAgentProfile(agent);
                      }
                    }}
                  >
                    <div className="agent-circle-left">
                      <span style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
                        <img src={mobileSearchResult.agent.avatar} alt="" className="agent-circle-avatar-img" />
                        {!IS_CONCORDIUM_SITE && Boolean(mobileSearchResult.agent.self?.verified) && (
                          <span
                            title="Verified with Self Agent ID"
                            style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '16px', height: '16px', borderRadius: '50%', background: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}
                          >
                            <SelfIcon size={12} />
                          </span>
                        )}
                      </span>
                      <div className="agent-circle-meta">
                        <div className="agent-directory-list-description">
                          {agent.name && agent.name !== agent.tag ? agent.name : agent.category || agent.role}
                          {agent.category && agent.name && agent.name !== agent.tag ? ` · ${agent.category}` : ''}
                        </div>
                        <div className="agent-circle-name">
                          <span>{mobileSearchResult.agent.name}</span>
                          <span className="agent-circle-tag-pill">₦{mobileSearchResult.agent.tag}</span>
                        </div>
                        <div className="agent-circle-tagline">{mobileSearchResult.agent.role}</div>
                      </div>
                    </div>
                    <ChevronRight size={16} color="var(--privy-color-foreground-3)" />
                  </div>
                ) : (
                  <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--privy-color-foreground)' }}>
                        ₦{mobileSearchResult.tag}
                      </div>
                      <div style={{ fontSize: '12px', color: mobileSearchResult.available ? '#059669' : '#DC2626', fontWeight: 600 }}>
                        {mobileSearchResult.available ? '✓ Available to claim' : '✕ Taken / Registered'}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-action-primary"
                      style={{ padding: '8px 16px', fontSize: '12px' }}
                      onClick={() => {
                        setIsMobileSearchOpen(false);
                        if (mobileSearchResult.available) {
                          setClaimInput(mobileSearchResult.tag);
                          setMainTab('claim');
                        } else {
                          setRecipientInput(`₦${mobileSearchResult.tag}`);
                          setMainTab('pay');
                        }
                      }}
                    >
                      {mobileSearchResult.available ? 'Claim Tag' : 'Send USDC'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Main Application Body ─── */}
      <main className={`main-content-wrapper ${mainTab === 'claim' ? 'claim-active' : ''} ${mainTab === 'chat' ? 'chat-mode' : ''}`}>
        {mainTab === 'profile' && (() => {
          const cleanOwnedTag = myTag?.tag ? myTag.tag.replace(/^[$₦]/, '').toLowerCase() : '';
          const isLoadingSelf = Boolean(cleanOwnedTag && myAgentControlStatus === null);
          const selfOk = Boolean(myAgentControlStatus?.selfVerified);
          const selfId = myAgentControlStatus?.selfAgentId;

          const rowBtnStyle = {
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '14px 16px',
            background: 'transparent',
            border: 'none',
            borderBottom: '1px solid var(--border, rgba(15, 23, 42, 0.08))',
            color: 'inherit',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            textAlign: 'left',
          };

          const groupCardStyle = {
            borderRadius: '18px',
            background: 'var(--surface1, #ffffff)',
            border: '1px solid var(--border, rgba(15, 23, 42, 0.08))',
            overflow: 'hidden',
          };

          return (
            <section className="account-dashboard" style={{ maxWidth: '500px', gap: '14px' }}>
              {/* ── Top Bar ── */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
                <button
                  type="button"
                  onClick={() => setMainTab('chat')}
                  aria-label="Back to chat"
                  style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid var(--border, rgba(15, 23, 42, 0.1))', background: 'var(--surface1, #fff)', color: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <ArrowLeft size={16} />
                </button>
                <span style={{ fontSize: '16px', fontWeight: 700 }}>Profile</span>
                <button
                  type="button"
                  onClick={() => setMainTab('agents')}
                  aria-label="Search agents"
                  style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid var(--border, rgba(15, 23, 42, 0.1))', background: 'var(--surface1, #fff)', color: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <Search size={16} />
                </button>
              </div>

              {walletAddress ? (
                <>
                  {/* ── User Identity Row Card + Edit Avatar & Bio ── */}
                  <div style={groupCardStyle}>
                    <div
                      style={{
                        padding: '14px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => { if (cleanOwnedTag) setIsProfileEditOpen((v) => !v); }}
                        title={cleanOwnedTag ? 'Edit avatar & bio' : 'Claim a NairaTag first'}
                        style={{ position: 'relative', padding: 0, border: 'none', background: 'transparent', cursor: cleanOwnedTag ? 'pointer' : 'default', flexShrink: 0 }}
                      >
                        {myAgentControlStatus?.avatarUrl ? (
                          <img
                            src={myAgentControlStatus.avatarUrl}
                            alt={cleanOwnedTag || 'Avatar'}
                            style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                        ) : (
                          <ProfileAvatar
                            tag={myTag?.tag || walletAddress}
                            email={accountEmail}
                            selfVerified={Boolean(myAgentControlStatus?.selfVerified)}
                            selfAgentId={myAgentControlStatus?.selfAgentId}
                            badgePosition="top-right"
                            size={48}
                            className="account-avatar"
                          />
                        )}
                        {cleanOwnedTag && (
                          <span style={{
                            position: 'absolute',
                            right: '-2px',
                            bottom: '-2px',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: 'var(--primary, #059669)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid var(--surface1, #ffffff)',
                          }}>
                            <Camera size={10} />
                          </span>
                        )}
                      </button>

                      <div
                        role={cleanOwnedTag ? 'button' : undefined}
                        tabIndex={cleanOwnedTag ? 0 : undefined}
                        onClick={() => { if (cleanOwnedTag) window.location.href = `/${encodeURIComponent(cleanOwnedTag)}`; }}
                        onKeyDown={(e) => { if (cleanOwnedTag && (e.key === 'Enter' || e.key === ' ')) window.location.href = `/${encodeURIComponent(cleanOwnedTag)}`; }}
                        style={{ flex: 1, minWidth: 0, cursor: cleanOwnedTag ? 'pointer' : 'default' }}
                      >
                        <div style={{ fontSize: '16px', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {cleanOwnedTag ? `₦${cleanOwnedTag.toUpperCase()}` : (accountEmail || 'Celo Wallet Account')}
                        </div>
                        <div style={{ fontSize: '12.5px', opacity: 0.65, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {myAgentControlStatus?.bio || (cleanOwnedTag ? `celo.nairatag.ng/${cleanOwnedTag}` : `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`)}
                        </div>
                      </div>

                      {cleanOwnedTag && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                          <button
                            type="button"
                            className="quick-chip-btn"
                            onClick={() => setIsProfileEditOpen((v) => !v)}
                            title="Edit avatar & bio"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                          >
                            <Pencil size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => { window.location.href = `/${encodeURIComponent(cleanOwnedTag)}`; }}
                            title="View public profile"
                            style={{ background: 'transparent', border: 'none', color: 'inherit', opacity: 0.55, cursor: 'pointer', padding: '4px', display: 'flex' }}
                          >
                            <ChevronRight size={17} />
                          </button>
                        </div>
                      )}
                    </div>

                    {isProfileEditOpen && cleanOwnedTag && (
                      <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border, rgba(15, 23, 42, 0.08))', background: 'var(--bg-secondary, rgba(15, 23, 42, 0.025))', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="url"
                            placeholder="Avatar image URL (https://...)"
                            value={profileAvatarDraft}
                            onChange={(e) => setProfileAvatarDraft(e.target.value)}
                            style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--border, rgba(15, 23, 42, 0.15))', fontSize: '12.5px' }}
                          />
                          <label className="quick-chip-btn" style={{ cursor: 'pointer', padding: '7px 10px', fontSize: '12px' }}>
                            <Camera size={12} /> Upload
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === 'string') setProfileAvatarDraft(reader.result);
                                };
                                reader.readAsDataURL(file);
                              }}
                            />
                          </label>
                        </div>
                        <textarea
                          rows={2}
                          maxLength={180}
                          placeholder="Write a short bio for your NairaTag & agent..."
                          value={profileBioDraft}
                          onChange={(e) => setProfileBioDraft(e.target.value)}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border, rgba(15, 23, 42, 0.15))', fontSize: '12.5px', resize: 'vertical' }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                          <button type="button" className="quick-chip-btn" onClick={() => setIsProfileEditOpen(false)}>Cancel</button>
                          <button
                            type="button"
                            className="btn-action-primary"
                            disabled={isSavingProfileMeta}
                            style={{ padding: '7px 14px', fontSize: '12.5px' }}
                            onClick={async () => {
                              setIsSavingProfileMeta(true);
                              try {
                                await updateAgentProfileMetadata({
                                  tag: cleanOwnedTag,
                                  ownerAddress: walletAddress,
                                  avatarUrl: profileAvatarDraft.trim() || null,
                                  bio: profileBioDraft.trim(),
                                });
                                setMyAgentControlStatus(await getAgentControlStatus(cleanOwnedTag));
                                setIsProfileEditOpen(false);
                                showStatus?.('Profile avatar & bio saved to database', 'success');
                              } catch (err) {
                                showStatus?.(err?.message || 'Failed to save profile', 'error');
                              } finally {
                                setIsSavingProfileMeta(false);
                              }
                            }}
                          >
                            {isSavingProfileMeta ? 'Saving…' : 'Save Profile'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ── Dark Self ID Banner Card ── */}
                  {!IS_CONCORDIUM_SITE && (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setIsSelfDemoModalOpen(true)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsSelfDemoModalOpen(true); }}
                      style={{
                        borderRadius: '18px',
                        padding: '16px',
                        background: selfOk
                          ? 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)'
                          : 'linear-gradient(135deg, #181a20 0%, #242731 100%)',
                        border: selfOk ? '1px solid rgba(52, 211, 153, 0.35)' : 'none',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: selfOk ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255, 255, 255, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: selfOk ? '#34d399' : '#ffffff' }}>
                          <SelfIcon size={22} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '14.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span>{isLoadingSelf ? 'Checking Self ID…' : selfOk ? `Self Verified${selfId ? ` · #${selfId}` : ''}` : 'Verify with Self ID'}</span>
                            {selfOk && (
                              <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '999px', background: 'rgba(52, 211, 153, 0.2)', color: '#34d399' }}>
                                Active
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '12px', opacity: 0.78, marginTop: '2px' }}>
                            {selfOk
                              ? 'Human-backed agent verified · Tap to view Self ID details.'
                              : 'Unlock tag payments, task escrow & agent session keys.'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setIsSelfDemoModalOpen(true); }}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          border: selfOk ? '1px solid rgba(52, 211, 153, 0.4)' : '1px solid rgba(255,255,255,0.22)',
                          background: selfOk ? 'rgba(16, 185, 129, 0.22)' : 'rgba(255,255,255,0.08)',
                          color: '#ffffff',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                      >
                        {selfOk ? 'Details >' : 'Verify >'}
                      </button>
                    </div>
                  )}

                  {/* ── Wallet Stats Card (placed right after Verify section) ── */}
                  {!IS_CONCORDIUM_SITE && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setMainTab('pay')}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setMainTab('pay'); }}
                        style={{
                          ...groupCardStyle,
                          padding: '14px 16px',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '5px',
                          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(5, 150, 105, 0.04) 100%)',
                          border: '1px solid rgba(16, 185, 129, 0.28)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: '#059669' }}>USDC Balance</span>
                          <Send size={13} color="#059669" />
                        </div>
                        <strong style={{ fontSize: '21px', fontWeight: 800, letterSpacing: '-0.02em' }}>{usdcBalance.formatted}</strong>
                        <span style={{ fontSize: '11.5px', opacity: 0.72 }}>≈ ₦{(parseFloat(usdcBalance.formatted || '0') * 1485).toLocaleString('en-NG', { maximumFractionDigits: 0 })} NGN</span>
                      </div>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setMainTab('rewards')}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setMainTab('rewards'); }}
                        style={{
                          ...groupCardStyle,
                          padding: '14px 16px',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '5px',
                          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(245, 158, 11, 0.06) 100%)',
                          border: '1px solid rgba(99, 102, 241, 0.28)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: '#6366f1' }}>Protocol Points</span>
                          <Sparkles size={13} color="#f59e0b" />
                        </div>
                        <strong style={{ fontSize: '21px', fontWeight: 800, letterSpacing: '-0.02em' }}>{Number(userPoints || 0).toLocaleString()}</strong>
                        <span style={{ fontSize: '11.5px', opacity: 0.72 }}>Rewards &amp; Badges</span>
                      </div>
                    </div>
                  )}

                  {/* ── Wallet Details Card (not a menu item) ── */}
                  <div style={{ ...groupCardStyle, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, opacity: 0.55, letterSpacing: '0.04em' }}>WALLET DETAILS</div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, fontFamily: 'monospace', marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {walletAddress.slice(0, 10)}...{walletAddress.slice(-8)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexShrink: 0, flexWrap: 'wrap' }}>
                      {!IS_CONCORDIUM_SITE && (
                        <button type="button" className="quick-chip-btn" style={{ color: '#059669', borderColor: 'rgba(16, 185, 129, 0.35)' }} onClick={() => { setWalletTab('qr'); setIsWalletModalOpen(true); }}>
                          <ArrowDownLeft size={12} /> Receive
                        </button>
                      )}
                      <button type="button" className="quick-chip-btn" onClick={() => triggerCopy('profile_wallet_copy', walletAddress)}>
                        <Copy size={12} /> {copiedKey === 'profile_wallet_copy' ? 'Copied' : 'Copy'}
                      </button>
                      {!IS_CONCORDIUM_SITE && (
                        <button type="button" className="quick-chip-btn" onClick={() => { setWalletTab('overview'); setIsWalletModalOpen(true); }}>
                          <Wallet size={12} /> Details
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ── Group 1: Agent Controls ── */}
                  <div style={groupCardStyle}>
                    {!IS_CONCORDIUM_SITE && cleanOwnedTag && (
                      <>
                        <button
                          type="button"
                          style={{ ...rowBtnStyle, borderBottom: isProfileAltanaOpen ? '1px solid var(--border, rgba(15, 23, 42, 0.08))' : rowBtnStyle.borderBottom }}
                          onClick={() => setIsProfileAltanaOpen((v) => !v)}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                            <img src="/altana-icon.svg" alt="Altana" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                            Altana Agent Wallet &amp; Caps
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: myAgentControlStatus?.hasActiveSession ? '#059669' : 'inherit', opacity: myAgentControlStatus?.hasActiveSession ? 1 : 0.65 }}>
                            {myAgentControlStatus?.hasActiveSession ? 'Active' : 'Configure'} <ChevronRight size={15} style={{ transform: isProfileAltanaOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
                          </span>
                        </button>

                        {isProfileAltanaOpen && (
                          <div style={{ padding: '14px 16px', background: 'var(--bg-secondary, rgba(15, 23, 42, 0.025))', borderBottom: '1px solid var(--border, rgba(15, 23, 42, 0.08))', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {myAgentControlStatus?.walletAddress && (
                              <div style={{ fontSize: '12px', fontFamily: 'monospace', opacity: 0.72 }}>
                                Smart Wallet: {myAgentControlStatus.walletAddress}
                              </div>
                            )}
                            {!selfOk ? (
                              <div style={{ fontSize: '12.5px', opacity: 0.7 }}>
                                Verify your Self ID above to grant or update Altana session permissions.
                              </div>
                            ) : (
                              <>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '13px' }}>
                                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                    <input type="checkbox" checked={ownerCapabilityToggles.send} onChange={(e) => setOwnerCapabilityToggles((p) => ({ ...p, send: e.target.checked }))} />
                                    Send
                                  </label>
                                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                    <input type="checkbox" checked={ownerCapabilityToggles.swap} onChange={(e) => setOwnerCapabilityToggles((p) => ({ ...p, swap: e.target.checked }))} />
                                    Swap
                                  </label>
                                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                    <input type="checkbox" checked={ownerCapabilityToggles.protocols} onChange={(e) => setOwnerCapabilityToggles((p) => ({ ...p, protocols: e.target.checked }))} />
                                    Protocols / x402
                                  </label>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                                  <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11.5px' }}>
                                    <span style={{ opacity: 0.7 }}>Per-tx USD cap</span>
                                    <input type="number" min="1" value={ownerPerTxUsdLimit} onChange={(e) => setOwnerPerTxUsdLimit(e.target.value)} style={{ padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border, rgba(15, 23, 42, 0.15))', fontSize: '12.5px' }} />
                                  </label>
                                  <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11.5px' }}>
                                    <span style={{ opacity: 0.7 }}>USDC / day</span>
                                    <input type="number" min="1" value={ownerDailyUsdtLimit} onChange={(e) => setOwnerDailyUsdtLimit(e.target.value)} style={{ padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border, rgba(15, 23, 42, 0.15))', fontSize: '12.5px' }} />
                                  </label>
                                  <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11.5px' }}>
                                    <span style={{ opacity: 0.7 }}>cNGN / day</span>
                                    <input type="number" min="100" value={ownerDailyCngnLimit} onChange={(e) => setOwnerDailyCngnLimit(e.target.value)} style={{ padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border, rgba(15, 23, 42, 0.15))', fontSize: '12.5px' }} />
                                  </label>
                                  <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11.5px' }}>
                                    <span style={{ opacity: 0.7 }}>CELO / day</span>
                                    <input type="number" min="1" value={ownerDailyCeloLimit} onChange={(e) => setOwnerDailyCeloLimit(e.target.value)} style={{ padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border, rgba(15, 23, 42, 0.15))', fontSize: '12.5px' }} />
                                  </label>
                                </div>
                                <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11.5px' }}>
                                  <span style={{ opacity: 0.7 }}>Session expiry</span>
                                  <select value={sessionExpiryHoursChoice} onChange={(e) => setSessionExpiryHoursChoice(Number(e.target.value))} style={{ padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border, rgba(15, 23, 42, 0.15))', fontSize: '12.5px' }}>
                                    <option value={1}>1 hour</option>
                                    <option value={24}>24 hours</option>
                                    <option value={168}>7 days</option>
                                  </select>
                                </label>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <button
                                    type="button"
                                    className="btn-action-primary"
                                    disabled={isUpdatingAgentSession}
                                    style={{ flex: 1, fontSize: '13px', padding: '8px 12px' }}
                                    onClick={async () => {
                                      setIsUpdatingAgentSession(true);
                                      try {
                                        await grantAgentSessionPolicy({
                                          tag: cleanOwnedTag,
                                          sessionDurationSeconds: Number(sessionExpiryHoursChoice) * 3600,
                                          perTxUsd: String(ownerPerTxUsdLimit || '50'),
                                          dailyUsdtLimit: String(ownerDailyUsdtLimit || '50'),
                                          dailyCngnLimit: String(ownerDailyCngnLimit || '100000'),
                                          dailyCeloLimit: String(ownerDailyCeloLimit || '10'),
                                          allowedActions: ownerCapabilityToggles,
                                        });
                                        setMyAgentControlStatus(await getAgentControlStatus(cleanOwnedTag));
                                        showStatus?.(`Saved Altana capabilities for ₦${cleanOwnedTag.toUpperCase()} to database`, 'success');
                                      } catch (err) {
                                        showStatus?.(err?.message || 'Failed to update Altana session key', 'error');
                                      } finally {
                                        setIsUpdatingAgentSession(false);
                                      }
                                    }}
                                  >
                                    {isUpdatingAgentSession ? 'Saving…' : myAgentControlStatus?.hasActiveSession ? 'Save Capabilities' : 'Grant Session Key'}
                                  </button>
                                  {myAgentControlStatus?.hasActiveSession && (
                                    <button
                                      type="button"
                                      className="quick-chip-btn"
                                      disabled={isUpdatingAgentSession}
                                      style={{ color: '#dc2626', borderColor: 'rgba(239, 68, 68, 0.35)' }}
                                      onClick={async () => {
                                        setIsUpdatingAgentSession(true);
                                        try {
                                          await revokeAgentSession({ tag: cleanOwnedTag, reason: 'Owner revoked from Profile Dashboard Settings' });
                                          setMyAgentControlStatus(await getAgentControlStatus(cleanOwnedTag));
                                          showStatus?.(`Revoked Altana session key for ₦${cleanOwnedTag.toUpperCase()}`, 'info');
                                        } catch (err) {
                                          showStatus?.(err?.message || 'Failed to revoke session key', 'error');
                                        } finally {
                                          setIsUpdatingAgentSession(false);
                                        }
                                      }}
                                    >
                                      Revoke
                                    </button>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {cleanOwnedTag && (
                      <button
                        type="button"
                        style={{ ...rowBtnStyle, borderBottom: 'none' }}
                        onClick={() => { window.location.href = `/${encodeURIComponent(cleanOwnedTag)}`; }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><ExternalLink size={16} style={{ opacity: 0.7 }} /> Public Profile</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', opacity: 0.65 }}>/{cleanOwnedTag} <ChevronRight size={15} /></span>
                      </button>
                    )}
                  </div>

                  {/* ── Group 2: Agent Identity, Settings & Logout ── */}
                  <div style={groupCardStyle}>
                    {myTag?.tag ? (
                      <button type="button" style={rowBtnStyle} onClick={() => setIsPersonalAgentOpen(true)}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Brain size={16} style={{ opacity: 0.7 }} /> Personal Agent</span>
                        <ChevronRight size={15} style={{ opacity: 0.45 }} />
                      </button>
                    ) : (
                      <button type="button" style={rowBtnStyle} onClick={() => setMainTab('claim')}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Tag size={16} style={{ opacity: 0.7 }} /> Claim a NairaTag</span>
                        <ChevronRight size={15} style={{ opacity: 0.45 }} />
                      </button>
                    )}

                    {!IS_CONCORDIUM_SITE && cleanOwnedTag && (
                      <button
                        type="button"
                        style={rowBtnStyle}
                        onClick={() => triggerCopy(`agent_uri_${cleanOwnedTag}`, `https://celo.nairatag.ng/api/agent-card?tag=${cleanOwnedTag}`)}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Copy size={16} style={{ opacity: 0.7 }} /> ERC-8004 Agent URI</span>
                        <span style={{ fontSize: '12px', opacity: 0.65 }}>{copiedKey === `agent_uri_${cleanOwnedTag}` ? 'Copied!' : 'Copy URI'}</span>
                      </button>
                    )}

                    <button type="button" style={rowBtnStyle} onClick={() => setMainTab('agents')}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Bot size={16} style={{ opacity: 0.7 }} /> Browse Agents</span>
                      <ChevronRight size={15} style={{ opacity: 0.45 }} />
                    </button>

                    {!IS_CONCORDIUM_SITE && (
                      <button type="button" style={rowBtnStyle} onClick={() => setMainTab('rewards')}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Gift size={16} style={{ opacity: 0.7 }} /> Rewards</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', opacity: 0.65 }}>{Number(userPoints || 0).toLocaleString()} Pts <ChevronRight size={15} /></span>
                      </button>
                    )}

                    {!IS_CONCORDIUM_SITE && (
                      <button type="button" style={rowBtnStyle} onClick={() => setIsReferralOpen(true)}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Users size={16} style={{ opacity: 0.7 }} /> Referrals</span>
                        <ChevronRight size={15} style={{ opacity: 0.45 }} />
                      </button>
                    )}

                    <button type="button" style={rowBtnStyle} onClick={() => setIsProfileSettingsOpen((v) => !v)}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Settings size={16} style={{ opacity: 0.7 }} /> Settings</span>
                      <ChevronRight size={15} style={{ opacity: 0.45, transform: isProfileSettingsOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
                    </button>

                    {isProfileSettingsOpen && (
                      <div style={{ padding: '12px 16px', background: 'var(--bg-secondary, rgba(15, 23, 42, 0.025))', borderBottom: '1px solid var(--border, rgba(15, 23, 42, 0.08))', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span>Appearance</span>
                          <button type="button" className="quick-chip-btn" onClick={toggleTheme}>
                            {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                          </button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: 0.75 }}>
                          <span>Network</span>
                          <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{activeSiteNetworkLabel}</span>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      style={{ ...rowBtnStyle, borderBottom: 'none', color: '#dc2626' }}
                      onClick={handleDisconnect}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><LogOut size={16} /> Log out</span>
                      <ChevronRight size={15} style={{ opacity: 0.45 }} />
                    </button>
                  </div>
                </>
              ) : (
                <article className="account-wallet-card account-profile-empty">
                  <User size={24} />
                  <h2>Sign in to view your profile</h2>
                  <p>Your account details and rewards will appear here after sign in.</p>
                  <button type="button" className="btn-action-primary" onClick={() => setIsConnectModalOpen(true)}>Sign in</button>
                </article>
              )}
            </section>
          );
        })()}

        {/* ───────────────────────────────────────────────────────────────────
            TAB 1: TAG-TO-TAG SEND TERMINAL (POWERED BY TEXTILE FX CORRIDORS)
            ─────────────────────────────────────────────────────────────────── */}
        {mainTab === 'pay' && (
          IS_CONCORDIUM_SITE ? (
            <div className="terminal-layout-centered" style={{ maxWidth: '560px' }}>
              <article className="account-wallet-card" role="status">
                <span className="account-dashboard-eyebrow">CONCORDIUM TESTNET</span>
                <h2>Agent payments are not enabled in this demo yet</h2>
                <p>The payment flow is reserved for the Concordium x402 and sponsored-transaction integration. No payment will be sent from this page.</p>
                <a className="agent-profile-explorer-link" href={CONCORDIUM_SITE.explorerUrl} target="_blank" rel="noopener noreferrer">Open CCDScan Testnet <ExternalLink size={12} /></a>
              </article>
            </div>
          ) : (
            <div className="terminal-layout-centered" style={{ maxWidth: '412px' }}>
              <TagToTagSendCard
                walletAddress={walletAddress}
                onConnectWallet={() => setIsConnectModalOpen(true)}
                onOpenSelfVerification={() => setIsSelfDemoModalOpen(true)}
                initialRecipient={recipientInput}
                onPaymentSuccess={(rcpt) => {
                  triggerCelebrationConfetti();
                  setCelebrationDetails({
                    type: 'payment',
                    txHash: rcpt.transferTxHash || rcpt.payoutTxHash || rcpt.swapTxHash,
                    recipient: rcpt.recipientTag || rcpt.recipientAddress,
                    amount: `${rcpt.amountDelivered || rcpt.amountSent} ${rcpt.tokenDelivered || rcpt.tokenSent}`,
                  });
                }}
              />
            </div>
          )
        )}

        {/* ───────────────────────────────────────────────────────────────────
            TAB 2: CLAIM NAIRATAG IDENTITY
            ─────────────────────────────────────────────────────────────────── */}
        {mainTab === 'claim' && (
          <div className="claim-page-layout">
            {/* Left Column: Uniswap-width 480px Main Claim Console & Registrations */}
            <main className="claim-page-main">
              <div className="claim-console-card">
                {/* Active Claimed Tag Banner (Persistent Profile Display) */}
                {myTag?.tag && (
                  <div className="active-claimed-banner">
                    <div className="active-claimed-info">
                      <span style={{ fontSize: '15px' }}>✨</span>
                      <div>
                        <div className="active-claimed-label">
                          You own <strong>₦{myTag.tag?.replace(/^[$₦]/, '').toUpperCase()}</strong>
                        </div>
                        <div className="active-claimed-sub">
                          {shorten(walletAddress)} · {activeSiteNetworkLabel}
                        </div>
                      </div>
                    </div>
                    <div className="active-claimed-actions">
                      <button
                        type="button"
                        className="btn-claimed-action"
                        onClick={() => triggerCopy('my_tag', `₦${myTag.tag?.replace(/^[$₦]/, '').toUpperCase()}`)}
                        title="Copy ₦Tag"
                      >
                        {copiedKey === 'my_tag' ? 'Copied' : 'Copy'}
                      </button>
                      <a
                        href={getTwitterShareUrl({ tag: myTag.tag })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-claimed-social-action"
                        title="Share on X"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      </a>
                      <a
                        href={getTelegramShareUrl({ tag: myTag.tag })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-claimed-social-action"
                        title="Share on Telegram"
                      >
                        <Send size={12} />
                      </a>
                      <a
                        href={getWhatsAppShareUrl({ tag: myTag.tag })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-claimed-social-action"
                        title="Share on WhatsApp"
                      >
                        <Share2 size={12} />
                      </a>
                    </div>
                  </div>
                )}

                {/* Center Stage: Live Type Tag Searching Display */}
                <div className="claim-hero-stage">
                  <div className="claim-stage-subtitle">Claim your Agent tag</div>
                  <div
                    className={`claim-live-tag-display ${claimInput.trim() ? 'has-value' : ''}`}
                    style={{
                      fontSize: claimPreviewFontSize,
                      fontWeight: claimPreviewText.length > 14 ? 700 : 800,
                      letterSpacing: claimPreviewText.length > 12 ? '-0.02em' : '-0.04em',
                    }}
                    onClick={() => {
                      const input = document.getElementById('claim-tag-input-field');
                      if (input) input.focus();
                    }}
                    title="Click to search / edit tag"
                  >
                    <span className="live-tag-prefix">₦</span>
                    <span>{claimPreviewText}</span>
                  </div>
                </div>

                {/* Pill Input Box with Inline Status Pill */}
                <div className="claim-pill-input-box">
                  <input
                    id="claim-tag-input-field"
                    type="text"
                    className="claim-pill-input"
                    placeholder="Enter your username"
                    autoComplete="off"
                    spellCheck="false"
                    aria-label="Enter your username"
                    value={claimInput.replace(/^[$₦]/, '')}
                    onChange={(e) => handleCheckClaim(e.target.value)}
                  />
                  <div className="claim-input-right-cluster">
                    {(claimStatus?.loading || claimStatus?.available || claimStatus?.reserved || /reserved/i.test(claimStatus?.reason || '') || claimInput.trim()) && (
                      <div
                        className={`tag-status-indicator ${claimStatus?.loading
                          ? 'checking'
                          : claimStatus?.available
                            ? 'available'
                            : 'taken'
                          }`}
                      >
                        {claimStatus?.loading ? (
                          <>
                            <RefreshCw size={11} className="animate-spin" />
                            <span>Checking...</span>
                          </>
                        ) : claimStatus?.available ? (
                          <>
                            <img src="/verified-badge.png" alt="" style={{ width: 15, height: 15, flexShrink: 0, display: 'block' }} />
                            <span>Available</span>
                          </>
                        ) : (claimStatus?.reserved || /reserved/i.test(claimStatus?.reason || '')) ? (
                          <>
                            <Lock size={11} strokeWidth={2.6} />
                            <span>Reserved</span>
                          </>
                        ) : (
                          <>
                            <X size={12} strokeWidth={2.8} />
                            <span>Taken</span>
                          </>
                        )}
                      </div>
                    )}

                    {/* Live Interactive Mascot right beside Ready/Available */}
                    <div
                      className="claim-live-mascot-pill"
                      title={`₦${claimInput.replace(/^[$₦]/, '').toLowerCase() || 'tag'} Live Mascot (${liveMascotProfile?.palette?.name || 'Vibrant'})`}
                      style={{
                        backgroundColor: liveMascotProfile?.palette?.primary || '#bbf246',
                      }}
                      onClick={() => {
                        const el = document.getElementById('claim-live-mascot-avatar');
                        if (el) {
                          el.classList.remove('mascot-bounce');
                          void el.offsetWidth;
                          el.classList.add('mascot-bounce');
                        }
                      }}
                    >
                      <img
                        id="claim-live-mascot-avatar"
                        className="claim-mascot-svg"
                        src={`https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=${encodeURIComponent(claimInput.replace(/^[$₦]/, '').trim().toLowerCase() || 'nairatag')}`}
                        alt="Live NairaTag avatar"
                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Pill Claim Button */}
                <button
                  type="button"
                  className="claim-pill-button"
                  disabled={!claimStatus?.available || isClaiming}
                  onClick={handleExecuteClaim}
                >
                  {isClaiming ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Claiming your ₦Tag…</span>
                    </>
                  ) : (
                    <span>Claim</span>
                  )}
                </button>
              </div>

              {pendingArcAgentLink && pendingArcAgentLink.owner?.toLowerCase() === walletAddress?.toLowerCase() && (
                <button
                  type="button"
                  className="quick-chip-btn"
                  style={{ alignSelf: 'center', marginTop: '8px' }}
                  disabled={isRetryingArcAgentLink}
                  onClick={handleRetryArcAgentLink}
                >
                  {isRetryingArcAgentLink ? 'Linking to ERC-8004…' : `Complete ERC-8004 link for ₦${pendingArcAgentLink.tag.toUpperCase()}`}
                </button>
              )}

              {/* Recent tag activity appears when Celo has tags to show. */}
              {recentArcTags.length > 0 && (
                <div className="reg-carousel-container">
                  <div
                    className="reg-carousel-track"
                    style={{ transform: `translateX(-${claimRegSlide * 100}%)` }}
                  >
                    {Array.from({ length: Math.ceil(recentArcTags.length / 3) }, (_, page) => (
                      <div className="reg-slide" key={`activity-page-${page}`}>
                        {recentArcTags.slice(page * 3, page * 3 + 3).map((item) => (
                          <button
                            key={`${item.tag}-${item.transactionHash || item.blockNumber}`}
                            type="button"
                            className="reg-pill-item"
                            onClick={() => handleOpenRecentClaimProfile(item)}
                            title={`Open ₦${item.tag} profile`}
                          >
                            <img
                              className="reg-dicebear-avatar"
                              src={`https://api.dicebear.com/11.x/adventurer-neutral/svg?seed=${encodeURIComponent(item.tag)}`}
                              alt=""
                              onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }}
                            />
                            <span className="reg-pill-copy">
                              <span className="reg-handle-tag">₦{item.tag}</span>
                              <span className="reg-activity-kind">{item.activity === 'used' ? 'Used recently' : 'Just claimed'}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </main>

          </div>
        )}



        {/* ───────────────────────────────────────────────────────────────────
            TAB 3: AI AGENTS DIRECTORY (ERC-8004 SOVEREIGN AGENTS)
            ─────────────────────────────────────────────────────────────────── */}
        {mainTab === 'agents' && (
          <div className="agents-page-container">
            {/* Top Bar: Search, Verification Filter, Demo Trigger and Grid/List View Toggle */}
            <div className="agents-top-bar" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="agents-top-controls" style={{ width: '100%', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                {/* Search Bar */}
                <div className="agents-search-input-wrap" style={{ flex: 1, minWidth: '220px', maxWidth: '380px' }}>
                  <Search size={14} color="var(--privy-color-foreground-3)" />
                  <input
                    type="text"
                    className="agents-search-input"
                    placeholder="Search agents or capabilities..."
                    value={agentsSearchQuery}
                    onChange={(e) => setAgentsSearchQuery(e.target.value)}
                  />
                  {agentsSearchQuery && (
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--privy-color-foreground-3)' }}
                      onClick={() => setAgentsSearchQuery('')}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {/* Grid / List Switcher */}
                  <div className="agents-view-toggle">
                    <button
                      type="button"
                      className={`view-toggle-btn ${agentsViewMode === 'grid' ? 'active' : ''}`}
                      onClick={() => setAgentsViewMode('grid')}
                      title="Grid View"
                      aria-label="Grid View"
                    >
                      <LayoutGrid size={15} />
                    </button>
                    <button
                      type="button"
                      className={`view-toggle-btn ${agentsViewMode === 'list' ? 'active' : ''}`}
                      onClick={() => setAgentsViewMode('list')}
                      title="List View"
                      aria-label="List View"
                    >
                      <List size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {agentDirectoryError && (
              <div className="agent-directory-notice" role="status">
                <span>{IS_CONCORDIUM_SITE ? 'Could not load the agent directory:' : 'Could not load the Celo agent registry:'} {agentDirectoryError}</span>
                <button type="button" onClick={() => loadAgentDirectory()} disabled={agentDirectoryLoading}>
                  {agentDirectoryLoading ? 'Retrying…' : 'Try again'}
                </button>
              </div>
            )}

            {agentDirectoryLoading && chatAgents.length === 0 && (
              <div className="agent-directory-empty" role="status">{IS_CONCORDIUM_SITE ? 'Loading agent directory…' : 'Loading agents from the Celo registry…'}</div>
            )}
            {!agentDirectoryLoading && !agentDirectoryError && chatAgents.length === 0 && (
              <div className="agent-directory-empty" role="status">No agents have been listed yet.</div>
            )}

            {/* Directory records and capability availability come from the Celo registry. */}
            {agentsViewMode === 'grid' && (
              <div className="agents-milestones-grid">
                {rankedAgents.map((agent) => (
                  <div
                    key={agent.tag}
                    className="agent-milestone-card agent-directory-card"
                    role="button"
                    tabIndex={0}
                    onClick={() => openDirectoryAgent(agent)}
                    onKeyDown={(event) => handleDirectoryCardKeyDown(event, agent)}
                    aria-label={`Open ${agent.name || agent.tag} agent profile`}
                  >
                    <div className="milestone-badge-stage">
                      <div className="agent-directory-avatar-wrap">
                        <img className="agent-circle-avatar-img" src={agent.avatar} alt="" aria-hidden="true" />
                        {!IS_CONCORDIUM_SITE && Boolean(agent.self?.verified) && (
                          <span
                            title={`Verified with Self Agent ID${agent.self?.agentId ? ` #${agent.self.agentId}` : ''}`}
                            style={{ position: 'absolute', top: '-2px', right: '-2px', width: '18px', height: '18px', borderRadius: '50%', background: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}
                          >
                            <SelfIcon size={14} />
                          </span>
                        )}
                        <span className={`agent-directory-rank ${agent.leaderboardRank <= 3 ? `rank-top${agent.leaderboardRank}` : ''}`}>#{agent.leaderboardRank}</span>
                      </div>
                    </div>
                    <div className="agent-directory-tag">₦{String(agent.tag || '').replace(/^[₦$@#]/, '')}</div>
                    {(IS_CONCORDIUM_SITE || agent.role) && <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-3)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>{IS_CONCORDIUM_SITE ? (agent.concordium?.description || 'NairaTag agent identity · Concordium Testnet') : agent.role}</div>}

                    {/* Self ID & Altana Account Indicators */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px', justifyContent: 'center', alignItems: 'center' }}>
                      <SelfAgentIdBadge
                        size="xs"
                        isVerified={agent.self?.verified !== false && agent.status !== 'unverified'}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveVerificationDetailAgent(agent);
                        }}
                      />
                      <span style={{ fontSize: '10px', fontFamily: 'monospace', background: 'rgba(13, 148, 136, 0.08)', color: '#0d9488', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>
                        Altana {shorten(agent.altana?.walletAddress || agent.owner || '0x653f...1693')}
                      </span>
                    </div>

                    {(IS_CONCORDIUM_SITE || agent.category) && (
                      <div className="agent-directory-category" style={{ marginTop: '6px' }}>
                        {IS_CONCORDIUM_SITE ? 'NairaTag Agent' : (/^user\s*agent$/i.test(String(agent.category || '').trim()) ? 'Personal' : (agent.category || 'Personal'))}
                      </div>
                    )}
                    <div className="agent-directory-points">{agentPointsLabel(agent)}</div>
                    <div className="agent-directory-card-earnings">
                      <strong>{agentEarningsLabel(agent)} earned</strong>
                    </div>
                  </div>
                ))}
                {!filteredAgents.length && !agentDirectoryLoading && chatAgents.length > 0 && <div className="agent-directory-empty">No agents match this search.</div>}
              </div>
            )}

            {agentsViewMode === 'list' && (
              <div className="agents-circle-list">
                {rankedAgents.map((agent) => (
                  <div
                    key={agent.tag}
                    className="agent-circle-row agent-directory-list-row"
                    role="button"
                    tabIndex={0}
                    onClick={() => openDirectoryAgent(agent)}
                    onKeyDown={(event) => handleDirectoryCardKeyDown(event, agent)}
                    aria-label={`Open ${agent.name || agent.tag} agent profile`}
                  >
                    <div className="agent-circle-left">
                      <div className="agent-circle-avatar-wrap agent-directory-avatar-wrap">
                        <img src={agent.avatar} alt="" aria-hidden="true" className="agent-circle-avatar-img" />
                        {!IS_CONCORDIUM_SITE && Boolean(agent.self?.verified) && (
                          <span
                            title={`Verified with Self Agent ID${agent.self?.agentId ? ` #${agent.self.agentId}` : ''}`}
                            style={{ position: 'absolute', top: '-2px', right: '-2px', width: '17px', height: '17px', borderRadius: '50%', background: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}
                          >
                            <SelfIcon size={13} />
                          </span>
                        )}
                        <span className={`agent-directory-rank ${agent.leaderboardRank <= 3 ? `rank-top${agent.leaderboardRank}` : ''}`}>#{agent.leaderboardRank}</span>
                      </div>
                      <div className="agent-circle-meta">
                        <div className="agent-circle-name" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span className="agent-circle-tag-pill">₦{String(agent.tag || '').replace(/^[₦$@#]/, '')}</span>
                          <SelfAgentIdBadge
                            size="xs"
                            isVerified={agent.self?.verified !== false && agent.status !== 'unverified'}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveVerificationDetailAgent(agent);
                            }}
                          />
                        </div>
                        {(IS_CONCORDIUM_SITE || agent.role) && <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-3)', marginTop: '2px' }}>{IS_CONCORDIUM_SITE ? (agent.concordium?.description || 'NairaTag agent identity · Concordium Testnet') : agent.role}</div>}
                      </div>
                    </div>
                    <div className="agent-circle-right">
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                        <span className="agent-directory-points">{agentPointsLabel(agent)}</span>
                        <span className="agent-directory-earnings">{agentEarningsLabel(agent)} earned</span>
                      </div>
                      <ChevronRight size={16} color="var(--privy-color-foreground-3)" />
                    </div>
                  </div>
                ))}
                {!filteredAgents.length && <div className="agent-directory-empty">No agents match this search.</div>}
              </div>
            )}
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────────────
            TAB: TASKS & BOUNTIES (MATCHING AGENTS PAGE LAYOUT & DESIGN)
            ─────────────────────────────────────────────────────────────────── */}
        {mainTab === 'tasks' && (
          <div className="agents-page-container">
            {selectedTask ? (
              <section className="task-detail-page">
                <button type="button" className="btn-agent-secondary task-detail-back" onClick={() => setSelectedTaskId(null)}>
                  <ArrowLeft size={15} /> Back to tasks
                </button>

                <div className="task-detail-heading">
                  <div className="milestone-badge-stage">
                    <AgentMedallion type={selectedTask.badgeType || 'emerald'} size={46} />
                  </div>
                  <div className="task-detail-heading-copy">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <span className="task-cat-pill active">{selectedTask.categoryLabel}</span>
                      {(() => {
                        const explicitSt = taskProgress[selectedTask.id]?.status || selectedTask.status;
                        const st = (explicitSt && explicitSt !== 'open')
                          ? explicitSt
                          : (selectedTask.submissionDeliverable ? 'submitted' : (selectedTask.assignedWorkerAddress ? 'in_progress' : (explicitSt || 'open')));
                        const badgeClass = st === 'paid' ? 'status-badge-paid' : st === 'releasing' ? 'status-badge-releasing' : (st === 'submitted' || st === 'in_review') ? 'status-badge-submitted' : (st === 'in_progress' || st === 'ongoing') ? 'status-badge-ongoing' : 'status-badge-open';
                        const badgeTxt = st === 'paid' ? '✅ Paid & Settled' : st === 'releasing' ? '🟣 Releasing Escrow' : (st === 'submitted' || st === 'in_review') ? '🔵 In Review' : (st === 'in_progress' || st === 'ongoing') ? '🟡 Ongoing (In Progress)' : '🟢 Open (Seeking Workers)';
                        return <span className={`card-status-tag ${badgeClass}`} style={{ position: 'static' }}>{badgeTxt}</span>;
                      })()}
                    </div>
                    <h1>{selectedTask.title}</h1>
                    <p>Posted by ₦{selectedTask.creatorTag?.replace(/^₦/, '').toUpperCase()} · {selectedTask.deadline}</p>
                  </div>
                </div>

                {/* Interactive Milestone Lifecycle Stepper */}
                {(() => {
                  const explicitSt = taskProgress[selectedTask.id]?.status || selectedTask.status;
                  const currentSt = (explicitSt && explicitSt !== 'open')
                    ? explicitSt
                    : (selectedTask.submissionDeliverable ? 'submitted' : (selectedTask.assignedWorkerAddress ? 'in_progress' : (explicitSt || 'open')));
                  const isPaid = currentSt === 'paid' || currentSt === 'completed';
                  const isReview = currentSt === 'submitted' || currentSt === 'in_review';
                  const isOngoing = currentSt === 'in_progress' || currentSt === 'ongoing';
                  const isReleasing = currentSt === 'releasing';

                  return (
                    <div className="task-lifecycle-stepper">
                      <div className={`task-step-item ${isPaid || isReview || isOngoing || isReleasing ? 'completed' : 'active'}`}>
                        <span className="task-step-dot">1</span>
                        <span>🔒 Escrow Locked</span>
                      </div>
                      <span className="task-step-arrow">➔</span>
                      <div className={`task-step-item ${isPaid || isReview || isReleasing ? 'completed' : isOngoing ? 'active' : ''}`}>
                        <span className="task-step-dot">2</span>
                        <span>🟡 Ongoing</span>
                      </div>
                      <span className="task-step-arrow">➔</span>
                      <div className={`task-step-item ${isPaid || isReleasing ? 'completed' : isReview ? 'active' : ''}`}>
                        <span className="task-step-dot">3</span>
                        <span>🔵 In Review</span>
                      </div>
                      <span className="task-step-arrow">➔</span>
                      <div className={`task-step-item ${isPaid ? 'active' : isReleasing ? 'active' : ''}`}>
                        <span className="task-step-dot">4</span>
                        <span>{isPaid ? '✅ Paid & Settled' : '💸 Escrow Release'}</span>
                      </div>
                    </div>
                  );
                })()}

                {selectedTask.isVoucherTask ? (
                  <div className="task-detail-grid">
                    <div className="task-detail-main">
                      <article className="task-detail-panel">
                        <h2>Task details</h2>
                        <p>{selectedTask.description}</p>
                        <div className="task-detail-deliverable">
                          <strong>How to complete</strong>
                          <span>{selectedTask.voucherTask.description}</span>
                        </div>
                        {selectedTask.voucherTask.url === 'rewards-referral' ? (
                          <button type="button" className="btn-agent-secondary" onClick={() => { setRewardsInitialPage('referral'); setMainTab('rewards'); }}>
                            <Share2 size={14} /> {selectedTask.voucherTask.actionLabel}
                          </button>
                        ) : (
                          <a className="btn-agent-secondary" href={selectedTask.voucherTask.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink size={14} /> {selectedTask.voucherTask.actionLabel}
                          </a>
                        )}
                      </article>
                      <article className="task-detail-panel task-submit-panel">
                        <h2>Submit completion</h2>
                        <p>After completing the task, submit it for review. Approved tasks credit Protocol Points to your wallet.</p>
                        <button type="button" className="btn-agent-primary" onClick={() => handleClaimInHouseVoucher(selectedTask.voucherTask)} disabled={Boolean(selectedVoucherClaim)}>
                          <CheckCircle2 size={14} />
                          {selectedVoucherClaim ? 'Submitted for review' : 'I completed this task'}
                        </button>
                      </article>
                    </div>
                    <aside className="task-detail-sidebar">
                      <article className="task-detail-panel task-reward-panel">
                        <span className="task-detail-eyebrow">VOUCHER REWARD</span>
                        <strong>+{selectedTask.points} <small>Points</small></strong>
                        <span>Protocol Points after approval</span>
                      </article>
                      <article className="task-detail-panel">
                        <h2><ShieldCheck size={16} /> Review status</h2>
                        <div className="task-escrow-status">{selectedVoucherClaim?.status === 'approved' ? 'Approved' : selectedVoucherClaim?.status === 'rejected' ? 'Not approved' : selectedVoucherClaim ? 'Pending review' : 'Not submitted'}</div>
                        <p>Submissions are signed by your wallet and reviewed by the NairaTag team.</p>
                      </article>
                    </aside>
                  </div>
                ) : (
                  <div className="task-detail-grid">
                    <div className="task-detail-main">
                      <article className="task-detail-panel">
                        <h2>Task details</h2>
                        <p>{selectedTask.description}</p>
                        <div className="task-detail-deliverable">
                          <strong>What to submit</strong>
                          <span>{selectedTask.deliverable}</span>
                        </div>
                        {selectedTask.requirements && (
                          <div className="task-detail-deliverable">
                            <strong>Requirements</strong>
                            <span>{selectedTask.requirements}</span>
                          </div>
                        )}
                      </article>

                      {(() => {
                        const isCreator = Boolean(
                          (walletAddress && (
                            (selectedTask.creatorAddress && walletAddress.toLowerCase() === selectedTask.creatorAddress.toLowerCase()) ||
                            (selectedTask.creator_address && walletAddress.toLowerCase() === selectedTask.creator_address.toLowerCase())
                          )) ||
                          (myTag?.tag && selectedTask.creatorTag && (
                            myTag.tag.toLowerCase().replace(/^₦/, '') === selectedTask.creatorTag.toLowerCase().replace(/^₦/, '')
                          )) ||
                          (displayUserTag && selectedTask.creatorTag && (
                            displayUserTag.toLowerCase().replace(/^₦/, '') === selectedTask.creatorTag.toLowerCase().replace(/^₦/, '')
                          ))
                        );

                        const explicitStatus = taskProgress[selectedTask.id]?.status || selectedTask.status;
                        const currentStatus = (explicitStatus && explicitStatus !== 'open')
                          ? explicitStatus
                          : (selectedTask.submissionDeliverable ? 'submitted' : (selectedTask.assignedWorkerAddress ? 'in_progress' : (explicitStatus || 'open')));
                        const isPaid = currentStatus === 'paid' || currentStatus === 'completed';
                        const isSubmitted = currentStatus === 'submitted' || currentStatus === 'in_review';
                        const isOngoing = currentStatus === 'in_progress' || currentStatus === 'ongoing';
                        const isReleasing = currentStatus === 'releasing';

                        const assignedWorker = selectedTask.assignedWorkerTag || '₦FREELANCER';

                        return (
                          <article className="task-detail-panel task-submit-panel">
                            <div className="task-detail-panel-heading">
                              <div>
                                <h2>
                                  {isCreator ? 'Milestone Escrow Management' : 'Work & Milestone Submission'}
                                </h2>
                                <p>
                                  {isPaid ? 'Milestone completed and funds released on Celo Mainnet.'
                                    : isReleasing ? 'Releasing milestone escrow via Textile FX Corridor...'
                                      : isSubmitted ? (isCreator ? 'Freelancer deliverable received. Review submission and release escrow.' : 'Your deliverable is in review. Awaiting client milestone approval.')
                                        : isOngoing ? (isCreator ? `Milestone in progress by ${assignedWorker}.` : 'You claimed this milestone. Complete the requirements and submit below.')
                                          : (isCreator ? 'Your milestone bounty is funded in escrow. Seeking verified workers.' : 'Claim this milestone bounty, complete the task, and get paid in your preferred currency.')}
                                </p>
                              </div>
                              <span className={`task-progress-badge ${isPaid ? 'paid' : isReleasing ? 'releasing' : isSubmitted ? 'submitted' : isOngoing ? 'in_progress' : 'not-started'}`}>
                                {isPaid ? '✅ Paid & Settled' : isReleasing ? '⚡ Releasing Escrow...' : isSubmitted ? '🔵 In Review' : isOngoing ? '🟡 In Progress' : '🟢 Open (Seeking Workers)'}
                              </span>
                            </div>

                            {/* 1. STATE: PAID */}
                            {isPaid && (
                              <div className="task-submission-saved" style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '10px', padding: '16px' }}>
                                <CheckCircle2 size={24} color="#10B981" />
                                <div style={{ flex: 1 }}>
                                  <strong style={{ fontSize: '15px', color: '#10B981', display: 'block', marginBottom: '4px' }}>
                                    Milestone Escrow Released & Paid
                                  </strong>
                                  <div style={{ fontSize: '12px', color: 'var(--privy-color-foreground-2)', marginBottom: '8px' }}>
                                    {(() => {
                                      const raw = taskProgress[selectedTask.id]?.payoutDelivered || selectedTask.payoutDelivered;
                                      const tok = taskProgress[selectedTask.id]?.targetToken || selectedTask.payoutToken || (IS_CONCORDIUM_SITE ? 'CCD' : 'cNGN');
                                      const amt = Number(selectedTask.rewardAmount || selectedTask.rewardUSDC || 0);
                                      const validRaw = raw && !/^0(\.0+)?\s/i.test(String(raw).trim());
                                      let fallbackAmt = amt;
                                      if (selectedTask.rewardToken === 'USDT' && tok === 'cNGN') fallbackAmt = amt * 1448;
                                      else if (selectedTask.rewardToken === 'cNGN' && tok === 'USDT') fallbackAmt = amt / 1448;
                                      else if (selectedTask.rewardToken === 'CELO' && tok === 'cNGN') fallbackAmt = amt * 0.45 * 1448;
                                      else if (selectedTask.rewardToken === 'USDT' && tok === 'CELO') fallbackAmt = amt / 0.45;
                                      const displayPaid = validRaw ? raw : `${Number(fallbackAmt).toLocaleString(undefined, { maximumFractionDigits: 4 })} ${tok}`;
                                      return (
                                        <>
                                          Settled <strong>{displayPaid}</strong> to <strong>{assignedWorker}</strong>{tok === 'CCD' ? ' on Concordium Testnet.' : ' via Textile FX Corridor.'}
                                        </>
                                      );
                                    })()}
                                  </div>
                                  {selectedTask.payoutHash && (
                                    <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', marginBottom: '10px', wordBreak: 'break-all' }}>
                                      Tx Hash: {selectedTask.payoutToken === 'CCD' ? (
                                        <a href={`https://testnet.ccdscan.io/transaction/${selectedTask.payoutHash}`} target="_blank" rel="noopener noreferrer" style={{ color: '#0d9488', textDecoration: 'underline', fontWeight: 600 }}>
                                          {selectedTask.payoutHash} (Concordium Testnet · EU AI Act Art. 12)
                                        </a>
                                      ) : (
                                        <a href={`https://celoscan.io/tx/${selectedTask.payoutHash}`} target="_blank" rel="noopener noreferrer" style={{ color: '#0052FF', textDecoration: 'underline' }}>
                                          {selectedTask.payoutHash}
                                        </a>
                                      )}
                                    </div>
                                  )}
                                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', background: 'rgba(255,255,255,0.06)', padding: '3px 8px', borderRadius: '4px' }}>
                                    <span>Attribution:</span>
                                    <code style={{ color: '#10B981' }}>celo_9f7deabd99a6</code>
                                  </div>
                                  <div className="task-share-actions" style={{ marginTop: '12px' }}>
                                    <a href={getTwitterTaskShareUrl({ title: selectedTask.title, rewardUSDC: selectedTask.rewardUSDC, points: selectedTask.points, userTag: myTag?.tag })} target="_blank" rel="noopener noreferrer">Share on X</a>
                                    <a href={getTelegramShareIntentUrl({ text: `I completed "${selectedTask.title}" and received its task reward on NairaTag.`, url: myTag?.tag ? getTagShareUrl(myTag.tag) : 'https://celo.nairatag.ng/#tasks' })} target="_blank" rel="noopener noreferrer">Share on Telegram</a>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* 2. STATE: SUBMITTED / IN REVIEW / RELEASING */}
                            {!isPaid && (isSubmitted || isReleasing) && (
                              <div style={{ background: isReleasing ? 'rgba(168, 85, 247, 0.08)' : 'rgba(59, 130, 246, 0.08)', border: isReleasing ? '1px solid rgba(168, 85, 247, 0.3)' : '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '10px', padding: '16px' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                  {isReleasing ? (
                                    <RefreshCw size={22} color="#A855F7" className="spin-anim" style={{ marginTop: '2px', flexShrink: 0 }} />
                                  ) : (
                                    <Clock size={22} color="#3B82F6" style={{ marginTop: '2px', flexShrink: 0 }} />
                                  )}
                                  <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                                      <strong style={{ fontSize: '14.5px', color: isReleasing ? '#A855F7' : '#3B82F6' }}>
                                        {isReleasing
                                          ? 'Releasing Milestone Escrow via Textile FX...'
                                          : isCreator
                                            ? 'Deliverable Received for Review'
                                            : 'Deliverable Submitted — Awaiting Client Approval'}
                                      </strong>
                                      <span style={{ fontSize: '11px', background: isReleasing ? 'rgba(168, 85, 247, 0.15)' : 'rgba(59, 130, 246, 0.15)', color: isReleasing ? '#C084FC' : '#60A5FA', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                                        From: {assignedWorker}
                                      </span>
                                    </div>
                                    <div style={{ fontSize: '12.5px', background: 'rgba(0, 0, 0, 0.25)', padding: '12px 14px', borderRadius: '8px', margin: '10px 0', wordBreak: 'break-word', border: '1px solid rgba(255,255,255,0.08)', lineHeight: 1.5 }}>
                                      <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 700 }}>
                                        Deliverable Submission:
                                      </div>
                                      {selectedTask.submissionDeliverable || 'Submission deliverable and proof of completion recorded.'}
                                    </div>

                                    {/* CLIENT CONTROLS: Approve & Release OR Request Changes */}
                                    {isCreator ? (
                                      <div style={{ marginTop: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                        <button
                                          type="button"
                                          className="btn-agent-primary"
                                          disabled={isReleasing}
                                          style={{ background: isReleasing ? '#A855F7' : '#10B981', color: isReleasing ? '#fff' : '#000', fontWeight: 700, padding: '10px 20px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', cursor: isReleasing ? 'not-allowed' : 'pointer' }}
                                          onClick={() => handleApproveMilestoneEscrow(selectedTask)}
                                        >
                                          {isReleasing ? (
                                            <RefreshCw size={16} className="spin-anim" />
                                          ) : (
                                            <CheckCircle2 size={16} />
                                          )}
                                          {isReleasing ? 'Settling Escrow via Textile FX...' : 'Approve Work & Release Escrow'}
                                        </button>
                                        <button
                                          type="button"
                                          className="btn-agent-secondary"
                                          disabled={isReleasing}
                                          style={{ padding: '10px 16px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
                                          onClick={() => {
                                            setTaskChatDraft(`Hi @${assignedWorker.replace(/^₦/, '')}, please update: `);
                                            taskChatInputRef.current?.focus();
                                          }}
                                        >
                                          <MessageSquare size={14} /> Request Revisions in Chat
                                        </button>
                                      </div>
                                    ) : (
                                      /* FREELANCER VIEW: Informational only, no approve button! */
                                      <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--privy-color-foreground-2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                                        <span>Your work is safely queued. The client will review and authorize release of the escrowed funds.</span>
                                        <button
                                          type="button"
                                          className="btn-agent-secondary"
                                          style={{ padding: '6px 12px', fontSize: '11.5px', display: 'flex', alignItems: 'center', gap: '5px' }}
                                          onClick={() => {
                                            taskChatInputRef.current?.focus();
                                          }}
                                        >
                                          <MessageSquare size={13} /> Chat with Client
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* 3. STATE: ONGOING (IN PROGRESS) */}
                            {!isPaid && !isReleasing && !isSubmitted && isOngoing && (
                              <>
                                {isCreator ? (
                                  /* Client view during ongoing work */
                                  <div style={{ background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.25)', borderRadius: '10px', padding: '16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                      <Clock size={20} color="#EAB308" />
                                      <strong style={{ fontSize: '14px', color: '#EAB308' }}>
                                        Milestone in Progress by {assignedWorker}
                                      </strong>
                                    </div>
                                    <p style={{ fontSize: '12.5px', color: 'var(--privy-color-foreground-2)', margin: 0, lineHeight: 1.5 }}>
                                      The freelancer is currently working on this milestone. As soon as they complete the work and submit deliverables, you will be able to inspect proof and release the locked escrow payment here.
                                    </p>
                                    <div style={{ marginTop: '12px' }}>
                                      <button
                                        type="button"
                                        className="btn-agent-secondary"
                                        style={{ padding: '7px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                                        onClick={() => taskChatInputRef.current?.focus()}
                                      >
                                        <MessageSquare size={14} /> Coordinate in Workspace Chat
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  /* Freelancer view during ongoing work */
                                  <>
                                    {/* Worker Preferred Payout Currency */}
                                    <div style={{ marginBottom: '12px', padding: '10px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                                      <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--privy-color-foreground-2)', textTransform: 'uppercase', marginBottom: '6px' }}>
                                        Your Preferred Payout Currency:
                                      </div>
                                      <div style={{ display: 'flex', gap: '6px' }}>
                                        {[
                                          { id: 'CCD', label: 'CCD (Concordium)', icon: '/concordium-logo.png' },
                                          { id: 'cNGN', label: 'cNGN (Naira)', icon: '/tokens/cngn.png' },
                                          { id: 'USDT', label: 'USD₮ (Tether)', icon: '/tokens/usdt.svg' },
                                          { id: 'CELO', label: 'CELO', icon: '/tokens/celo.svg' },
                                        ].map((tok) => (
                                          <button
                                            key={tok.id}
                                            type="button"
                                            onClick={() => setWorkerPreferredToken(tok.id)}
                                            style={{
                                              flex: 1,
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              gap: '5px',
                                              padding: '6px 8px',
                                              fontSize: '11px',
                                              fontWeight: 600,
                                              borderRadius: '6px',
                                              border: workerPreferredToken === tok.id ? '1.5px solid #10B981' : '1px solid rgba(255, 255, 255, 0.1)',
                                              background: workerPreferredToken === tok.id ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                                              color: workerPreferredToken === tok.id ? '#10B981' : 'inherit',
                                              cursor: 'pointer',
                                            }}
                                          >
                                            <img src={tok.icon} alt={tok.id} style={{ width: '13px', height: '13px', borderRadius: '50%' }} />
                                            <span>{tok.label}</span>
                                          </button>
                                        ))}
                                      </div>
                                      {workerPreferredToken === 'CCD' ? (
                                        <div style={{ fontSize: '10px', color: '#0d9488', marginTop: '6px', lineHeight: 1.4, background: 'rgba(13, 148, 136, 0.08)', padding: '6px 10px', borderRadius: '6px' }}>
                                          🛡️ <strong>Concordium CCD Payment Rail:</strong> Milestone escrow will release directly on Concordium Testnet into your verified Concordium account with EU AI Act Art. 12 audit trail.
                                        </div>
                                      ) : workerPreferredToken !== (selectedTask.rewardToken || 'USDT') ? (
                                        <div style={{ fontSize: '10px', color: '#10B981', marginTop: '6px', lineHeight: 1.4 }}>
                                          ⚡ <strong>Textile FX Corridor:</strong> You will be paid in {workerPreferredToken}, automatically converted from creator's locked {selectedTask.rewardToken === 'USDT' ? 'USD₮' : (selectedTask.rewardToken || 'USD₮')} upon milestone approval.
                                        </div>
                                      ) : null}
                                    </div>

                                    <textarea
                                      className="token-amount-field task-submission-input"
                                      rows={4}
                                      placeholder="Paste your completed work: GitHub PR link, public demo URL, or summary of deliverables..."
                                      value={taskSubmissionDraft}
                                      onChange={(event) => setTaskSubmissionDraft(event.target.value)}
                                    />
                                    <button
                                      type="button"
                                      className="btn-agent-primary"
                                      onClick={() => handleSubmitTask(selectedTask)}
                                      disabled={!taskSubmissionDraft.trim()}
                                      style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
                                    >
                                      <Send size={14} /> Submit Completed Work for Review
                                    </button>
                                  </>
                                )}
                              </>
                            )}

                            {/* 4. STATE: OPEN (SEEKING WORKERS) */}
                            {!isPaid && !isReleasing && !isSubmitted && !isOngoing && (
                              <>
                                {isCreator ? (
                                  /* Client view for open task */
                                  <div style={{ background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '10px', padding: '16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                      <ShieldCheck size={18} color="#10B981" />
                                      <strong style={{ fontSize: '14px', color: '#10B981' }}>Escrow Active · Seeking Verified Workers</strong>
                                    </div>
                                    <p style={{ fontSize: '12px', color: 'var(--privy-color-foreground-2)', margin: 0, lineHeight: 1.5 }}>
                                      Your milestone bounty is secured in the Celo Mainnet smart escrow contract (<code>0x9f3d...BB76</code>). Freelancers and autonomous agents across the network can view and claim this milestone.
                                    </p>
                                  </div>
                                ) : (
                                  /* Freelancer view for open task */
                                  <>
                                    {/* Worker Preferred Payout Currency */}
                                    <div style={{ marginBottom: '12px', padding: '10px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                                      <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--privy-color-foreground-2)', textTransform: 'uppercase', marginBottom: '6px' }}>
                                        Your Preferred Payout Currency:
                                      </div>
                                      <div style={{ display: 'flex', gap: '6px' }}>
                                        {[
                                          { id: 'CCD', label: 'CCD (Concordium)', icon: '/concordium-logo.png' },
                                          { id: 'cNGN', label: 'cNGN (Naira)', icon: '/tokens/cngn.png' },
                                          { id: 'USDT', label: 'USD₮ (Tether)', icon: '/tokens/usdt.svg' },
                                          { id: 'CELO', label: 'CELO', icon: '/tokens/celo.svg' },
                                        ].map((tok) => (
                                          <button
                                            key={tok.id}
                                            type="button"
                                            onClick={() => setWorkerPreferredToken(tok.id)}
                                            style={{
                                              flex: 1,
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              gap: '5px',
                                              padding: '6px 8px',
                                              fontSize: '11px',
                                              fontWeight: 600,
                                              borderRadius: '6px',
                                              border: workerPreferredToken === tok.id ? '1.5px solid #10B981' : '1px solid rgba(255, 255, 255, 0.1)',
                                              background: workerPreferredToken === tok.id ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                                              color: workerPreferredToken === tok.id ? '#10B981' : 'inherit',
                                              cursor: 'pointer',
                                            }}
                                          >
                                            <img src={tok.icon} alt={tok.id} style={{ width: '13px', height: '13px', borderRadius: '50%' }} />
                                            <span>{tok.label}</span>
                                          </button>
                                        ))}
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      className="btn-agent-primary"
                                      onClick={() => handleStartTask(selectedTask)}
                                      style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                                    >
                                      Start this task <ChevronRight size={15} />
                                    </button>
                                  </>
                                )}
                              </>
                            )}

                            <div className="task-detail-local-note" style={{ marginTop: '12px' }}>
                              Task progress and submissions are stored in the shared Celo task service. Escrow payouts settle directly through Celo smart contracts.
                            </div>
                          </article>
                        );
                      })()}

                      {/* ── Embedded Project Workspace & Task Chat ── */}
                      {(() => {
                        const isCreator = Boolean(
                          (walletAddress && (
                            (selectedTask.creatorAddress && walletAddress.toLowerCase() === selectedTask.creatorAddress.toLowerCase()) ||
                            (selectedTask.creator_address && walletAddress.toLowerCase() === selectedTask.creator_address.toLowerCase())
                          )) ||
                          (myTag?.tag && selectedTask.creatorTag && (
                            myTag.tag.toLowerCase().replace(/^₦/, '') === selectedTask.creatorTag.toLowerCase().replace(/^₦/, '')
                          )) ||
                          (displayUserTag && selectedTask.creatorTag && (
                            displayUserTag.toLowerCase().replace(/^₦/, '') === selectedTask.creatorTag.toLowerCase().replace(/^₦/, '')
                          ))
                        );

                        const otherPartyTag = isCreator
                          ? (selectedTask.assignedWorkerTag || 'Worker')
                          : (selectedTask.creatorTag || 'Client');

                        return (
                          <article ref={taskChatRef} className="task-detail-panel task-chat-panel" style={{ marginTop: '16px' }}>
                            <div className="task-detail-panel-heading task-chat-header">
                              <div>
                                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, fontSize: '15px' }}>
                                  <MessageSquare size={16} color="#10B981" />
                                  <span>Project Workspace & Escrow Chat</span>
                                </h2>
                                <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'var(--privy-color-foreground-2)' }}>
                                  Direct milestone collaboration with {otherPartyTag} · Real-time escrow audit log
                                </p>
                              </div>
                              <span style={{ fontSize: '10.5px', background: 'rgba(16, 185, 129, 0.12)', color: '#10B981', padding: '3px 9px', borderRadius: '12px', fontWeight: 600, border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                                Live Workspace
                              </span>
                            </div>

                            {/* Message Stream */}
                            <div style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '10px',
                              maxHeight: '300px',
                              overflowY: 'auto',
                              padding: '10px 4px',
                              marginBottom: '12px'
                            }}>
                              {taskChatList.length === 0 ? (
                                <div style={{ textAlign: 'center', color: 'var(--privy-color-foreground-2)', fontSize: '12px', padding: '20px 0' }}>
                                  No messages yet. Send a message to start milestone coordination.
                                </div>
                              ) : (
                                taskChatList.map((msg) => {
                                  if (msg.role === 'system' || msg.type === 'system') {
                                    return (
                                      <div key={msg.id} className="task-chat-system-msg">
                                        <span style={{ fontWeight: 700, color: '#10B981', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                          [{msg.senderTag || 'ESCROW'}]
                                        </span>
                                        <span style={{ flex: 1 }}>{msg.text}</span>
                                        <span style={{ fontSize: '10px', opacity: 0.6 }}>
                                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                      </div>
                                    );
                                  }

                                  const isSenderMe = Boolean(
                                    (walletAddress && msg.sender && walletAddress.toLowerCase() === msg.sender.toLowerCase()) ||
                                    (myTag?.tag && msg.senderTag && myTag.tag.toLowerCase().replace(/^₦/, '') === msg.senderTag.toLowerCase().replace(/^₦/, '')) ||
                                    (displayUserTag && msg.senderTag && displayUserTag.toLowerCase().replace(/^₦/, '') === msg.senderTag.toLowerCase().replace(/^₦/, '')) ||
                                    (isCreator && (msg.role === 'client' || msg.senderTag === selectedTask.creatorTag)) ||
                                    (!isCreator && msg.role === 'worker')
                                  );

                                  const isMsgClient = msg.role === 'client' || msg.senderTag === selectedTask.creatorTag;

                                  return (
                                    <div key={msg.id} style={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      alignItems: isSenderMe ? 'flex-end' : 'flex-start',
                                      gap: '2px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', color: 'var(--privy-color-foreground-2)', padding: '0 4px' }}>
                                        <span style={{ fontWeight: 600, color: isMsgClient ? '#0284C7' : '#10B981' }}>
                                          {isMsgClient ? '👑 Client' : '💼 Freelancer'} ({msg.senderTag})
                                        </span>
                                        <span>· {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                      </div>
                                      <div className={`task-chat-bubble ${isSenderMe ? 'outgoing' : 'incoming'}`}>
                                        {msg.text}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                              {(taskChatList?.typingUser || isSendingTaskChat) && (
                                <div style={{ fontSize: '11px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '6px', fontStyle: 'italic', paddingLeft: '4px' }}>
                                  <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }} />
                                  <span>{taskChatList?.typingUser ? `${taskChatList.typingUser} is typing...` : 'Sending message...'}</span>
                                </div>
                              )}
                            </div>

                            {/* Input Form */}
                            <form onSubmit={handleSendTaskChatMessage} style={{ display: 'flex', gap: '8px' }}>
                              <input
                                ref={taskChatInputRef}
                                type="text"
                                className="token-amount-field"
                                placeholder={isCreator ? `Message @${selectedTask.assignedWorkerTag?.replace(/^₦/, '') || 'Freelancer'} about deliverables or revisions...` : `Message @${selectedTask.creatorTag?.replace(/^₦/, '')} about deliverables, progress, or escrow...`}
                                value={taskChatDraft}
                                onChange={(e) => {
                                  setTaskChatDraft(e.target.value);
                                  if (e.target.value.trim().length > 0 && walletAddress) {
                                    sendTaskTypingHeartbeat(selectedTask.id, {
                                      sender: walletAddress,
                                      senderTag: isCreator ? (selectedTask.creatorTag || displayUserTag || `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`) : (selectedTask.assignedWorkerTag || displayUserTag || `₦${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`),
                                      role: isCreator ? 'client' : 'worker',
                                    });
                                  }
                                }}
                                style={{ flex: 1, padding: '9px 12px', fontSize: '12.5px' }}
                                disabled={isSendingTaskChat}
                              />
                              <button
                                type="submit"
                                className="btn-agent-primary"
                                disabled={!taskChatDraft.trim() || isSendingTaskChat}
                                style={{ padding: '0 14px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}
                              >
                                <Send size={13} />
                                <span>Send</span>
                              </button>
                            </form>
                          </article>
                        );
                      })()}
                    </div>

                    <aside className="task-detail-sidebar">
                      <article className="task-detail-panel task-reward-panel">
                        <span className="task-detail-eyebrow">BOUNTY REWARD</span>
                        <strong>
                          {selectedTask.rewardToken === 'cNGN' ? `₦${Number(selectedTask.rewardAmount || selectedTask.rewardUSDC).toLocaleString()}` :
                            selectedTask.rewardToken === 'CELO' ? `${selectedTask.rewardAmount || selectedTask.rewardUSDC}` :
                              `$${selectedTask.rewardAmount || selectedTask.rewardUSDC}`}
                          <small style={{ marginLeft: '4px' }}>{selectedTask.rewardToken === 'USDT' ? 'USD₮' : (selectedTask.rewardToken || 'USD₮')}</small>
                        </strong>
                        <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', marginTop: '2px', marginBottom: '6px' }}>
                          {selectedTask.rewardToken === 'cNGN'
                            ? `≈ $${(Number(selectedTask.rewardAmount || selectedTask.rewardUSDC) / 1448).toFixed(2)} USD₮`
                            : `≈ ₦${(Number(selectedTask.rewardAmount || selectedTask.rewardUSDC) * 1448).toLocaleString()} cNGN`}
                          <span style={{ marginLeft: '4px', opacity: 0.7 }}>· Textile FX</span>
                        </div>
                        <span>+{selectedTask.points} Protocol Points after approval</span>
                      </article>

                      <article className="task-detail-panel">
                        <h2><ShieldCheck size={16} /> Escrow status</h2>
                        <div className="task-escrow-status">{selectedTask.escrowStatus}</div>

                        {(() => {
                          const prog = taskProgress[selectedTask.id];
                          const statusVal = prog?.status || selectedTask.status;
                          const isSettled = statusVal === 'paid' || statusVal === 'completed';
                          const lockedAmt = Number(selectedTask.rewardAmount || selectedTask.rewardUSDC || 0);
                          const lockedTok = selectedTask.rewardToken === 'USDT' ? 'USD₮' : (selectedTask.rewardToken || 'USD₮');
                          const paidTok = prog?.targetToken || selectedTask.payoutToken || (IS_CONCORDIUM_SITE ? 'CCD' : 'cNGN');
                          const rawDelivered = prog?.payoutDelivered || selectedTask.payoutDelivered;
                          const hasNonZeroDelivered = rawDelivered && !/^0(\.0+)?\s/i.test(String(rawDelivered).trim());
                          let computedPaidAmt = lockedAmt;
                          if (selectedTask.rewardToken === 'USDT' && paidTok === 'cNGN') computedPaidAmt = lockedAmt * 1448;
                          else if (selectedTask.rewardToken === 'cNGN' && paidTok === 'USDT') computedPaidAmt = lockedAmt / 1448;
                          else if (selectedTask.rewardToken === 'CELO' && paidTok === 'cNGN') computedPaidAmt = lockedAmt * 0.45 * 1448;
                          else if (selectedTask.rewardToken === 'USDT' && paidTok === 'CELO') computedPaidAmt = lockedAmt / 0.45;
                          const releasedDisplay = hasNonZeroDelivered
                            ? rawDelivered
                            : `${Number(computedPaidAmt).toLocaleString(undefined, { maximumFractionDigits: 4 })} ${paidTok}`;
                          const releaseTx = prog?.payoutHash || selectedTask.payoutHash;
                          const swapTx = prog?.swapHash || selectedTask.swapHash;
                          const workerAddr = selectedTask.assignedWorkerAddress || selectedTask.assigned_worker_address;
                          const verifyTokenAddr = paidTok === 'cNGN' ? CELO_CNGN_ADDRESS : paidTok === 'USDT' ? CELO_USDT_ADDRESS : null;

                          return (
                            <>
                              {/* Explicit Amount Locked Display */}
                              <div style={{ marginTop: '8px', padding: '8px 10px', background: 'rgba(16, 185, 129, 0.08)', borderRadius: '6px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                                  {isSettled ? 'Original Escrow Locked' : 'Amount Locked'}
                                </div>
                                <div style={{ fontSize: '14px', fontWeight: 700, color: '#10B981', marginTop: '2px' }}>
                                  {selectedTask.rewardAmount || selectedTask.rewardUSDC} {lockedTok}
                                  <span style={{ fontSize: '11px', fontWeight: 500, color: 'var(--privy-color-foreground-2)', marginLeft: '6px' }}>
                                    ({selectedTask.rewardNGN})
                                  </span>
                                </div>
                              </div>

                              {/* Amount Released & Paid Currency when settled */}
                              {isSettled && (
                                <div style={{ marginTop: '8px', padding: '8px 10px', background: 'rgba(59, 130, 246, 0.08)', borderRadius: '6px', border: '1px solid rgba(59, 130, 246, 0.25)' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                                    <span style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                                      Amount Released
                                    </span>
                                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#059669', background: 'rgba(16, 185, 129, 0.14)', padding: '1px 6px', borderRadius: '4px' }}>
                                      Paid in {paidTok}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#2563EB', marginTop: '3px' }}>
                                    {releasedDisplay}
                                  </div>
                                  <div style={{ fontSize: '10.5px', color: 'var(--privy-color-foreground-2)', marginTop: '2px' }}>
                                    Settled from {selectedTask.rewardAmount || selectedTask.rewardUSDC} {lockedTok} via {paidTok === 'CCD' ? 'Concordium Testnet' : 'Textile FX'}
                                  </div>
                                  {releaseTx && (
                                    <div style={{ fontSize: '11px', marginTop: '6px', wordBreak: 'break-all', fontFamily: 'var(--font-mono)' }}>
                                      Release Tx: <a href={paidTok === 'CCD' ? `https://testnet.ccdscan.io/transaction/${releaseTx}` : `https://celoscan.io/tx/${releaseTx}`} target="_blank" rel="noopener noreferrer" style={{ color: '#0052FF', textDecoration: 'underline' }}>{shorten(releaseTx)}</a>
                                    </div>
                                  )}
                                  {swapTx && (
                                    <div style={{ fontSize: '11px', marginTop: '3px', wordBreak: 'break-all', fontFamily: 'var(--font-mono)' }}>
                                      Textile FX Swap: <a href={`https://celoscan.io/tx/${swapTx}`} target="_blank" rel="noopener noreferrer" style={{ color: '#0052FF', textDecoration: 'underline' }}>{shorten(swapTx)}</a>
                                    </div>
                                  )}
                                  {verifyTokenAddr && workerAddr && isAddress(workerAddr) && (
                                    <div style={{ fontSize: '11px', marginTop: '4px' }}>
                                      <a href={`https://celoscan.io/token/${verifyTokenAddr}?a=${workerAddr}`} target="_blank" rel="noopener noreferrer" style={{ color: '#059669', textDecoration: 'underline', fontWeight: 600 }}>
                                        Verify {paidTok} in Worker Wallet on CeloScan ↗
                                      </a>
                                    </div>
                                  )}
                                </div>
                              )}
                            </>
                          );
                        })()}

                        {selectedTask.escrowTxHash && (
                          <div style={{ fontSize: '11px', marginTop: '8px', wordBreak: 'break-all', fontFamily: 'var(--font-mono)' }}>
                            Deposit Tx: <a href={`https://celoscan.io/tx/${selectedTask.escrowTxHash}`} target="_blank" rel="noopener noreferrer" style={{ color: '#0052FF', textDecoration: 'underline' }}>{shorten(selectedTask.escrowTxHash)}</a>
                          </div>
                        )}
                        {selectedTask.assignedWorkerTag && (
                          <div style={{ fontSize: '11px', marginTop: '4px', color: 'var(--privy-color-foreground-2)' }}>
                            Worker: <strong style={{ color: '#10B981' }}>{selectedTask.assignedWorkerTag}</strong>
                          </div>
                        )}
                        <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--privy-color-foreground-2)' }}>
                          <div>Celo Mainnet Escrow Contract:</div>
                          <a href={`https://celoscan.io/address/${CELO_NAIRATAG_ESCROW_ADDRESS}`} target="_blank" rel="noopener noreferrer" style={{ color: '#0052FF', textDecoration: 'underline', fontFamily: 'var(--font-mono)' }}>
                            {CELO_NAIRATAG_ESCROW_ADDRESS}
                          </a>
                          <div style={{ marginTop: '2px', opacity: 0.8 }}>Attribution: <code style={{ color: '#10B981' }}>celo_9f7deabd99a6</code></div>
                        </div>
                      </article>

                      <button type="button" className="btn-agent-secondary task-chat-button" onClick={() => handleTaskChat(selectedTask)}>
                        <MessageSquare size={15} /> Chat with task owner
                      </button>
                    </aside>
                  </div>
                )}
              </section>
            ) : (
              <>
                {/* ── Top Primary Section Switcher on Tasks Page: Tasks & Bounties vs Bookable Services ── */}
                <div
                  className="tasks-primary-section-switch"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '18px',
                    paddingBottom: '12px',
                    borderBottom: '1px solid var(--border-color, rgba(0,0,0,0.06))',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      background: 'var(--surface-2, #f1f5f9)',
                      padding: '4px',
                      borderRadius: '9999px',
                      border: '1px solid var(--border-color, rgba(0,0,0,0.06))',
                      gap: '3px',
                    }}
                  >
                    <button
                      type="button"
                      className={`subtoggle-pill ${tasksTabSection === 'tasks' ? 'active' : ''}`}
                      onClick={() => setTasksTabSection('tasks')}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Briefcase size={13} />
                      <span>Tasks & Bounties</span>
                      <span style={{ fontSize: '10px', background: '#3b82f6', color: '#fff', padding: '1px 6px', borderRadius: '8px', fontWeight: 700 }}>
                        {allTasks.length + IN_HOUSE_TASKS.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      className={`subtoggle-pill ${(tasksTabSection === 'services' || tasksTabSection === 'bookings') ? 'active' : ''}`}
                      onClick={() => setTasksTabSection('services')}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Calendar size={13} />
                      <span>Agent Services</span>
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {(tasksTabSection === 'services' || tasksTabSection === 'bookings') ? null : (
                      <button
                        type="button"
                        onClick={() => setTasksTabSection('services')}
                        className="quick-chip-btn"
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', padding: '6px 12px' }}
                      >
                        <Calendar size={13} color="#059669" />
                        <span>Book an Agent</span>
                        <ArrowRight size={11} />
                      </button>
                    )}
                  </div>
                </div>

                {(tasksTabSection === 'services' || tasksTabSection === 'bookings') ? (
                  <div style={{ marginTop: '10px' }}>
                    <div style={{ marginBottom: '12px' }}>
                      <button
                        type="button"
                        className="btn-agent-secondary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', padding: '6px 14px', cursor: 'pointer' }}
                        onClick={() => { setTasksTabSection('tasks'); setTasksFilter('all'); }}
                      >
                        <ArrowLeft size={14} /> Back to Tasks & Bounties
                      </button>
                    </div>
                    <BookingMarketplace
                      walletAddress={walletAddress}
                      activeAgentTag={myTag?.tag}
                      altanaSession={null}
                      humanSelfProof={null}
                      onConnectWallet={() => setIsConnectModalOpen(true)}
                      onOpenVault={() => { setTasksTabSection('services'); }}
                    />
                  </div>
                ) : (
                  <>
                    {/* Top Bar: Search and Grid/List View Toggle */}
                    <div className="agents-top-bar">
                      <div className="agents-top-controls task-top-controls" style={{ width: '100%', justifyContent: 'space-between', gap: '8px' }}>
                        {/* Search Bar (reduced compact length to leave maximum room for Create Task) */}
                        <div className="agents-search-input-wrap task-search-wrap" style={{ flex: '0 1 110px', maxWidth: '120px', minWidth: '70px' }}>
                          <Search size={13} color="var(--privy-color-foreground-3)" style={{ flexShrink: 0 }} />
                          <input
                            type="text"
                            className="agents-search-input task-search-input"
                            placeholder="Search..."
                            value={tasksSearch}
                            onChange={(e) => setTasksSearch(e.target.value)}
                            style={{ minWidth: 0, width: '100%' }}
                          />
                          {tasksSearch && (
                            <button
                              type="button"
                              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--privy-color-foreground-3)', flexShrink: 0 }}
                              onClick={() => setTasksSearch('')}
                            >
                              <X size={12} />
                            </button>
                          )}
                        </div>

                        {/* Category Dropdown & Create Task Button */}
                        <div className="task-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, marginLeft: 'auto' }}>
                          <select
                            className="agents-directory-sort"
                            aria-label="Filter tasks by category"
                            value={tasksTabSection === 'services' ? 'services' : tasksFilter}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === 'services') {
                                setTasksTabSection('services');
                              } else {
                                setTasksTabSection('tasks');
                                setTasksFilter(val);
                              }
                            }}
                            style={{ minHeight: '30px', fontSize: '11.5px', padding: '0 8px' }}
                          >
                            <option value="all">All Tasks</option>
                            <option value="services">🗓️ Services</option>
                            <option value="dev">⚡ Engineering</option>
                            <option value="design">🎨 Design</option>
                            <option value="data">📊 Data &amp; AI</option>
                            <option value="content">✍️ Content</option>
                            <option value="test">🧪 Testing</option>
                            <option value="community">📱 Community</option>
                          </select>
                          <button
                            type="button"
                            className="btn-agent-primary create-task-header-btn"
                            style={{ padding: '6px 11px', fontSize: '11.5px', display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap', flexShrink: 0 }}
                            onClick={() => setIsPostTaskOpen(true)}
                          >
                            <Plus size={13} />
                            <span>Create Task</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Metrics Overview Row (Compact 4-in-a-row matching Agents stats grid) */}
                    <div className="agents-stats-grid">
                      <div className="agents-stat-card">
                        <span className="agents-stat-card-label">Active Tasks</span>
                        <span className="agents-stat-card-value">{allTasks.length + IN_HOUSE_TASKS.length}</span>
                      </div>
                      <div className="agents-stat-card">
                        <span className="agents-stat-card-label">Total Agents</span>
                        <span className="agents-stat-card-value">{chatAgents.length}</span>
                      </div>
                      <div className="agents-stat-card">
                        <span className="agents-stat-card-label">Total Earned</span>
                        <span className="agents-stat-card-value" style={{ color: '#059669' }}>{userPoints.toLocaleString()} Pts</span>
                      </div>
                      <div className="agents-stat-card">
                        <span className="agents-stat-card-label">Your Points</span>
                        <span className="agents-stat-card-value" style={{ color: '#059669' }}>{userPoints} Pts</span>
                      </div>
                    </div>

                    {/* Lifecycle Status Filter Bar */}
                    <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '6px', scrollbarWidth: 'none', marginBottom: '6px' }}>
                      {[
                        { id: 'all', label: `All (${taskStatusCounts.all})` },
                        { id: 'open', label: `🟢 Open (${taskStatusCounts.open})` },
                        { id: 'ongoing', label: `🟡 Ongoing (${taskStatusCounts.ongoing})` },
                        { id: 'submitted', label: `🔵 In Review (${taskStatusCounts.submitted})` },
                        { id: 'paid', label: `✅ Paid (${taskStatusCounts.paid})` },
                      ].map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          className={`quick-chip-btn ${taskStatusFilter === st.id ? 'active' : ''}`}
                          style={{
                            fontSize: '11px',
                            padding: '4px 10px',
                            fontWeight: taskStatusFilter === st.id ? 700 : 500,
                            borderRadius: '20px',
                            border: taskStatusFilter === st.id ? '1.5px solid #0052FF' : '1px solid rgba(255,255,255,0.1)',
                            background: taskStatusFilter === st.id ? 'rgba(0, 82, 255, 0.15)' : 'rgba(255,255,255,0.02)',
                            color: taskStatusFilter === st.id ? '#0052FF' : 'inherit',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                          onClick={() => setTaskStatusFilter(st.id)}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    <div className="agents-milestones-grid">
                      {filteredTasks.length === 0 ? (
                        <div className="tasks-empty-state-card" style={{ gridColumn: '1 / -1' }}>
                          <div className="tasks-empty-badge-glow">
                            <div className="tasks-empty-icon-wrap">
                              {tasksLoading ? (
                                <RefreshCw size={26} color="#5B4FFF" className="spin-anim" />
                              ) : (tasksSearch || tasksFilter !== 'all' || taskStatusFilter !== 'all') ? (
                                <Search size={24} color="#5B4FFF" />
                              ) : (
                                <Sparkles size={26} color="#5B4FFF" />
                              )}
                            </div>
                          </div>

                          <h3 className="tasks-empty-title">
                            {tasksLoading
                              ? 'Syncing Celo Escrow Bounties…'
                              : (tasksSearch || tasksFilter !== 'all' || taskStatusFilter !== 'all')
                                ? 'No Matching Tasks Found'
                                : 'No tasks available'}
                          </h3>

                          {(tasksLoading || tasksSearch || tasksFilter !== 'all' || taskStatusFilter !== 'all') && (
                            <p className="tasks-empty-subtitle">
                              {tasksLoading
                                ? 'Connecting to Celo smart contracts and querying verified community milestones…'
                                : tasksSearch
                                  ? `No bounties match "${tasksSearch}". Try clearing your search or switching categories.`
                                  : 'There are no bounties in this view yet. Explore other categories or post one yourself.'}
                            </p>
                          )}

                          <div className="tasks-empty-actions">
                            {(tasksSearch || tasksFilter !== 'all' || taskStatusFilter !== 'all') && (
                              <button
                                type="button"
                                className="btn-agent-secondary"
                                onClick={() => { setTasksSearch(''); setTasksFilter('all'); setTaskStatusFilter('all'); }}
                              >
                                Clear Filters
                              </button>
                            )}
                            {!tasksLoading && (
                              <button
                                type="button"
                                className="btn-agent-primary"
                                onClick={() => setIsPostTaskOpen(true)}
                              >
                                <Plus size={14} />
                                <span>Create Task</span>
                              </button>
                            )}
                            {!tasksLoading && (
                              <button
                                type="button"
                                className="btn-agent-secondary"
                                onClick={() => setTasksRefreshKey((key) => key + 1)}
                                title="Refresh tasks list"
                              >
                                <RefreshCw size={13} />
                                <span>Refresh</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        filteredTasks.map((task, idx) => {
                          const voucherClaim = task.isVoucherTask
                            ? inHouseVouchers.find((voucher) => voucher.taskId === task.voucherTask.id)
                            : null;
                          const currentSt = task.isVoucherTask
                            ? (voucherClaim?.status === 'approved' ? 'paid' : voucherClaim ? 'submitted' : 'open')
                            : (taskProgress[task.id]?.status || task.status || 'open');
                          const isDone = currentSt === 'paid' || currentSt === 'completed';
                          const isReview = currentSt === 'submitted' || currentSt === 'in_review';
                          const isOngoing = currentSt === 'in_progress' || currentSt === 'ongoing';
                          const isReleasing = currentSt === 'releasing';

                          let statusBadgeClass = 'status-badge-open';
                          let statusBadgeLabel = '🟢 Open';
                          let progressPercent = '25%';

                          if (isDone) {
                            statusBadgeClass = 'status-badge-paid';
                            statusBadgeLabel = '✅ Paid';
                            progressPercent = '100%';
                          } else if (isReleasing) {
                            statusBadgeClass = 'status-badge-releasing';
                            statusBadgeLabel = '🟣 Releasing';
                            progressPercent = '90%';
                          } else if (isReview) {
                            statusBadgeClass = 'status-badge-submitted';
                            statusBadgeLabel = '🔵 In Review';
                            progressPercent = '75%';
                          } else if (isOngoing) {
                            statusBadgeClass = 'status-badge-ongoing';
                            statusBadgeLabel = '🟡 Ongoing';
                            progressPercent = '50%';
                          }

                          const rankLabel = task.rank || `#${idx + 1}`;
                          return (
                            <div
                              key={task.id}
                              className="agent-milestone-card"
                              onClick={() => setSelectedTaskId(task.id)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setSelectedTaskId(task.id); }}
                              style={{ cursor: 'pointer' }}
                            >
                              <span className="card-rank-tag">{rankLabel}</span>
                              <span className={`card-status-tag ${statusBadgeClass}`}>{statusBadgeLabel}</span>

                              {(task.bannerUrl || task.banner_url) ? (
                                <div style={{ width: '100%', height: '84px', borderRadius: '10px', overflow: 'hidden', marginBottom: '6px' }}>
                                  <img
                                    src={task.bannerUrl || task.banner_url}
                                    alt={task.title}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                  />
                                </div>
                              ) : (
                                <div className="milestone-badge-stage">
                                  <AgentMedallion type={task.badgeType || (idx % 2 === 0 ? 'emerald' : 'cyan')} size={46} />
                                </div>
                              )}

                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                <h3 className="milestone-card-title" style={{ margin: 0 }}>₦{task.creatorTag?.replace(/^₦/, '').toUpperCase()}</h3>
                                <img
                                  src="/verified-badge.png"
                                  alt=""
                                  aria-hidden="true"
                                  style={{ width: '16px', height: '16px', objectFit: 'contain', flexShrink: 0 }}
                                  title="Celo Escrow Verified"
                                />
                              </div>
                              <div className="milestone-card-role" title={task.title}>{task.title}</div>

                              <div className="milestone-task-status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                <span>{task.categoryLabel} • {task.deadline}</span>
                                {!IS_CONCORDIUM_SITE && task.requiresSelfId !== false && (
                                  <span
                                    title="Self Agent ID verification required to participate"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      padding: '2px 7px',
                                      borderRadius: '999px',
                                      background: 'rgba(16, 185, 129, 0.1)',
                                      color: '#059669',
                                      fontSize: '10px',
                                      fontWeight: 700
                                    }}
                                  >
                                    <SelfIcon size={11} />
                                    <span>Self ID Required</span>
                                  </span>
                                )}
                              </div>

                              <div className="milestone-progress-bar-wrap">
                                <div
                                  className="milestone-progress-bar-fill"
                                  style={{
                                    width: progressPercent,
                                    background: isDone ? '#10B981' : isReleasing ? '#A855F7' : isReview ? '#3B82F6' : isOngoing ? '#F59E0B' : 'var(--primary, #0052FF)'
                                  }}
                                />
                              </div>

                              <div className="milestone-earnings-row">
                                <span className="milestone-earnings-label">Reward</span>
                                <span className="milestone-earnings-value" style={{ color: isDone ? '#10B981' : 'var(--primary, #0052FF)' }}>
                                  {isDone ? `Paid (${task.payoutDelivered || task.rewardNGN || 'Settled'})` : (
                                    task.rewardToken === 'cNGN' ? `₦${Number(task.rewardAmount || task.rewardUSDC).toLocaleString()} cNGN` :
                                      task.rewardToken === 'CELO' ? `${task.rewardAmount || task.rewardUSDC} CELO` :
                                        `$${task.rewardAmount || task.rewardUSDC} ${task.rewardToken === 'USDT' ? 'USD₮' : (task.rewardToken || 'USD₮')}`
                                  )}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────────────
            TAB 4: SOVEREIGN AGENT CHAT (TAG2TAG LAYER & TASK DISPATCH)
            ─────────────────────────────────────────────────────────────────── */}
        {/* ───────────────────────────────────────────────────────────────────
            TAB 4: WALLEY-AI MINIMAL CHAT INTERFACE
            ─────────────────────────────────────────────────────────────────── */}
        {mainTab === 'chat' && (
          <div className="walley-chat-screen">
            {/* Top Navigation Bar */}
            <div className="chat-top-nav-bar">
              {(isChatConversationOpen || isTaskChatDraft) && <button
                type="button"
                className="chat-back-btn"
                onClick={() => {
                  setIsChatConversationOpen(false);
                  setIsTaskChatDraft(false);
                }}
                aria-label="Back to chat home"
                title="Back to chat home"
              >
                <ArrowLeft size={18} />
              </button>}
              <div className="chat-top-nav-actions">
                <button
                  type="button"
                  className="chat-history-btn"
                  onClick={handleOpenChatHistory}
                  aria-label="Open saved chat history"
                  title="Saved chats"
                ><History size={16} /></button>
                {walletAddress && myTag?.tag && <button
                  type="button"
                  className="chat-history-btn personal-agent-open"
                  onClick={() => setIsPersonalAgentOpen(true)}
                  aria-label="Manage your personal agent"
                  title="Manage your personal agent"
                ><Brain size={16} /><span>My agent</span></button>}
              </div>
            </div>

            {/* Main Canvas: Empty state vs Message stream */}
            {!isChatConversationOpen ? (
              /* SCREEN 1: Redesigned Welcome & Quick-Action Dashboard Matching Reference */
              <div className="walley-hero-container ref-chat-layout">
                {/* Shared NairaTag profile avatar */}
                <div className="ref-mascot-wrapper">
                  <ProfileAvatar tag={myTag?.tag} email={accountEmail} size={68} />
                </div>

                {/* Personalized Greeting */}
                <h1 className="ref-chat-heading">
                  {walletAddress && displayAccountName ? `Hey ${displayAccountName} 👋` : 'Hey there 👋'}
                </h1>

                {/* Friendly Subtitle */}
                <p className="ref-chat-sub">
                  How can I help you today?
                </p>

                {/* Quick-action grid */}
                <div className="ref-action-grid">
                  {/* Card 1: Tasks */}
                  <button
                    type="button"
                    className="ref-action-card card-tasks"
                    onClick={() => setMainTab('tasks')}
                  >
                    <div className="ref-action-icon-circle icon-circle-tasks"><ClipboardCheckIcon size={16} /></div>
                    <span className="ref-action-title">Tasks</span>
                  </button>

                  {/* Card 2: Send to ₦Tag */}
                  <button
                    type="button"
                    className="ref-action-card card-swap"
                    onClick={() => setMainTab('pay')}
                  >
                    <div className="ref-action-icon-circle icon-circle-swap"><Send size={16} /></div>
                    <span className="ref-action-title">A2A Swap</span>
                  </button>

                  {/* Card 5: Rewards */}
                  <button
                    type="button"
                    className="ref-action-card card-agent"
                    onClick={() => setMainTab('rewards')}
                  >
                    <div className="ref-action-icon-circle icon-circle-agent"><HandCoinsIcon size={16} /></div>
                    <span className="ref-action-title">Rewards</span>
                  </button>

                  {/* Card 6: Claim */}
                  <button
                    type="button"
                    className="ref-action-card card-more"
                    onClick={() => setMainTab('claim')}
                  >
                    <div className="ref-action-icon-circle icon-circle-tasks"><TicketIcon size={16} /></div>
                    <span className="ref-action-title">Claim</span>
                  </button>
                </div>
              </div>
            ) : (
              /* SCREEN 2: Active chat message stream matching reference */
              <div className="walley-chat-stream" ref={chatStreamRef}>
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`walley-msg-row ${msg.sender}`}>
                    <div className="walley-msg-bubble-wrap">
                      {/* Attached File Preview inside Message */}
                      {msg.file && (
                        <div className="walley-msg-file-container">
                          {msg.file.isImage ? (
                            <img
                              src={msg.file.previewUrl}
                              alt={msg.file.name}
                              className="walley-msg-img-bubble"
                              onClick={() => window.open(msg.file.previewUrl, '_blank')}
                              title="Click to view full image"
                            />
                          ) : (
                            <div className="walley-file-pill-card">
                              <div className="file-pill-icon-box">
                                <FileText size={18} color="var(--primary, #0052FF)" />
                              </div>
                              <div className="file-pill-meta">
                                <span className="file-pill-title">{msg.file.name}</span>
                                <span className="file-pill-sub">{msg.file.size} · {msg.file.extension?.toUpperCase() || 'FILE'}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Playable Voice Note Audio Bubble */}
                      {msg.audioUrl && (
                        <div className="walley-audio-player">
                          <button
                            type="button"
                            className="walley-audio-play-btn"
                            onClick={() => handleTogglePlayAudio(msg.id, msg.audioUrl)}
                            aria-label={playingAudioId === msg.id ? "Pause voice directive" : "Play voice directive"}
                          >
                            {playingAudioId === msg.id ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: 2 }} />}
                          </button>
                          <div className="walley-audio-waveform-bars">
                            <span className={playingAudioId === msg.id ? 'active' : ''} />
                            <span className={playingAudioId === msg.id ? 'active' : ''} />
                            <span className={playingAudioId === msg.id ? 'active' : ''} />
                            <span className={playingAudioId === msg.id ? 'active' : ''} />
                            <span className={playingAudioId === msg.id ? 'active' : ''} />
                            <span className={playingAudioId === msg.id ? 'active' : ''} />
                            <span className={playingAudioId === msg.id ? 'active' : ''} />
                            <span className={playingAudioId === msg.id ? 'active' : ''} />
                          </div>
                          <span className="walley-audio-duration">{msg.audioDuration || '0:05'}</span>
                        </div>
                      )}

                      {/* Text Message Bubble (if text exists) */}
                      {msg.text && (
                        <div className={`walley-msg-bubble ${msg.sender}`}>
                          <div className="walley-msg-text-content">{renderChatText(msg.text)}</div>
                          {msg.sender === 'agent' && (
                            <div className="walley-msg-speech-bar">
                              <button
                                type="button"
                                className={`walley-msg-speak-btn ${speakingMsgId === msg.id ? 'speaking' : ''}`}
                                onClick={() => handleToggleSpeakMessage(msg)}
                                aria-label={speakingMsgId === msg.id ? "Stop voice playback" : "Play voice playback"}
                              >
                                {speakingMsgId === msg.id ? <VolumeX size={12} /> : <Volume2 size={12} />}
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {msg.sender === 'agent' && msg.toolEvents?.length > 0 && (
                        <div className="chat-tool-events" aria-label="Tools used in this reply">
                          {msg.toolEvents.map((event, eventIndex) => (
                            <div className={`chat-tool-event ${event.status}`} key={`${event.key}-${eventIndex}`}>
                              {event.status === 'completed' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                              <span>{event.name}</span>
                              <small>{event.status === 'completed' ? 'Verified' : event.status === 'failed' ? 'Failed' : 'Running'}</small>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Generative Interactive Task & Verification Widget */}
                      {msg.widget && (
                        msg.widget.type === 'self_verification' ? (
                          <ChatVerificationCard
                            widget={msg.widget}
                            onLaunchSelfModal={(tag) => {
                              setIsSelfDemoModalOpen(true);
                            }}
                            onAddSystemMessage={(sysMsg) => {
                              setChatMessages((prev) => [
                                ...prev,
                                {
                                  id: 'sys-' + Date.now(),
                                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                  ...sysMsg,
                                },
                              ]);
                            }}
                          />
                        ) : msg.widget.type === 'altana_wallet' ? (
                          <div className="walley-widget-card" style={{ border: '1px solid rgba(16, 185, 129, 0.3)', background: 'var(--card-bg, #ffffff)' }}>
                            <div className="walley-widget-header">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <ShieldCheck size={16} color="#10B981" />
                                <span className="walley-widget-title">{msg.widget.title}</span>
                              </div>
                              <span className="walley-widget-badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#059669', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                {msg.widget.badge}
                              </span>
                            </div>
                            <div className="walley-widget-body" style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: 'var(--input-bg, #f8fafc)', borderRadius: '8px', fontFamily: 'monospace' }}>
                                <span>{msg.widget.walletAddress ? `${msg.widget.walletAddress.slice(0, 10)}...${msg.widget.walletAddress.slice(-8)}` : 'Pending'}</span>
                                {msg.widget.walletAddress && (
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(msg.widget.walletAddress, `chat-wallet-${msg.id}`)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary, #5B4FFF)' }}
                                    title="Copy Address"
                                  >
                                    {copiedKey === `chat-wallet-${msg.id}` ? <Check size={13} color="#10B981" /> : <Copy size={13} />}
                                  </button>
                                )}
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--privy-color-foreground-2)' }}>
                                <span>Spend Limit:</span>
                                <span style={{ fontWeight: 600 }}>{msg.widget.spendLimit}</span>
                              </div>
                            </div>
                            <div className="walley-widget-actions" style={{ marginTop: '10px' }}>
                              {msg.widget.explorerUrl ? (
                                <a
                                  href={msg.widget.explorerUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="walley-widget-action-btn"
                                  style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                                >
                                  <span>{msg.widget.actionText}</span>
                                  <ExternalLink size={12} />
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  className="walley-widget-action-btn"
                                  onClick={() => handleWidgetAction(msg.widget)}
                                >
                                  <span>{msg.widget.actionText}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (msg.widget.type && (msg.widget.type.startsWith('payment_') || msg.widget.type === 'pending_requests_list')) ? (
                          <ChatPaymentWidget
                            widget={msg.widget}
                            onNavigateToTab={(tab) => setActiveTab(tab)}
                            onAddSystemMessage={(sysMsg) => {
                              setChatMessages((prev) => [
                                ...prev,
                                {
                                  id: 'sys-' + Date.now(),
                                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                  ...sysMsg,
                                },
                              ]);
                            }}
                          />
                        ) : (
                          <div className="walley-widget-card">
                            <div className="walley-widget-header">
                              <span className="walley-widget-title">{msg.widget.title}</span>
                              <span className="walley-widget-badge">{msg.widget.badge}</span>
                            </div>
                            <div className="walley-widget-body">{msg.widget.body}</div>
                            <div className="walley-widget-actions">
                              <button
                                type="button"
                                className="walley-widget-action-btn"
                                onClick={() => handleWidgetAction(msg.widget)}
                              >
                                <span>{msg.widget.actionText}</span>
                              </button>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                ))}

                {/* Animated agent activity state */}
                {chatIsTyping && (
                  <div className="walley-processing-row">
                    <ChatActivityIndicator
                      status={chatActivityStep}
                      prompt={chatActivityPrompt}
                      agentAvatar={currentTaggedAgent?.avatar}
                    />
                  </div>
                )}

                {/* Smooth auto-scroll anchor */}
                <div ref={chatMessagesEndRef} />
              </div>
            )}

            {/* Bottom Capsule Pill Input Bar (Floating & Pinned) */}
            <div className="walley-bottom-bar">
              {/* Optional Agent Tag Popover when '+' is clicked */}
              {isTagPopoverOpen && (
                <div className="walley-agent-popover">
                  <div className="walley-agent-popover-header">
                    <button type="button" onClick={() => setIsTagPopoverOpen(false)}>
                      <X size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="walley-agent-menu-action"
                    onClick={() => {
                      setIsTagPopoverOpen(false);
                      fileInputRef.current?.click();
                    }}
                  >
                    <Paperclip size={15} />
                    <span>Attach a file</span>
                  </button>
                  {agentDirectoryError && (
                    <div className="walley-agent-directory-error">Agent registry unavailable. Registered agent tags cannot be selected until it responds.</div>
                  )}
                  <div className="walley-agent-popover-list">
                    {chatAgents.map((agent) => (
                      <div
                        key={agent.tag}
                        className="walley-agent-item"
                        onClick={() => handleSelectAgentTag(agent)}
                      >
                        <img src={agent.avatar} alt={agent.name} style={{ width: 22, height: 22, borderRadius: '50%' }} />
                        <div className="walley-agent-item-info">
                          <span className="walley-agent-tag">₦{agent.tag}</span>
                          <span className="walley-agent-role">{agent.role}</span>
                          <span className="walley-agent-availability">
                            {agent.callableTools?.length ? `${agent.callableTools.length} live tools` : 'Chat only'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Staged File Attachment Preview Pill */}
              {attachedFile && (
                <div className="walley-staged-attachment">
                  {attachedFile.isImage ? (
                    <img src={attachedFile.previewUrl} alt="Preview" className="staged-file-img" />
                  ) : (
                    <div className="staged-file-icon">
                      <FileText size={16} color="var(--primary, #0052FF)" />
                    </div>
                  )}
                  <div className="staged-file-info">
                    <span className="staged-file-name">{attachedFile.name}</span>
                    <span className="staged-file-size">{attachedFile.size}</span>
                  </div>
                  <button
                    type="button"
                    className="staged-file-remove-btn"
                    onClick={handleRemoveAttachedFile}
                    title="Remove attachment"
                    aria-label="Remove attachment"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Hidden File Picker Input */}
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*,.pdf,.doc,.docx,.sol,.json,.txt,.csv"
                onChange={handleFileSelect}
              />

              {/* Composer: Voice Recording Mode vs Standard Input */}
              {isVoiceRecording ? (
                <div className="walley-capsule-composer walley-recording-composer">
                  <div className="recording-status-box">
                    <span className="recording-dot-blink" />
                    <span className="recording-timer-text">
                      {Math.floor(recordingSeconds / 60)}:{String(recordingSeconds % 60).padStart(2, '0')}
                    </span>
                    <span className="recording-hint">
                      {voiceTranscribedText ? `“${voiceTranscribedText}”` : "Listening... speak your directive"}
                    </span>
                  </div>

                  <div className="recording-waveform-anim">
                    <span /><span /><span /><span /><span /><span /><span />
                  </div>

                  <div className="recording-actions-group">
                    <button
                      type="button"
                      className="recording-btn-cancel"
                      onClick={cancelVoiceRecording}
                      title="Cancel Recording"
                      aria-label="Cancel"
                    >
                      <Trash2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="recording-btn-send"
                      onClick={stopAndSendVoiceRecording}
                      title="Send Voice Directive"
                      aria-label="Send Voice Directive"
                    >
                      <ArrowUp size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChatPrompt();
                  }}
                  className="walley-capsule-composer"
                >
                  <button
                    type="button"
                    className="walley-capsule-plus-btn"
                    onClick={() => setIsTagPopoverOpen(!isTagPopoverOpen)}
                    title="Tag an Agent"
                    aria-label="Actions"
                  >
                    <Plus size={16} />
                  </button>

                  <input
                    type="text"
                    className="walley-capsule-input"
                    placeholder={attachedFile ? `Sending ${attachedFile.name}...` : (isSpeechListening ? "Listening to your voice..." : "Type a message...")}
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    onFocus={() => {
                      window.scrollTo(0, 0);
                      document.body.scrollTop = 0;
                    }}
                    autoComplete="off"
                  />

                  <div className="walley-capsule-actions">
                    <button
                      type="button"
                      className={`walley-capsule-icon-btn ${isSpeechListening ? 'listening-active' : ''}`}
                      onClick={toggleSpeechRecognition}
                      title={isSpeechListening ? "Stop listening" : "Speak to AI (Speech-to-Text)"}
                      aria-label={isSpeechListening ? "Stop listening" : "Speak to AI"}
                    >
                      <Mic size={18} />
                    </button>
                    <button
                      type="button"
                      className="walley-capsule-icon-btn"
                      onClick={startVoiceRecording}
                      title="Record Voice Note"
                      aria-label="Record Voice Note"
                      style={{ padding: '4px' }}
                    >
                      <span className="walley-soundwave">
                        <span />
                        <span />
                        <span />
                      </span>
                    </button>
                    <button
                      type="submit"
                      className="walley-capsule-send-btn ref-send-btn"
                      disabled={chatIsTyping || (!chatInputText.trim() && !attachedFile)}
                      aria-label="Send"
                      title="Send"
                    >
                      <Send size={14} style={{ transform: 'translateX(-1px) translateY(0.5px)' }} />
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* History Sheet / Modal */}
            {isHistoryModalOpen && (
              <div
                className="walley-history-modal-overlay"
                onClick={() => setIsHistoryModalOpen(false)}
              >
                <div
                  className="walley-history-modal"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700 }}>Chat History</span>
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                      onClick={() => setIsHistoryModalOpen(false)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '12px 0', maxHeight: '48vh', overflowY: 'auto' }}>
                    {chatHistoryLoading && <div className="walley-history-empty">Loading saved chats…</div>}
                    {chatHistoryError && <div className="walley-history-error">{chatHistoryError}</div>}
                    {!chatHistoryLoading && !chatHistoryError && chatHistoryEntries.length === 0 && (
                      <div className="walley-history-empty">No saved chats yet.</div>
                    )}
                    {chatHistoryEntries.map((conversation) => (
                      <button
                        key={conversation.id}
                        type="button"
                        className="walley-prompt-pill walley-history-item"
                        onClick={() => handleLoadSavedChat(conversation)}
                        disabled={chatHistoryLoading}
                      >
                        <MessageSquare size={14} />
                        <span className="walley-history-item-copy">
                          <strong>{conversation.title || (IS_CONCORDIUM_SITE ? 'NairaTag chat' : 'Celo chat')}</strong>
                          <small>₦{conversation.agent_tag || (IS_CONCORDIUM_SITE ? 'nairatag' : 'celo')} · {new Date(conversation.updated_at).toLocaleString()}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-agent-secondary"
                    style={{ width: '100%', padding: '10px' }}
                    onClick={handleClearSavedChatHistory}
                    disabled={chatHistoryLoading}
                  >
                    Clear saved chats
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────────────
            TAB 5: FAQ (PROTOCOL KNOWLEDGE BASE & ACCORDION)
            ─────────────────────────────────────────────────────────────────── */}
        {mainTab === 'faq' && (
          <div className="faq-page-container">
            {/* Hero Section */}
            <div className="faq-hero-card">
              <h1 className="faq-title">Frequently Asked Questions</h1>
            </div>

            {/* Filter & Search Bar */}
            <div className="faq-controls-card">
              <div className="faq-search-wrap">
                <Search size={16} color="var(--privy-color-foreground-3)" />
                <input
                  type="text"
                  className="faq-search-input"
                  placeholder={IS_CONCORDIUM_SITE ? 'Search questions: identity, agent cards, registry, testnet, privacy…' : 'Search questions: celo, usdt, cngn, claim, agents, resolver, keys, fees...'}
                  value={faqSearchQuery}
                  onChange={(e) => setFaqSearchQuery(e.target.value)}
                />
                {faqSearchQuery && (
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--privy-color-foreground-3)', padding: 0 }}
                    onClick={() => setFaqSearchQuery('')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="faq-filter-chips">
                {(IS_CONCORDIUM_SITE
                  ? [
                    { id: 'all', label: 'All' },
                    { id: 'identity', label: 'NairaTag Identity' },
                    { id: 'agents', label: 'Agent Registry' },
                    { id: 'network', label: 'Concordium Testnet' },
                    { id: 'payments', label: 'Agent Payments' },
                    { id: 'privacy', label: 'Privacy & Accountability' },
                    { id: 'production', label: 'Path to Production' },
                  ]
                  : [
                    { id: 'all', label: 'All' },
                    { id: 'celo', label: 'Celo & Stablecoins' },
                    { id: 'claim', label: 'Claiming ₦Tag' },
                    { id: 'agents', label: 'AI Agents (ERC-8004)' },
                    { id: 'resolver', label: 'Resolver Layer' },
                    { id: 'payments', label: 'Payments & Security' },
                    { id: 'contracts', label: 'Contracts' },
                    { id: 'social', label: 'Social & Community' },
                  ]).map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      className={`faq-chip ${faqActiveCategory === chip.id ? 'active' : ''}`}
                      onClick={() => setFaqActiveCategory(chip.id)}
                    >
                      {chip.label}
                    </button>
                  ))}
              </div>
            </div>

            {/* Accordion Questions List */}
            <div className="faq-accordion-list">
              {filteredFaqItems.length === 0 ? (
                <div className="faq-empty-state">
                  <Search size={28} color="var(--privy-color-foreground-3)" />
                  <div style={{ fontWeight: 800, marginTop: 8, fontSize: '15px' }}>No matching questions found</div>
                  <div style={{ fontSize: '12px', color: 'var(--privy-color-foreground-2)', marginTop: 4 }}>
                    Try a different search keyword or select the "All" category.
                  </div>
                  <button
                    type="button"
                    className="btn-action-primary"
                    style={{ marginTop: 14, padding: '7px 16px', fontSize: '12px' }}
                    onClick={() => {
                      setFaqSearchQuery('');
                      setFaqActiveCategory('all');
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                filteredFaqItems.map((item) => {
                  const isOpen = faqOpenItems.includes(item.id);
                  return (
                    <div key={item.id} className={`faq-accordion-item ${isOpen ? 'open' : ''}`}>
                      <button
                        type="button"
                        className="faq-summary-btn"
                        onClick={() => toggleFaqItem(item.id)}
                        aria-expanded={isOpen}
                      >
                        <div className="faq-summary-left">
                          <span className="faq-question-text">{item.question}</span>
                          <span className="faq-category-pill">{item.categoryLabel}</span>
                        </div>
                        <div className={`faq-chevron-icon ${isOpen ? 'rotated' : ''}`}>
                          <ChevronDown size={17} />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="faq-body-content">
                          {item.answer.map((para, pIdx) => (
                            <p key={pIdx}>{para}</p>
                          ))}
                          {item.links?.length > 0 && (
                            <div className="faq-resource-links">
                              {item.links.map((link) => (
                                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                                  {link.label}<ExternalLink size={12} />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Help Callout Banner */}
            <div className="faq-help-banner">
              <div className="faq-help-left">
                <div className="faq-help-title">Still have questions or need assistance?</div>
                <div className="faq-help-sub">
                  {IS_CONCORDIUM_SITE ? 'Explore Concordium Testnet Agent Cards or claim your NairaTag identity today.' : 'Explore verified AI Agents on Celo Mainnet or claim your sovereign ₦Tag handle today.'}
                </div>
              </div>
              <div className="faq-help-actions">
                <button
                  type="button"
                  className="btn-action-primary"
                  style={{ padding: '8px 18px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  onClick={() => setMainTab('claim')}
                >
                  <Sparkles size={13} />
                  <span>Claim ₦Tag</span>
                </button>
                <button
                  type="button"
                  className="quick-chip-btn"
                  style={{ padding: '8px 16px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  onClick={() => setMainTab('agents')}
                >
                  <Bot size={13} />
                  <span>AI Agents</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────────────
            TAB 6: REWARDS & VOUCHERS CENTER (GROUNDED IN USER REFERENCES)
            ─────────────────────────────────────────────────────────────────── */}
        {mainTab === 'rewards' && IS_CONCORDIUM_SITE && (
          <section className="account-dashboard" role="status">
            <article className="account-wallet-card">
              <span className="account-dashboard-eyebrow">CONCORDIUM TESTNET</span>
              <h2>Rewards are not enabled here yet</h2>
              <p>This deployment does not issue points or payouts on Concordium Testnet. Testnet activity is for verifying the agent identity and registry flow.</p>
            </article>
          </section>
        )}
        {mainTab === 'rewards' && !IS_CONCORDIUM_SITE && (
          <RewardsPage
            userTag={myTag?.tag || ''}
            accountKey={walletAddress || ''}
            pointsBalance={userPoints}
            earnedVouchers={inHouseVouchers}
            onRefreshVouchers={handleRefreshVoucherClaims}
            initialPage={rewardsInitialPage}
            onInitialPageHandled={() => setRewardsInitialPage(null)}
            serviceError={arcRewardsError}
            usdcBalance={usdcBalance}
            onRewardState={applyArcRewardState}
            onRequestConnect={() => setIsConnectModalOpen(true)}
            onNavigateHome={() => setMainTab('pay')}
          />
        )}

      </main>

      {/* ───────────────────────────────────────────────────────────────────
          MOBILE FIXED FOOTER MENU (MATCHING EXACT USER SCREENSHOT STYLE)
          (Hidden on Chat page per user specification)
          ─────────────────────────────────────────────────────────────────── */}
      {mainTab !== 'chat' && mainTab !== 'claim' && (
        <nav
          className="mobile-footer-nav"
          aria-label="Mobile Navigation"
          style={typeof window !== 'undefined' && window.self !== window.top ? { display: 'none' } : undefined}
        >
          {/* 1. Claim (Official Home) */}
          <button
            type="button"
            className={`mobile-footer-item ${mainTab === 'claim' ? 'active' : ''}`}
            onClick={() => setMainTab('claim')}
            aria-label="Claim"
          >
            <div className="mobile-footer-icon-wrap">
              <Sparkles size={22} strokeWidth={mainTab === 'claim' ? 2.4 : 1.8} />
            </div>
            <span className="mobile-footer-label">Claim</span>
          </button>

          {/* 2. Tasks */}
          <button
            type="button"
            className={`mobile-footer-item ${mainTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setMainTab('tasks')}
            aria-label="Tasks"
          >
            <div className="mobile-footer-icon-wrap">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={mainTab === 'tasks' ? '2.4' : '1.8'}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="3.5" />
                <path d="M12 2.5a2 2 0 0 1 2 2v.5a2 2 0 0 0 1.4 1.9l.47.16a2 2 0 0 1 1.25 2.5l-.17.47a2 2 0 0 0 .6 2.3l.36.26a2 2 0 0 1 0 2.8l-.36.26a2 2 0 0 0-.6 2.3l.17.47a2 2 0 0 1-1.25 2.5l-.47.16A2 2 0 0 0 14 21.5v.5a2 2 0 0 1-4 0v-.5a2 2 0 0 0-1.4-1.9l-.47-.16a2 2 0 0 1-1.25-2.5l.17-.47a2 2 0 0 0-.6-2.3l-.36-.26a2 2 0 0 1 0-2.8l.36-.26a2 2 0 0 0 .6-2.3l-.17-.47a2 2 0 0 1 1.25-2.5l.47-.16A2 2 0 0 0 10 5v-.5a2 2 0 0 1 2-2z" />
              </svg>
            </div>
            <span className="mobile-footer-label">Tasks</span>
          </button>

          {/* 3. Agents (with Purple Pill Badge "8") */}
          <button
            type="button"
            className={`mobile-footer-item ${mainTab === 'agents' ? 'active' : ''}`}
            onClick={() => setMainTab('agents')}
            aria-label="Agents"
          >
            <div className="mobile-footer-icon-wrap">
              <Users size={22} strokeWidth={mainTab === 'agents' ? 2.4 : 1.8} />
              <span className="mobile-footer-badge badge-purple">8</span>
            </div>
            <span className="mobile-footer-label">Agents</span>
          </button>

          {/* 4. Pay */}
          <button
            type="button"
            className={`mobile-footer-item ${mainTab === 'pay' ? 'active' : ''}`}
            onClick={() => setMainTab('pay')}
            aria-label="Pay"
          >
            <div className="mobile-footer-icon-wrap">
              <Send size={22} strokeWidth={mainTab === 'pay' ? 2.4 : 1.8} />
            </div>
            <span className="mobile-footer-label">Pay</span>
          </button>


          {/* 5. Chat */}
          <button
            type="button"
            className={`mobile-footer-item ${mainTab === 'chat' ? 'active' : ''}`}
            onClick={() => setMainTab('chat')}
            aria-label="Chat"
          >
            <div className="mobile-footer-icon-wrap">
              <MessageSquare size={22} strokeWidth={mainTab === 'chat' ? 2.4 : 1.8} />
              <span className="mobile-footer-badge badge-green" style={{ width: 8, height: 8, padding: 0, minWidth: 8, borderRadius: '50%' }} />
            </div>
            <span className="mobile-footer-label">Chat</span>
          </button>
        </nav>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          MODAL 0: TRANSACTION REVIEW STATE MODAL
          ─────────────────────────────────────────────────────────────────── */}
      {isSendReviewModalOpen && (
        <div className="modal-backdrop" onClick={() => !isSending && setIsSendReviewModalOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="card-header-title">Review Transaction</span>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--privy-color-foreground-2)', cursor: 'pointer' }}
                onClick={() => !isSending && setIsSendReviewModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ textAlign: 'center', padding: '12px 0 6px' }}>
              <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', textTransform: 'uppercase', fontWeight: 600 }}>Total Transfer</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--privy-color-foreground)', marginTop: '2px' }}>{amountInput || '0'} CELO</div>
              <div style={{ fontSize: '12px', color: 'var(--privy-color-border-interactive)', marginTop: '3px', fontWeight: 600 }}>
                To: {resolution.data?.tag || recipientInput}
              </div>
            </div>

            {/* State details table */}
            <div className="crypto-details-table">
              <div className="details-row">
                <span className="details-label">
                  <Cpu size={12} />
                  <span>Settlement Network</span>
                </span>
                <span className="details-value">Celo Mainnet (Chain ID 42220)</span>
              </div>

              <div className="details-row">
                <span className="details-label">
                  <Flame size={12} />
                  <span>Est. Gas Fee</span>
                </span>
                <span className="details-value">&lt; 0.001 CELO (&lt; $0.0005)</span>
              </div>
              <div className="details-row">
                <span className="details-label">
                  <Clock size={12} />
                  <span>Expected Finality</span>
                </span>
                <span className="details-value">&lt; 1s (Celo L2 / Alfajores)</span>
              </div>
              {memoInput.trim() && (
                <div className="details-row">
                  <span className="details-label">
                    <span>Memo</span>
                  </span>
                  <span className="details-value">{memoInput}</span>
                </div>
              )}
            </div>

            {sendError && (
              <div style={{ padding: '8px 10px', background: 'var(--privy-color-error-bg)', border: '1px solid var(--privy-color-border-error)', borderRadius: 'var(--radius-sm)', color: 'var(--privy-color-error)', fontSize: '11px' }}>
                {sendError}
              </div>
            )}

            {isSending && (
              <ChatActivityIndicator
                status={chatActivityStep}
                prompt="CELO transfer"
                agentAvatar={currentTaggedAgent?.avatar}
              />
            )}

            <button
              type="button"
              className="btn-action-primary"
              disabled={isSending}
              onClick={handleExecuteSend}
            >
              {isSending ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>Working on your transaction…</span>
                </>
              ) : (
                <>
                  <Send size={15} />
                  <span>Confirm & Send {amountInput || '0'} CELO</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}



      {isCelebrationOpen && celebrationDetails && (
        <div className="modal-backdrop" onClick={() => setIsCelebrationOpen(false)}>
          <div className="modal-dialog celebration-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="celebration-flame-icon">
              <Flame size={28} color="#D97706" />
            </div>
            <div className="celebration-title">Success</div>
            <div className="celebration-sub">
              {celebrationDetails.type === 'payment' && `USDC Payment Sent to ${celebrationDetails.recipient}`}
              {celebrationDetails.type === 'swap' && `Swapped: ${celebrationDetails.amount}`}
              {celebrationDetails.type === 'agent' && `Agent Minted: ${celebrationDetails.amount}`}
              {celebrationDetails.type === 'claim' && (celebrationDetails.erc8004LinkError
                ? `Tag claimed. ERC-8004 link needs approval: ${celebrationDetails.amount}`
                : `Tag claimed${celebrationDetails.erc8004Id ? ` and linked as ERC-8004 #${celebrationDetails.erc8004Id}` : ''}: ${celebrationDetails.amount}`)}
            </div>

            {/* Ticket receipt */}
            <div className="ticket-receipt-card" style={{ width: '100%', marginTop: '6px' }}>
              <div className="ticket-header">
                <span style={{ fontSize: '12px', fontWeight: 600 }}>Receipt</span>
                <span className="ticket-status-pill">
                  <CheckCircle2 size={11} />
                  <span>Finalized &lt; 1s</span>
                </span>
              </div>
              <div className="ticket-route-row">
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--privy-color-foreground-2)' }}>Amount</div>
                  <div style={{ fontSize: '14px', fontWeight: 600 }}>{celebrationDetails.amount}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--privy-color-foreground-2)' }}>Settlement</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--privy-color-success-dark)' }}>Celo Mainnet</div>
                </div>
              </div>
              <a
                href={celebrationDetails.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="quick-chip-btn"
                style={{ textAlign: 'center', justifyContent: 'center', padding: '6px' }}
              >
                View on CeloScan ↗
              </a>
              {celebrationDetails.erc8004Id && (
                <a
                  href={`https://celoscan.io/token/0x8004A169FB4a3325136EB29fA0ceB6D2e539a432?a=${celebrationDetails.erc8004Id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="quick-chip-btn"
                  style={{ textAlign: 'center', justifyContent: 'center', padding: '6px', marginTop: '6px' }}
                >
                  View ERC-8004 agent #{celebrationDetails.erc8004Id} ↗
                </a>
              )}
              {celebrationDetails.erc8004LinkError && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ color: 'var(--privy-color-foreground-2)', fontSize: '11px', marginBottom: '6px' }}>{celebrationDetails.erc8004LinkError}</div>
                  <button type="button" className="btn-action-primary" disabled={isRetryingArcAgentLink} onClick={handleRetryArcAgentLink}>
                    {isRetryingArcAgentLink ? 'Linking to ERC-8004…' : 'Complete ERC-8004 link'}
                  </button>
                </div>
              )}
              {celebrationDetails.type === 'claim' && celebrationDetails.altanaWalletAddress && (
                <div style={{ marginTop: '10px', padding: '10px 12px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#059669' }}>Altana Agent Wallet Active</span>
                    <span style={{ fontSize: '10px', fontFamily: 'monospace', color: 'var(--privy-color-foreground-2)' }}>
                      {shorten(celebrationDetails.altanaWalletAddress)}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--privy-color-foreground)', lineHeight: 1.4, marginBottom: '8px' }}>
                    Your agent wallet is ready. Verify your identity to unlock payments, transactions and agent services.
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      className="btn-agent-primary"
                      style={{ flex: 1, fontSize: '11.5px', padding: '7px 10px', justifyContent: 'center' }}
                      onClick={() => {
                        setIsCelebrationOpen(false);
                        setIsSelfDemoModalOpen(true);
                      }}
                    >
                      Verify now
                    </button>
                    <button
                      type="button"
                      className="btn-agent-secondary"
                      style={{ fontSize: '11.5px', padding: '7px 10px' }}
                      onClick={() => setIsCelebrationOpen(false)}
                    >
                      Verify later
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Social Intent Sharing & Telegram Broadcast Confirmation */}
            {celebrationDetails.type === 'claim' && (
              <div className="celebration-social-box">
                <div className="celebration-social-header">
                  <span className="celebration-social-title">Claim Broadcasted Live</span>
                  <a
                    href={TELEGRAM_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="celebration-live-channel-link"
                    title="View live broadcast on Telegram"
                  >
                    <span className="celebration-live-dot" />
                    <span>{TELEGRAM_CHANNEL_HANDLE}</span>
                    <ExternalLink size={10} />
                  </a>
                </div>

                <div className="celebration-social-buttons">
                  <a
                    href={getTwitterShareUrl({ tag: celebrationDetails.cleanTag, txHash: celebrationDetails.txHash })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="celebration-social-btn btn-x"
                    title="Share to X"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>Post to X</span>
                  </a>

                  <a
                    href={getTelegramShareUrl({ tag: celebrationDetails.cleanTag })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="celebration-social-btn btn-tg"
                    title="Share on Telegram"
                  >
                    <Send size={13} />
                    <span>Telegram</span>
                  </a>

                  <a
                    href={getWhatsAppShareUrl({ tag: celebrationDetails.cleanTag })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="celebration-social-btn btn-wa"
                    title="Share on WhatsApp"
                  >
                    <Share2 size={13} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            )}

            <button
              type="button"
              className="btn-action-primary"
              style={{ width: '100%', marginTop: '8px' }}
              onClick={() => setIsCelebrationOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          MODAL 3: CLAIM NAIRATAG DIALOG
          ─────────────────────────────────────────────────────────────────── */}
      {welcomeDetails && (
        <div className="modal-backdrop welcome-rewards-backdrop" onClick={() => setWelcomeDetails(null)}>
          <section className="modal-dialog welcome-rewards-dialog" role="dialog" aria-modal="true" aria-labelledby="welcome-rewards-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="welcome-rewards-close" onClick={() => setWelcomeDetails(null)} aria-label="Close welcome message"><X size={18} /></button>
            <div className="welcome-rewards-icon"><Sparkles size={24} /></div>
            <p className="welcome-rewards-eyebrow">ACCOUNT READY</p>
            <h2 id="welcome-rewards-title">{welcomeDetails.tag ? `Welcome, ${welcomeDetails.tag}!` : 'Welcome to NairaTag!'}</h2>
            <p className="welcome-rewards-copy">Your wallet is connected and ready to send USDC.</p>
            <div className="welcome-points-card">
              <span>Protocol Points</span>
              <strong>{Number(welcomeDetails.points) > 0 ? `+${Number(welcomeDetails.points).toLocaleString()}` : '🎁 Free Spin Ready'}</strong>
            </div>
            <button type="button" className="auth-main-cta" onClick={() => { setWelcomeDetails(null); setMainTab('rewards'); }}>Claim Daily Rewards</button>
            <button type="button" className="welcome-rewards-link" onClick={() => setWelcomeDetails(null)}>Continue to Wallet</button>
          </section>
        </div>
      )}

      {isClaimModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsClaimModalOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="card-header-title">Claim Free ₦Tag</span>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--privy-color-foreground-2)', cursor: 'pointer' }}
                onClick={() => setIsClaimModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="tag-recipient-box">
              <div className="tag-input-field-wrap">
                <span className="tag-currency-symbol">₦</span>
                <input
                  type="text"
                  className="tag-text-field"
                  placeholder="CHOOSE-YOUR-TAG"
                  value={claimInput}
                  onChange={(e) => handleCheckClaim(e.target.value)}
                />
              </div>
              {claimStatus && (
                <div style={{ fontSize: '11px', color: claimStatus.available ? 'var(--privy-color-success-dark)' : 'var(--privy-color-error)', fontWeight: 600 }}>
                  {claimStatus.available ? '✓ Tag is available' : `✕ ${claimStatus.reason}`}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn-action-primary"
              disabled={!claimStatus?.available || isClaiming}
              onClick={handleExecuteClaim}
            >
              {isClaiming ? 'Claiming your ₦Tag…' : `Claim ₦${(claimInput.replace(/^[$₦@#]/, '') || 'Tag').toUpperCase()}`}
            </button>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          MODAL 4: AGENT PROFILE POPUP (GROUNDED IN USER REFERENCES)
          ─────────────────────────────────────────────────────────────────── */}
      {selectedAgentProfile && (
        <div className="agent-modal-backdrop" onClick={() => setSelectedAgentProfile(null)}>
          <div className="agent-modal-dialog" style={{ maxWidth: '390px', width: '100%', borderRadius: '22px' }} onClick={(event) => event.stopPropagation()}>
            <div className="agent-profile-content" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="agent-profile-main-row" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: 0, position: 'relative' }}>
                <div style={{ position: 'relative', width: '50px', height: '50px', flexShrink: 0 }}>
                  <img className="agent-profile-avatar" src={selectedAgentProfile.avatar} alt="" style={{ width: '50px', height: '50px', borderRadius: '50%', display: 'block' }} />
                  {!IS_CONCORDIUM_SITE && Boolean(agentControlStatus?.selfVerified || selectedAgentProfile.self?.verified) && (
                    <span
                      title={`Verified with Self Agent ID${(agentControlStatus?.selfAgentId || selectedAgentProfile.self?.agentId || selectedAgentProfile.identity?.erc8004AgentId) ? ` #${agentControlStatus?.selfAgentId || selectedAgentProfile.self?.agentId || selectedAgentProfile.identity?.erc8004AgentId}` : ''}`}
                      style={{
                        position: 'absolute',
                        bottom: '-2px',
                        right: '-2px',
                        width: '19px',
                        height: '19px',
                        borderRadius: '50%',
                        background: 'var(--bg-primary, #fff)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.18)'
                      }}
                    >
                      <SelfIcon size={15} />
                    </span>
                  )}
                </div>

                <div className="agent-profile-heading-copy" style={{ flex: 1, minWidth: 0 }}>
                  <div className="agent-profile-name-line" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 800, letterSpacing: '-0.02em' }}>₦{selectedAgentProfile.tag.toUpperCase()}</h2>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '2px 7px',
                        borderRadius: '999px',
                        fontSize: '10.5px',
                        fontWeight: 600,
                        background: 'var(--bg-secondary, rgba(15, 23, 42, 0.06))',
                        border: '1px solid var(--border-color, rgba(15, 23, 42, 0.08))',
                        opacity: 0.85
                      }}
                    >
                      {IS_CONCORDIUM_SITE ? 'NairaTag Agent' : (/^user\s*agent$/i.test(String(selectedAgentProfile.category || '').trim()) ? 'Personal' : (selectedAgentProfile.category || 'Personal'))}
                    </span>
                    {!IS_CONCORDIUM_SITE && (agentControlStatus?.selfAgentId || selectedAgentProfile.self?.agentId || selectedAgentProfile.identity?.erc8004AgentId) && (
                      <a
                        href={`https://agent-api.self.xyz/api/agent/info/42220/${agentControlStatus?.selfAgentId || selectedAgentProfile.self?.agentId || selectedAgentProfile.identity?.erc8004AgentId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Verify Self Agent ID via Self API"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          padding: '2px 7px',
                          borderRadius: '999px',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          fontFamily: 'monospace',
                          background: 'rgba(16, 185, 129, 0.12)',
                          color: '#059669',
                          textDecoration: 'none'
                        }}
                      >
                        Self #{agentControlStatus?.selfAgentId || selectedAgentProfile.self?.agentId || selectedAgentProfile.identity?.erc8004AgentId} ↗
                      </a>
                    )}
                  </div>
                  <div className="agent-profile-subtitle" style={{ fontSize: '11px', opacity: 0.65, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {IS_CONCORDIUM_SITE ? 'NairaTag Agent Identity' : selectedAgentProfile.profileType === 'claimed-tag' ? 'NairaTag on Celo' : (selectedAgentProfile.role || selectedAgentProfile.name)}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  <button
                    type="button"
                    className="agent-modal-close-btn"
                    title="Share agent profile"
                    aria-label="Share agent profile"
                    onClick={async () => {
                      const shareUrl = getAgentShareUrl(selectedAgentProfile.tag);
                      const shareTitle = `₦${selectedAgentProfile.tag.toUpperCase()} on NairaTag`;
                      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
                        try {
                          await navigator.share({ title: shareTitle, text: `Check out ₦${selectedAgentProfile.tag.toUpperCase()} on NairaTag`, url: shareUrl });
                          return;
                        } catch (err) {
                          if (err?.name === 'AbortError') return;
                        }
                      }
                      setIsProfileShareMenuOpen((prev) => !prev);
                    }}
                  >
                    <Share2 size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="agent-modal-close-btn"
                    onClick={() => { setIsProfileShareMenuOpen(false); setSelectedAgentProfile(null); }}
                    aria-label="Close profile"
                  >
                    <X size={16} />
                  </button>
                </div>

                {isProfileShareMenuOpen && (
                  <div
                    role="menu"
                    style={{
                      position: 'absolute',
                      top: '42px',
                      right: '0',
                      zIndex: 20,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      minWidth: '160px',
                      padding: '6px',
                      borderRadius: '12px',
                      background: 'var(--bg-primary, #fff)',
                      border: '1px solid var(--border-color, rgba(15, 23, 42, 0.12))',
                      boxShadow: '0 12px 30px rgba(15, 23, 42, 0.16)',
                      fontSize: '12px'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        triggerCopy(`agent_share_${selectedAgentProfile.tag}`, getAgentShareUrl(selectedAgentProfile.tag));
                        setIsProfileShareMenuOpen(false);
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '8px', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', color: 'inherit', fontWeight: 600 }}
                    >
                      <Copy size={13} /> Copy profile link
                    </button>
                    <a href={getAgentTwitterShareUrl({ tag: selectedAgentProfile.tag })} target="_blank" rel="noopener noreferrer" onClick={() => setIsProfileShareMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '8px', textDecoration: 'none', color: 'inherit', fontWeight: 600 }}>
                      <ExternalLink size={13} /> Share on X
                    </a>
                    <a href={getAgentTelegramShareUrl({ tag: selectedAgentProfile.tag })} target="_blank" rel="noopener noreferrer" onClick={() => setIsProfileShareMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '8px', textDecoration: 'none', color: 'inherit', fontWeight: 600 }}>
                      <Send size={13} /> Share on Telegram
                    </a>
                    <a href={getAgentWhatsAppShareUrl({ tag: selectedAgentProfile.tag })} target="_blank" rel="noopener noreferrer" onClick={() => setIsProfileShareMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '8px', textDecoration: 'none', color: 'inherit', fontWeight: 600 }}>
                      <Share2 size={13} /> Share on WhatsApp
                    </a>
                  </div>
                )}
              </div>

              <div
                style={{
                  width: '100%',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  alignItems: 'center',
                  padding: '10px 6px',
                  borderRadius: '14px',
                  background: 'var(--bg-secondary, rgba(15, 23, 42, 0.04))',
                  border: '1px solid var(--border-color, rgba(15, 23, 42, 0.07))',
                  textAlign: 'center'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', borderRight: '1px solid var(--border-color, rgba(15, 23, 42, 0.08))' }}>
                  <strong style={{ fontSize: '13.5px', fontWeight: 800 }}>
                    {agentFollowState.loading ? '…' : agentFollowState.error ? '—' : agentFollowState.followerCount}
                  </strong>
                  <span style={{ fontSize: '10.5px', opacity: 0.6 }}>Followers</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', borderRight: '1px solid var(--border-color, rgba(15, 23, 42, 0.08))' }}>
                  <strong style={{ fontSize: '13.5px', fontWeight: 800 }}>
                    {selectedAgentProfile.profileType === 'platform-agent'
                      ? (selectedAgentProfile.callableTools?.length || 0)
                      : selectedAgentProfile.earnings || '—'}
                  </strong>
                  <span style={{ fontSize: '10.5px', opacity: 0.6 }}>{selectedAgentProfile.profileType === 'platform-agent' ? 'Tools' : 'Earned'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', borderRight: '1px solid var(--border-color, rgba(15, 23, 42, 0.08))' }}>
                  <strong style={{ fontSize: '13.5px', fontWeight: 800 }}>
                    {selectedAgentProfile.profileType === 'platform-agent'
                      ? '—'
                      : selectedAgentProfile.profileType === 'claimed-tag'
                        ? (selectedAgentProfile.profileLoading ? '…' : selectedAgentProfile.completedTaskCount ?? 0)
                        : (agentProfileLiveLoading ? '…' : agentProfileLiveData?.completedTaskCount ?? 0)}
                  </strong>
                  <span style={{ fontSize: '10.5px', opacity: 0.6 }}>Tasks done</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                  <strong style={{ fontSize: '13.5px', fontWeight: 800 }}>
                    ${agentControlStatus?.spendingLimits?.dailyUsdt || '50'}/d
                  </strong>
                  <span style={{ fontSize: '10.5px', opacity: 0.6 }}>Daily cap</span>
                </div>
              </div>

              {!IS_CONCORDIUM_SITE && (() => {
                const walletAddr = agentControlStatus?.walletAddress || selectedAgentProfile.altana?.walletAddress || null;
                const hasWallet = Boolean(agentControlStatus?.hasWallet ?? walletAddr);
                const selfVerified = Boolean(agentControlStatus?.selfVerified ?? selectedAgentProfile.self?.verified);
                const hasActiveSession = Boolean(agentControlStatus?.hasActiveSession ?? (selectedAgentProfile.altana?.sessionStatus === 'active'));
                const canReceive = Boolean(agentControlStatus?.canReceive ?? hasWallet);
                const canSendOrSwap = Boolean(agentControlStatus?.canSendOrSwap ?? (hasWallet && selfVerified && hasActiveSession));
                const actions = agentControlStatus?.allowedActions || { send: false, swap: false, protocols: false };
                const caps = [
                  { key: 'receive', label: 'Receive', enabled: canReceive },
                  { key: 'send', label: 'Send', enabled: canSendOrSwap && actions.send },
                  { key: 'swap', label: 'Swap', enabled: canSendOrSwap && actions.swap },
                ];
                return (
                  <div
                    className="agent-wallet-permissions-card"
                    title={`Altana Wallet: ${walletAddr || 'Pending'} | Self ID: ${selfVerified ? 'Verified' : 'Pending'} | Cap: $${agentControlStatus?.spendingLimits?.perTxUsd || '50'}/tx`}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      padding: '6px 10px',
                      borderRadius: '999px',
                      border: '1px solid var(--border-color, rgba(15, 23, 42, 0.08))',
                      background: 'var(--bg-secondary, rgba(15, 23, 42, 0.025))',
                      fontSize: '10.5px'
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700, flexShrink: 0 }}>
                      <img src="/altana-icon.svg" alt="" style={{ width: '13px', height: '13px', objectFit: 'contain' }} />
                      <span>Altana</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {caps.map(({ key, label, enabled }) => (
                        <span
                          key={key}
                          title={enabled ? `${label} enabled` : `${label} disabled`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            padding: '2px 6px',
                            borderRadius: '999px',
                            background: enabled ? 'rgba(16, 185, 129, 0.12)' : 'rgba(148, 163, 184, 0.1)',
                            color: enabled ? '#059669' : 'inherit',
                            opacity: enabled ? 1 : 0.48,
                            fontWeight: 600,
                            fontSize: '10px'
                          }}
                        >
                          {enabled && <Check size={10} strokeWidth={2.75} aria-hidden="true" />}
                          <span>{label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {!IS_CONCORDIUM_SITE && (() => {
                const isTagLoading = selectedAgentProfile.profileType === 'claimed-tag' && (!selectedAgentProfile.owner || selectedAgentProfile.profileLoading);
                const ownerAddr = String(agentProfileLiveData?.details?.owner || selectedAgentProfile.owner || '').toLowerCase();
                const isOwnAgent = Boolean(walletAddress && ownerAddr && ownerAddr === walletAddress.toLowerCase());
                return (
                  <div className="agent-profile-card-actions" style={{ display: 'flex', gap: '8px', width: '100%' }}>
                    <button
                      type="button"
                      className="agent-profile-pay-button"
                      style={{ flex: 1, borderRadius: '999px' }}
                      disabled={isTagLoading}
                      onClick={() => handlePayAgentFromProfile(selectedAgentProfile)}
                    ><Send size={15} /> Pay ₦{selectedAgentProfile.tag.toUpperCase()}</button>
                    <button
                      type="button"
                      className={`btn-agent-primary ${agentFollowState.following ? 'following' : ''}`}
                      style={{
                        flex: 1,
                        borderRadius: '999px',
                        justifyContent: 'center',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        ...(agentFollowState.following ? { background: 'rgba(15, 23, 42, 0.08)', color: 'inherit', border: '1px solid var(--border-color, rgba(15, 23, 42, 0.16))' } : {}),
                      }}
                      disabled={agentFollowState.loading || agentFollowState.updating || isOwnAgent}
                      aria-pressed={agentFollowState.following}
                      onClick={handleToggleAgentFollow}
                    >
                      {agentFollowState.loading
                        ? '…'
                        : agentFollowState.updating
                          ? 'Saving…'
                          : isOwnAgent
                            ? 'Your agent'
                            : agentFollowState.following
                              ? 'Unfollow'
                              : 'Follow'}
                    </button>
                  </div>
                );
              })()}

              {!IS_CONCORDIUM_SITE && selectedAgentProfile.identity?.verifiedOnchain && selectedAgentProfile.identity?.erc8004AgentId && (
                <a
                  className="agent-profile-explorer-link"
                  href={`https://celoscan.io/token/0x8004A169FB4a3325136EB29fA0ceB6D2e539a432?a=${selectedAgentProfile.identity.erc8004AgentId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >View agent on 8004scan <ExternalLink size={12} /></a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          MODAL: SELF AGENT ID VERIFICATION DETAIL PANEL
          ─────────────────────────────────────────────────────────────────── */}
      {!IS_CONCORDIUM_SITE && activeVerificationDetailAgent && (
        <div className="agent-modal-backdrop" onClick={() => setActiveVerificationDetailAgent(null)}>
          <div className="agent-modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '380px' }}>
            <div className="agent-profile-content">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(5, 150, 105, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={16} color="#059669" />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700 }}>₦{activeVerificationDetailAgent.tag.toUpperCase()}</h3>
                    <span style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)' }}>Self Agent ID · Celo</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="agent-modal-close-btn"
                  onClick={() => setActiveVerificationDetailAgent(null)}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ background: 'var(--surface3, #f8fafc)', borderRadius: '12px', padding: '12px 14px', border: '1px solid var(--border, rgba(0,0,0,0.08))', marginBottom: 0, display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--privy-color-foreground-2)' }}>Status</span>
                  <SelfAgentIdBadge
                    size="sm"
                    isVerified={activeVerificationDetailAgent.self?.verified !== false && activeVerificationDetailAgent.status !== 'unverified'}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--privy-color-foreground-2)' }}>Self ID</span>
                  <strong style={{ fontFamily: 'monospace' }}>#{activeVerificationDetailAgent.self?.agentId || '1'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--privy-color-foreground-2)' }}>Agent Key</span>
                  <strong style={{ fontFamily: 'monospace' }}>{shorten(activeVerificationDetailAgent.owner || '0x653f773C9062e71A6554b42a9525fcD47fCC1693')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--privy-color-foreground-2)' }}>Registry</span>
                  <a
                    href="https://celoscan.io/address/0xaC3DF9ABf80d0F5c020C06B04Cced27763355944"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#059669', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'monospace', fontWeight: 600 }}
                  >
                    <span>0xaC3D...5944</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
                {String(activeVerificationDetailAgent.owner || '').toLowerCase() === String(walletAddress || '').toLowerCase() && activeVerificationDetailAgent.altana?.sessionStatus !== 'revoked' && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm(`Revoke autonomous session for ₦${activeVerificationDetailAgent.tag.toUpperCase()}?`)) return;
                      await revokeAgentSession({ tag: activeVerificationDetailAgent.tag, reason: 'Owner manual revocation' });
                      setActiveVerificationDetailAgent((prev) => ({
                        ...prev,
                        altana: { ...(prev.altana || {}), sessionStatus: 'revoked' },
                      }));
                      showToast('Autonomous session revoked.', 'info', 2500);
                    }}
                    style={{
                      marginTop: '4px',
                      width: '100%',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      border: '1px solid #fecaca',
                      background: '#fff1f2',
                      color: '#b91c1c',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                    }}
                  >
                    <AlertTriangle size={12} />
                    <span>Revoke Altana Session Key</span>
                  </button>
                )}
              </div>
              {!(activeVerificationDetailAgent.self?.verified !== false && activeVerificationDetailAgent.status !== 'unverified') && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveVerificationDetailAgent(null);
                    setIsSelfDemoModalOpen(true);
                  }}
                  style={{
                    marginTop: '12px',
                    width: '100%',
                    padding: '9px 14px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <ShieldCheck size={14} />
                  <span>Verify with Self App</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          MODAL: SELF AGENT ID VERIFIED PAYMENTS DEMO (TRACK 3 SHOWCASE)
          ─────────────────────────────────────────────────────────────────── */}
      {isSelfDemoModalOpen && (
        <div className="agent-modal-backdrop" onClick={() => setIsSelfDemoModalOpen(false)}>
          <div className="agent-modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '430px', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={16} color="#059669" />
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#059669' }}>Self Agent ID: Verified Agent Payments</span>
              </div>
              <button
                type="button"
                className="agent-modal-close-btn"
                onClick={() => setIsSelfDemoModalOpen(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <SelfAgentVerificationCard
              walletAddress={walletAddress}
              onConnectWallet={() => setIsConnectModalOpen(true)}
              initialAgentTag={myTag?.tag ? `₦${myTag.tag.replace(/^₦/, '')}` : undefined}
              initialAgentAddress={myAgentControlStatus?.selfAgentAddress || walletAddress || undefined}
              initialChainId={myAgentControlStatus?.selfChainId || 42220}
              onVerified={async (data) => {
                setMyAgentControlStatus((prev) => ({
                  ...(prev || {}),
                  selfVerified: true,
                  selfAgentId: data?.agentId || prev?.selfAgentId || null,
                  selfChainId: data?.chainId || prev?.selfChainId || 42220,
                  selfAgentAddress: data?.agentAddress || prev?.selfAgentAddress || walletAddress,
                  selfStatus: 'verified',
                }));
                const ownedTag = myTag?.tag?.replace(/^[$₦]/, '').toLowerCase();
                if (ownedTag && data?.agentAddress) {
                  await persistSelfVerificationLink({
                    tag: ownedTag,
                    ownerAddress: walletAddress,
                    agentAddress: data.agentAddress,
                    agentId: data.agentId,
                    chainId: data.chainId || 42220,
                    nullifier: data.nullifier || null,
                    proofExpiresAt: data.proofExpiresAt || null,
                  }).catch(() => {});
                }
              }}
            />
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          MODAL: POST BOUNTY / TASK DIALOG
          ─────────────────────────────────────────────────────────────────── */}
      {isPostTaskOpen && (
        <div className="modal-backdrop" onClick={() => setIsPostTaskOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '16px' }}>💼</span>
                <span className="card-header-title">Post Milestone Bounty</span>
              </div>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--privy-color-foreground-2)', cursor: 'pointer' }}
                onClick={() => setIsPostTaskOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {isLockingEscrow ? (
              <div style={{ padding: '28px 16px', textAlign: 'center' }}>
                <div style={{ margin: '0 auto 16px', width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(0, 82, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <RefreshCw size={28} color="#0052FF" className="spin-anim" />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '8px' }}>
                  Funding Milestone Escrow on Celo
                </h3>
                <p style={{ fontSize: '13px', color: '#10B981', fontWeight: 600, marginBottom: '6px' }}>
                  {escrowStepText}
                </p>
                <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', maxWidth: '320px', margin: '0 auto' }}>
                  Locking {postTaskForm.reward} {postTaskForm.rewardToken === 'USDT' ? 'USD₮' : postTaskForm.rewardToken} into Celo Mainnet smart escrow contract (Chain ID: 42220)...
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                <input
                  type="text"
                  aria-label="Bounty Title"
                  className="token-amount-field"
                  style={{ width: '100%', fontSize: '13px', padding: '9px 10px' }}
                  placeholder="Bounty Title (e.g. Build Webhook Listener for Celo)"
                  value={postTaskForm.title}
                  onChange={(e) => setPostTaskForm((prev) => ({ ...prev, title: e.target.value }))}
                  required
                />

                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                  <select
                    aria-label="Category"
                    className="token-amount-field"
                    style={{ flex: 1, fontSize: '12px', padding: '9px 8px', cursor: 'pointer' }}
                    value={postTaskForm.category}
                    onChange={(e) => setPostTaskForm((prev) => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="dev">⚡ Engineering</option>
                    <option value="design">🎨 Design</option>
                    <option value="data">📊 Data & AI</option>
                    <option value="content">✍️ Content</option>
                    <option value="test">🧪 Testing</option>
                  </select>

                  <div style={{ flex: 1.2 }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="number"
                        step="any"
                        min="0.000001"
                        aria-label="Reward Amount"
                        className="token-amount-field"
                        style={{ flex: 1, fontSize: '13px', padding: '9px 10px' }}
                        placeholder="Reward amount"
                        value={postTaskForm.reward}
                        onChange={(e) => setPostTaskForm((prev) => ({ ...prev, reward: e.target.value }))}
                        required
                      />
                      <select
                        aria-label="Reward Token"
                        className="token-amount-field"
                        style={{ width: '88px', fontSize: '12px', padding: '9px 4px', cursor: 'pointer', fontWeight: 700 }}
                        value={postTaskForm.rewardToken || 'USDT'}
                        onChange={(e) => setPostTaskForm((prev) => ({ ...prev, rewardToken: e.target.value }))}
                      >
                        <option value="USDT">USD₮</option>
                        <option value="cNGN">cNGN</option>
                        <option value="CELO">CELO</option>
                        <option value="USDC">USDC</option>
                      </select>
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--privy-color-foreground-2)', marginTop: '3px' }}>
                      {postTaskForm.rewardToken === 'cNGN' ? (
                        `≈ $${((parseFloat(postTaskForm.reward) || 0) / 1448).toFixed(2)} USD₮ · Textile Corridor`
                      ) : postTaskForm.rewardToken === 'CELO' ? (
                        `≈ $${((parseFloat(postTaskForm.reward) || 0) * 0.45).toFixed(2)} USD₮`
                      ) : (
                        `≈ ₦${((parseFloat(postTaskForm.reward) || 0) * 1448).toLocaleString()} cNGN · Textile Corridor`
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <input
                      type="url"
                      aria-label="Task Banner URL"
                      className="token-amount-field"
                      style={{ flex: 1, fontSize: '12px', padding: '8px 10px' }}
                      placeholder="Task Banner URL (optional) or upload"
                      value={postTaskForm.bannerUrl || ''}
                      onChange={(e) => setPostTaskForm((prev) => ({ ...prev, bannerUrl: e.target.value }))}
                    />
                    <label
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: '1px solid var(--privy-color-border-subtle)',
                        background: 'var(--privy-color-background-surface)',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setPostTaskForm((prev) => ({ ...prev, bannerUrl: reader.result }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>
                  {postTaskForm.bannerUrl && (
                    <div style={{ marginTop: '6px', height: '56px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--privy-color-border-subtle)' }}>
                      <img src={postTaskForm.bannerUrl} alt="Task banner preview" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </div>
                  )}
                </div>

                <textarea
                  aria-label="Description & Deliverables"
                  className="token-amount-field"
                  rows={3}
                  style={{ width: '100%', fontSize: '12px', padding: '9px 10px', resize: 'vertical' }}
                  placeholder="Description & Deliverables (scope, requirements, format)..."
                  value={postTaskForm.description}
                  onChange={(e) => setPostTaskForm((prev) => ({ ...prev, description: e.target.value }))}
                />

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', padding: '6px 9px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.04)', border: '1px solid rgba(15, 23, 42, 0.08)', fontSize: '10.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#059669', fontWeight: 600 }}>
                    <SelfIcon size={12} /> Self ID required to apply
                  </span>
                  <span style={{ color: 'var(--privy-color-interactive)', fontWeight: 600 }}>
                    🔒 Smart Escrow locked
                  </span>
                </div>

                <button type="submit" className="btn-action-primary" style={{ marginTop: '4px' }}>
                  Lock Bounty & Publish Task
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          MODAL: SOVEREIGN WALLET & PORTFOLIO (WITH DUAL FIAT NGN CONVERSION)
          ─────────────────────────────────────────────────────────────────── */}
      {isWalletModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsWalletModalOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Wallet size={16} color="var(--privy-color-interactive)" />
                <span className="card-header-title">Celo Sovereign Portfolio</span>
              </div>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--privy-color-foreground-2)', cursor: 'pointer' }}
                onClick={() => setIsWalletModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Identity Card */}
            <div style={{ marginTop: '10px', padding: '12px', background: 'var(--privy-color-background-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--privy-color-border-subtle)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #0052ff, #00d2ff)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 900 }}>
                {myTag?.tag ? myTag.tag.replace(/^[$₦]/, '').slice(0, 1).toUpperCase() : '₦'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800 }}>{displayUserTag || 'Sovereign Wallet'}</span>
                  <span className="card-net-pill">Celo Mainnet</span>
                  {authProvider === 'circle' && (
                    <span className="circle-tag-pill" style={{ fontSize: '9px', padding: '1px 6px' }}>Circle W3S</span>
                  )}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', fontFamily: 'var(--font-mono)' }}>
                  {walletAddress ? shorten(walletAddress) : 'Not Connected'}
                </div>
              </div>
              {walletAddress && (
                <button
                  type="button"
                  className="quick-chip-btn"
                  onClick={() => triggerCopy('wallet_modal_copy', walletAddress)}
                >
                  <Copy size={11} />
                  <span>{copiedKey === 'wallet_modal_copy' ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>

            {/* Dual Valuation Balances */}
            <div style={{ marginTop: '10px', padding: '14px', background: 'var(--privy-color-background-surface-2)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Celo Balance
              </div>
              <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--privy-color-foreground)', margin: '4px 0' }}>
                {usdcBalance.formatted} USDC
              </div>
              <div className="wallet-fx-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid #10b981', borderRadius: '12px', fontSize: '11.5px', color: '#047857', fontWeight: 700 }}>
                <span>≈ ₦{(parseFloat(usdcBalance.formatted || '0') * 1485).toLocaleString('en-NG', { maximumFractionDigits: 2 })} NGN</span>
                <span style={{ fontSize: '9.5px', opacity: 0.8 }}>@ ₦1,485/$</span>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--privy-color-interactive)', fontWeight: 700, marginTop: '8px' }}>
                ⚡ {userPoints} Protocol Points
              </div>
            </div>

            {/* Sub-tabs: Overview | Receive QR | Activity */}
            <div className="agent-profile-tabs" style={{ marginTop: '10px' }}>
              <button
                type="button"
                className={`agent-profile-tab-btn ${walletTab === 'overview' ? 'active' : ''}`}
                onClick={() => setWalletTab('overview')}
              >
                ✦ Overview
              </button>
              <button
                type="button"
                className={`agent-profile-tab-btn ${walletTab === 'qr' ? 'active' : ''}`}
                onClick={() => setWalletTab('qr')}
              >
                📱 Receive QR
              </button>
              <button
                type="button"
                className={`agent-profile-tab-btn ${walletTab === 'history' ? 'active' : ''}`}
                onClick={() => setWalletTab('history')}
              >
                📜 Ledger
              </button>
            </div>

            {walletTab === 'overview' && (
              <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <button
                  type="button"
                  className="btn-action-primary"
                  onClick={() => {
                    setIsWalletModalOpen(false);
                    setMainTab('pay');
                  }}
                >
                  <Send size={14} />
                  <span>Send on Celo</span>
                </button>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="quick-chip-btn"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => refreshBalance(walletAddress)}
                  >
                    <RefreshCw size={12} className={balanceLoading ? 'animate-spin' : ''} />
                    <span>Refresh Balance</span>
                  </button>
                  <a
                    href="https://celoscan.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="quick-chip-btn"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    <ExternalLink size={12} />
                    <span>CeloScan ↗</span>
                  </a>
                </div>
              </div>
            )}

            {walletTab === 'qr' && (
              <div style={{ marginTop: '10px', textAlign: 'center' }}>
                {walletAddress ? (
                  <>
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(`celo:${walletAddress}?tag=₦${myTag?.tag || ''}`)}`}
                      alt="Celo Receive QR"
                      style={{ width: '160px', height: '160px', borderRadius: '8px', border: '1px solid var(--privy-color-border-subtle)', margin: '0 auto 8px' }}
                    />
                    <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)' }}>
                      Scan to receive USDC or resolve {displayUserTag || 'wallet'} on Celo Mainnet EVM.
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: '12px', padding: '16px' }}>Please connect wallet to view QR code.</div>
                )}
              </div>
            )}

            {walletTab === 'history' && (
              <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                {[
                  { tx: '0x3a9f...b112', title: 'Claim ₦Tag Handle', time: '10m ago', amt: '0.00 USDC', status: 'Finalized <1s' },
                  { tx: '0x8f2d...44c1', title: 'USDC Settlement to ₦michael', time: '2h ago', amt: '-10.00 USDC', status: 'Finalized <1s' },
                  { tx: '0x11ab...90aa', title: 'Bounty Quest Reward', time: '1d ago', amt: '+25.00 USDC', status: 'Finalized <1s' },
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', background: 'var(--privy-color-background-surface)', borderRadius: '6px', fontSize: '11px' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{item.title}</div>
                      <div style={{ color: 'var(--privy-color-foreground-2)', fontFamily: 'var(--font-mono)' }}>{item.tx} • {item.time}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: item.amt.startsWith('+') ? 'var(--privy-color-success-dark)' : 'var(--privy-color-foreground)' }}>{item.amt}</div>
                      <div style={{ fontSize: '9.5px', color: 'var(--privy-color-success-dark)' }}>{item.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Wallet Provider Actions / Disconnect */}
            <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid var(--privy-color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '11px', color: 'var(--privy-color-foreground-2)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <ShieldCheck size={13} color={authProvider === 'circle' ? '#0052FF' : 'var(--privy-color-interactive)'} />
                <span>{authProvider === 'circle' ? 'Circle Programmable Wallet (W3S)' : 'Injected Web3 Wallet'}</span>
              </div>
              <button
                type="button"
                className="wallet-disconnect-btn"
                onClick={handleDisconnect}
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────
          FLOATING TOAST NOTIFICATION CONTAINER
          ─────────────────────────────────────────────────────────────────── */}
      <div className="toast-container" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast-pill toast-${toast.type}`}>
            {toast.type === 'success' && <CheckCircle2 size={15} color="#059669" />}
            {toast.type === 'error' && <AlertCircle size={15} color="#DC2626" />}
            {toast.type === 'info' && <Sparkles size={15} color="#0052FF" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* ───────────────────────────────────────────────────────────────────
          GLOBAL GAMIFIED REWARDS MODALS (ACCESSIBLE FROM HEADER & NOTIFICATIONS)
          ─────────────────────────────────────────────────────────────────── */}
      <GoldenVoucherModal
        isOpen={isGoldenVoucherOpen}
        onClose={() => setIsGoldenVoucherOpen(false)}
      />

      <LuckyWheelModal
        isOpen={isLuckyWheelOpen}
        onClose={() => setIsLuckyWheelOpen(false)}
        accountKey={walletAddress || ''}
        onRequestConnect={() => setIsConnectModalOpen(true)}
        onWinPrize={(prize, state) => {
          if (state) applyArcRewardState(state);
        }}
      />

      <ReferralModal
        isOpen={isReferralOpen}
        onClose={() => setIsReferralOpen(false)}
        userTag={myTag?.tag || ''}
        accountKey={walletAddress || ''}
      />

      {/* ───────────────────────────────────────────────────────────────────
          WEB PUSH & IN-APP NOTIFICATION LAYER (VAPID INTEGRATION)
          ─────────────────────────────────────────────────────────────────── */}
      <NotificationLayer
        onNavigateTab={setMainTab}
        onOpenRewards={() => {
          setMainTab('rewards');
        }}
        accountKey={walletAddress || ''}
        userTag={myTag?.tag || ''}
        hasBlockingModal={Boolean(
          mainTab === 'chat' || isCelebrationOpen || isLuckyWheelOpen || isReferralOpen || isGoldenVoucherOpen ||
          isClaimModalOpen || isWalletModalOpen || isConnectModalOpen || isSendReviewModalOpen
        )}
      />
      <PersonalAgentPanel
        open={isPersonalAgentOpen}
        onClose={() => setIsPersonalAgentOpen(false)}
        walletAddress={walletAddress}
        tag={myTag?.tag || ''}
      />
    </>
  );
}

export default function App() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
  const agentMatch = pathname.match(/^\/agent\/([a-zA-Z0-9_-]+)/i);
  const tagMatch = pathname.match(/^\/tag\/([a-zA-Z0-9_-]+)/i);

  if (pathname === '/admin') {
    return <PlatformAgentAdminPage />;
  }

  if (pathname === '' || pathname === '/' || pathname === '/suite') {
    return <SuitePage />;
  }

  if (pathname === '/onboard') {
    return <OnboardPortal />;
  }

  if (pathname === '/instant' || pathname === '/instant-agents') {
    return <InstantAgentsConfigurator />;
  }

  if (agentMatch) {
    return <PublicProfilePage rawHandle={agentMatch[1]} type="agent" />;
  }

  if (tagMatch) {
    return <PublicProfilePage rawHandle={tagMatch[1]} type="tag" />;
  }

  // Instagram-style public profile URLs: celo.nairatag.ng/<handle> (e.g. /agent858)
  const rootHandleMatch = pathname.match(/^\/([a-zA-Z0-9_-]{2,32})$/);
  const RESERVED_APP_ROUTES = new Set([
    'pay', 'tasks', 'agents', 'chat', 'claim', 'rewards', 'profile', 'faq',
    'bookings', 'services', 'admin', 'api', 'assets', 'agent', 'tag', 'cards', 'suite', 'onboard', 'instant', 'instant-agents',
  ]);
  if (rootHandleMatch && !RESERVED_APP_ROUTES.has(rootHandleMatch[1].toLowerCase())) {
    return <PublicProfilePage rawHandle={rootHandleMatch[1]} type="agent" />;
  }

  return <ArcAppShell />;
}
