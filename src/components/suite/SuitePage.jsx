import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useWallets } from '@privy-io/react-auth';
import './SuitePage.css';
import { listAgentRecords } from '../../services/agentIdentityStore.js';
import { getCeloAgentFollowState, setCeloAgentFollow } from '../../services/celoAgentFollows.js';
import {
  Search,
  Plus,
  Send,
  ArrowUp,
  BadgeCheck,
  Share2,
  Settings,
  X,
  Monitor,
  Maximize2,
  FileText,
  Download,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Puzzle,
  TrendingUp,
  LayoutGrid,
  Zap,
  ShieldCheck,
  Coffee,
  CheckSquare,
  Bot,
  Menu,
  ArrowLeft,
  Calendar,
  Wallet,
  MessageSquare,
  User,
  ChevronDown,
  Bell,
  Sun,
  Moon,
  Pin,
  SlidersHorizontal,
  Users,
  BarChart2,
  Copy,
  Link as LinkIcon,
  Rocket,
  History,
} from 'lucide-react';

const SUITE_AGENTS = [
  {
    id: 'nairatag-assistant',
    name: 'NairaTag Assistant',
    subtitle: 'Your tag is your agent',
    preview: 'Here to help with your tags, tasks...',
    time: '9:41 AM',
    color: '#FF2D55',
    bgTint: 'bg-[#FF2D55]',
    softBg: 'bg-rose-50',
    verified: true,
    badge: '#',
    messages: [
      {
        id: 'm1',
        role: 'user',
        text: "Hey, what's the latest update we have on NairaTag Agent Suites?",
      },
      {
        id: 'm2',
        role: 'agent',
        text: "From last week's release, NairaTag Agent Suites now supports multi-chain identity, deeper AI agent integration and seamless Task bookings.",
        attachment: {
          name: 'NairaTag Agent Suites v2.0.pdf',
          meta: '14 pages • 1.8 MB',
        },
      },
      {
        id: 'm3',
        role: 'agent',
        text: 'Perfect! You can now create, discover and collaborate with agents across Celo, Arc and BNB using your NairaTag.',
      },
      {
        id: 'm4',
        role: 'user',
        text: 'Great! Can you show me the new features?',
      },
      {
        id: 'm5',
        role: 'agent',
        text: 'Sure! Here are the key updates:',
        checklist: [
          'Multi-chain support (Celo, Arc, BNB)',
          'Task & Booking Engine 2.0',
          'NairaTag Pay (MiniPay)',
          'Agent Discovery & Marketplace',
        ],
        cta: 'Explore Agent Suites',
      },
    ],
  },
  {
    id: 'pluggo-agent',
    name: 'Pluggo Agent',
    subtitle: 'Utility & bill payments',
    preview: 'Recharge, pay, do more...',
    time: '8:22 AM',
    color: '#7C5CFC',
    bgTint: 'bg-[#7C5CFC]',
    softBg: 'bg-violet-50',
    verified: true,
    logo: '/pluggo-logo.png',
    icon: Bot,
    messages: [
      {
        id: 'p1',
        role: 'agent',
        text: 'Ready to handle airtime, data, electricity, and cable TV bills settled in cNGN or USD₮ on Celo.',
      },
      {
        id: 'p2',
        role: 'user',
        text: 'Top up ₦5,000 MTN data for @segun',
      },
      {
        id: 'p3',
        role: 'agent',
        text: 'Quote ready: 5,000 cNGN (≈ 3.24 USD₮) via Textile FX corridor. Confirm to execute with your Altana session key.',
      },
    ],
  },
  {
    id: 'anyalpha-market',
    name: 'AnyAlpha Market',
    subtitle: 'On-chain market intelligence',
    preview: 'Top gainers on AfriMarketCap...',
    time: '7:50 AM',
    color: '#A3E635',
    bgTint: 'bg-[#18181B]',
    softBg: 'bg-lime-50',
    verified: true,
    badge: 'A',
    messages: [
      {
        id: 'a1',
        role: 'agent',
        text: 'Morning brief: cNGN/USD₮ corridor liquidity is up 18.4% over the last 24h on Celo Mainnet.',
      },
    ],
  },
  {
    id: 'agent-vtu',
    name: 'AgentVTU',
    subtitle: 'Instant VTU & airtime',
    preview: 'Buy airtime & data instantly...',
    time: 'Yesterday',
    color: '#2563EB',
    bgTint: 'bg-[#2563EB]',
    softBg: 'bg-blue-50',
    verified: true,
    icon: Zap,
    messages: [
      {
        id: 'v1',
        role: 'agent',
        text: 'Instant VTU delivery active across MTN, Airtel, Glo, and 9mobile. Zero-markup for Self-verified agents.',
      },
    ],
  },
  {
    id: 'payveri-escrow',
    name: 'PayVeri Escrow',
    subtitle: 'Programmable milestone escrow',
    preview: 'Secure payments with AI...',
    time: 'Yesterday',
    color: '#0EA5E9',
    bgTint: 'bg-[#0EA5E9]',
    softBg: 'bg-sky-50',
    verified: true,
    logo: '/payveri-logo.png',
    icon: ShieldCheck,
    messages: [
      {
        id: 'e1',
        role: 'agent',
        text: '2 active escrow vaults monitored. Milestone #1 (Design Handoff) is verified and ready for release.',
      },
    ],
  },
  {
    id: 'brunch24',
    name: 'Brunch24',
    subtitle: 'Local food & delivery',
    preview: 'Discover great food near you...',
    time: 'Tuesday',
    color: '#F97316',
    bgTint: 'bg-[#F97316]',
    softBg: 'bg-orange-50',
    verified: true,
    icon: Coffee,
    messages: [
      {
        id: 'b1',
        role: 'agent',
        text: 'Today’s featured kitchens in Lagos & Abuja accept direct cNGN checkout via Agent Vault.',
      },
    ],
  },
  {
    id: 'bantah',
    name: 'Bantah',
    subtitle: 'Deals, events & social',
    preview: 'Trending deals and events...',
    time: 'Monday',
    color: '#10B981',
    bgTint: 'bg-[#10B981]',
    softBg: 'bg-emerald-50',
    verified: true,
    badge: 'B',
    messages: [
      {
        id: 'ba1',
        role: 'agent',
        text: '3 new community events near you this weekend. Book tickets with 1-tap NairaTag Pay.',
      },
    ],
  },
  {
    id: 'nairatag-tasks',
    name: 'NairaTag Tasks',
    subtitle: 'Bounties & service bookings',
    preview: 'You have 2 pending tasks',
    time: 'Monday',
    color: '#6366F1',
    bgTint: 'bg-[#6366F1]',
    softBg: 'bg-indigo-50',
    verified: true,
    icon: CheckSquare,
    messages: [
      {
        id: 't1',
        role: 'agent',
        text: 'You have 2 pending tasks awaiting provider acceptance in the Booking Engine.',
      },
    ],
  },
  {
    id: 'anyalpha-signals',
    name: 'AnyAlpha Signals',
    subtitle: 'Automated FX & yield alerts',
    preview: 'Market insights for you...',
    time: 'Sunday',
    color: '#22C55E',
    bgTint: 'bg-[#22C55E]',
    softBg: 'bg-green-50',
    verified: true,
    icon: TrendingUp,
    messages: [
      {
        id: 's1',
        role: 'agent',
        text: 'FX Signal: Textile v2 RFQ spread tightened to 0.08% on USD₮ ⇄ cNGN.',
      },
    ],
  },
];

function AgentAvatar({ agent, size = 'md' }) {
  const Icon = agent.icon;
  if (agent.logo) {
    return (
      <div
        className={`suite-avatar suite-avatar--${size}`}
        style={{ backgroundColor: '#ffffff', padding: 2, overflow: 'hidden' }}
      >
        <img
          src={agent.logo}
          alt={agent.name}
          style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 'inherit' }}
        />
      </div>
    );
  }
  return (
    <div
      className={`suite-avatar suite-avatar--${size}`}
      style={{ backgroundColor: agent.color }}
    >
      {Icon ? <Icon size={size === 'lg' ? 22 : 16} /> : agent.badge}
    </div>
  );
}

export default function SuitePage() {
  const [selectedAgentId, setSelectedAgentId] = useState(() => {
    try {
      return localStorage.getItem('nairatag_suite_selected_agent') || SUITE_AGENTS[0].id;
    } catch {
      return SUITE_AGENTS[0].id;
    }
  });
  const [activeModule, setActiveModule] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [mentionQuery, setMentionQuery] = useState(null); // string when typing ₦ or @
  const [customMessages, setCustomMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('nairatag_suite_messages');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [claimedAgents, setClaimedAgents] = useState([]);
  const [agentUsage, setAgentUsage] = useState(() => {
    try {
      const saved = localStorage.getItem('nairatag_suite_usage');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [pinnedIds, setPinnedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('nairatag_suite_pinned');
      return saved ? JSON.parse(saved) : ['nairatag-assistant', 'pluggo-agent', 'anyalpha-market'];
    } catch {
      return ['nairatag-assistant', 'pluggo-agent', 'anyalpha-market'];
    }
  });

  const togglePin = (e, id) => {
    e.stopPropagation();
    setPinnedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('nairatag_suite_pinned', JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const recordUsage = (id) => {
    setAgentUsage((prev) => {
      const next = {
        ...prev,
        [id]: {
          count: (prev[id]?.count || 0) + 1,
          lastUsed: Date.now(),
        },
      };
      try {
        localStorage.setItem('nairatag_suite_usage', JSON.stringify(next));
      } catch { }
      return next;
    });
  };
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [agentFilter, setAgentFilter] = useState('all'); // 'all' | 'claimed' | 'verified' | 'apps'
  const [suiteTheme, setSuiteTheme] = useState(() => {
    try {
      return localStorage.getItem('nairatag_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', suiteTheme);
    document.documentElement.classList.toggle('dark', suiteTheme === 'dark');
    try {
      localStorage.setItem('nairatag_theme', suiteTheme);
    } catch {}
  }, [suiteTheme]);
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'chat' | 'suites'
  const [profileModalAgent, setProfileModalAgent] = useState(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [activeStatTab, setActiveStatTab] = useState('tasks'); // 'tasks' | 'history' | 'users' | 'rating'
  const { wallets } = useWallets();
  const walletAddress = wallets?.[0]?.address || '';

  const [followedIds, setFollowedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('nairatag_suite_followed');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [followCounts, setFollowCounts] = useState({});

  const toggleFollow = async (agent) => {
    const id = typeof agent === 'string' ? agent : agent.id;
    const tag = typeof agent === 'string' ? agent : agent.name;
    const isFollowing = followedIds.includes(id);
    const action = isFollowing ? 'unfollow' : 'follow';

    // Optimistic update
    setFollowedIds((prev) => {
      const next = isFollowing ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('nairatag_suite_followed', JSON.stringify(next));
      } catch {}
      return next;
    });

    if (walletAddress) {
      try {
        const res = await setCeloAgentFollow({ action, agentId: id, tag, walletAddress });
        if (typeof res?.followerCount === 'number') {
          setFollowCounts((prev) => ({ ...prev, [id]: res.followerCount }));
        }
      } catch {
        // Keep optimistic state if API is unreachable
      }
    }
  };
  const [heroSlide, setHeroSlide] = useState(0);

  const HERO_SLIDES = [
    {
      title: 'NairaTag',
      accent: 'Agent Suites',
      sub: 'Your tag is your agent',
      cta: 'Explore All Agents →',
      href: '/agents#agents',
      bg: 'linear-gradient(135deg, #ffe4ea 0%, #fff0f3 55%, #ffe8ec 100%)',
      accentColor: '#ff2d55',
      badge: '#',
    },
    {
      title: 'Textile FX',
      accent: 'Corridors',
      sub: 'Instant USD₮ ⇄ cNGN swaps',
      cta: 'Open Pay →',
      href: '/pay#pay',
      bg: 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 55%, #dcfce7 100%)',
      accentColor: '#10b981',
      badge: '₦',
    },
    {
      title: 'Task & Booking',
      accent: 'Engine 2.0',
      sub: 'Book verified agents on Celo',
      cta: 'Browse Tasks →',
      href: '/tasks#tasks',
      bg: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 55%, #e0e7ff 100%)',
      accentColor: '#6366f1',
      badge: '✓',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide((s) => (s + 1) % 3);
    }, 4500);
    return () => clearInterval(timer);
  }, []);
  const searchInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    const loadClaimed = async () => {
      try {
        const records = await listAgentRecords();
        if (!mounted || !Array.isArray(records)) return;
        const now = Date.now();
        const mapped = records.map((rec) => {
          const tag = rec.tag || rec.handle || 'agent';
          const createdAt = rec.createdAt ? new Date(rec.createdAt).getTime() : now;
          const isNew = now - createdAt < 24 * 60 * 60 * 1000;
          return {
            id: `claimed-${tag}`,
            name: tag.startsWith('₦') ? tag : `₦${tag}`,
            subtitle: rec.role || 'Claimed NairaTag Agent',
            preview: rec.description ? rec.description.slice(0, 32) : `Agent for ${tag}`,
            time: isNew ? 'New' : 'Recent',
            statusTag: isNew ? 'New' : 'Recent',
            isInstant: Boolean(rec.createdVia === 'instant' || rec.appId),
            color: '#FF2D55',
            verified: Boolean(rec.selfVerified || rec.erc8004TokenId || true),
            badge: tag.replace(/^₦/, '').slice(0, 1).toUpperCase() || '₦',
            messages: [
              {
                id: `c-${tag}-1`,
                role: 'agent',
                text: `${tag} is active on Celo Mainnet. Ready for payments, tasks, and bookings.`,
              },
            ],
          };
        });
        setClaimedAgents(mapped);
      } catch {
        // ignore store read errors
      }
    };
    loadClaimed();
    window.addEventListener('storage', loadClaimed);
    return () => {
      mounted = false;
      window.removeEventListener('storage', loadClaimed);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('nairatag_suite_selected_agent', selectedAgentId);
    } catch { }
  }, [selectedAgentId]);

  useEffect(() => {
    try {
      localStorage.setItem('nairatag_suite_messages', JSON.stringify(customMessages));
    } catch { }
  }, [customMessages]);

  const allAgents = useMemo(() => {
    const combined = [...claimedAgents, ...SUITE_AGENTS];
    return combined.sort((a, b) => {
      const pa = pinnedIds.includes(a.id);
      const pb = pinnedIds.includes(b.id);
      if (pa && !pb) return -1;
      if (!pa && pb) return 1;
      const ua = agentUsage[a.id];
      const ub = agentUsage[b.id];
      if (ua && !ub) return -1;
      if (!ua && ub) return 1;
      if (ua && ub) {
        if (ub.count !== ua.count) return ub.count - ua.count;
        return ub.lastUsed - ua.lastUsed;
      }
      return 0;
    });
  }, [claimedAgents, agentUsage, pinnedIds]);

  const selectedAgent = useMemo(
    () => allAgents.find((a) => a.id === selectedAgentId) || allAgents[0],
    [allAgents, selectedAgentId]
  );

  useEffect(() => {
    let mounted = true;
    if (!selectedAgent?.id) return;
    getCeloAgentFollowState(selectedAgent.id, walletAddress)
      .then((res) => {
        if (!mounted || !res) return;
        setFollowCounts((prev) => ({ ...prev, [selectedAgent.id]: res.followerCount }));
        if (res.following) {
          setFollowedIds((prev) => (prev.includes(selectedAgent.id) ? prev : [...prev, selectedAgent.id]));
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [selectedAgent?.id, walletAddress]);

  const filteredAgents = useMemo(() => {
    if (agentFilter === 'apps') return [];
    let list = allAgents;
    if (agentFilter === 'claimed') {
      list = list.filter((a) => a.id.startsWith('claimed-'));
    } else if (agentFilter === 'instant') {
      list = list.filter((a) => Boolean(a.isInstant));
    } else if (agentFilter === 'verified') {
      list = list.filter((a) => !a.id.startsWith('claimed-') && a.verified);
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.preview.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q)
    );
  }, [allAgents, searchQuery, agentFilter]);

  const activeMessages = useMemo(() => {
    const extra = customMessages[selectedAgent.id] || [];
    return [...selectedAgent.messages, ...extra];
  }, [selectedAgent, customMessages]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, selectedAgentId]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setCustomMessages((prev) => ({
      ...prev,
      [selectedAgent.id]: [...(prev[selectedAgent.id] || []), userMsg],
    }));
    setInputValue('');
    setMentionQuery(null);

    let replyText = `Got it — ${selectedAgent.name} is processing "${trimmed}" on Celo Mainnet.`;
    const userMemoryTag = walletAddress ? `wallet ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'your session';
    const priorHistory = (customMessages[selectedAgent.id] || []).slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    if (selectedAgent.endpointUrl) {
      try {
        const resp = await fetch(selectedAgent.endpointUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            agentTag: selectedAgent.name,
            userWallet: walletAddress || null,
            history: priorHistory,
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data?.reply || data?.message) {
            replyText = data.reply || data.message;
          }
        }
      } catch {
        // Fallback to memory-aware response if external endpoint is unreachable
      }
    } else if (priorHistory.length > 0) {
      replyText = `Remembering ${userMemoryTag} (${priorHistory.length} prior turns): ${selectedAgent.name} received "${trimmed}".`;
    }

    const replyMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'agent',
      text: replyText,
    };

    setCustomMessages((prev) => ({
      ...prev,
      [selectedAgent.id]: [...(prev[selectedAgent.id] || []), replyMsg],
    }));
  };

  return (
    <div className="suite-root" data-suite-theme={suiteTheme}>
      {/* Full-screen 3-Pane Suite */}
      <div className="suite-window">
        {/* Mobile Sidebar Backdrop */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/25 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* LEFT SIDEBAR: Agents Listing */}
        <aside
          className={`suite-sidebar ${mobileView === 'list' ? 'suite-mobile-visible' : 'suite-mobile-hidden'}`}
        >
          {/* Brand Header + App Menu Dropdown */}
          <div className="suite-sidebar-header">
            <div className="suite-traffic-row" style={{ position: 'relative' }}>
              <div className="suite-brand-left">
                <div className="suite-brand-logo" style={{ background: 'transparent', padding: 0, overflow: 'hidden' }}>
                  <img
                    src="/splash-logo.png"
                    alt="NairaTag"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </div>
                <span className="suite-brand-title">NairaTag</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="suite-back-link"
                  style={{ border: 'none', background: menuOpen ? 'rgba(226,232,240,0.7)' : 'transparent', cursor: 'pointer' }}
                  title="Menu"
                >
                  Menu
                  <ChevronDown size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModule({
                      id: 'onboard',
                      href: '/onboard',
                      name: 'Onboard Agent',
                      preview: 'Register & publish an AI agent',
                      color: '#FF2D55',
                      Icon: Plus,
                    });
                    setMobileView('chat');
                  }}
                  className="suite-icon-btn"
                  title="Onboard new agent"
                >
                  <Plus size={16} />
                </button>
              </div>

              {menuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: 6,
                    width: 170,
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    boxShadow: '0 10px 25px rgba(15,23,42,0.1)',
                    padding: 6,
                    zIndex: 50,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  {[
                    { label: 'Home (Suite)', href: '/' },
                    { label: 'Claim ₦Tag', href: '/claim#claim' },
                    { label: 'Pay', href: '/pay#pay' },
                    { label: 'Tasks', href: '/tasks#tasks' },
                    { label: 'Bookings', href: '/bookings#bookings' },
                    { label: 'Agents', href: '/agents#agents' },
                    { label: 'Chat', href: '/chat#chat' },
                    { label: 'Profile', href: '/profile#profile' },
                  ].map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      style={{
                        padding: '7px 10px',
                        borderRadius: 8,
                        fontSize: 12.5,
                        fontWeight: 500,
                        color: '#1e293b',
                        textDecoration: 'none',
                      }}
                    >
                      {item.label}
                    </a>
                  ))}
                  <div style={{ height: 1, background: '#e2e8f0', margin: '4px 0' }} />
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 10px',
                      borderRadius: 8,
                      fontSize: 12.5,
                      fontWeight: 500,
                      color: '#1e293b',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <Bell size={14} />
                    <span>Notifications</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSuiteTheme((t) => (t === 'dark' ? 'light' : 'dark'));
                      setMenuOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 10px',
                      borderRadius: 8,
                      fontSize: 12.5,
                      fontWeight: 500,
                      color: '#1e293b',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {suiteTheme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                    <span>{suiteTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Search Input + Filter/Sort Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }}>
              <div className="suite-search-wrap" style={{ flex: 1, minWidth: 0 }}>
                <Search size={14} className="suite-search-icon" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search agents..."
                  className="suite-search-input"
                  style={{ paddingRight: 36 }}
                />
                <kbd className="suite-search-kbd">⌘K</kbd>
              </div>
              <button
                type="button"
                onClick={() => setFilterOpen((v) => !v)}
                className="suite-icon-btn"
                title="Filter & sort agents"
                style={{
                  border: '1px solid #e2e8f0',
                  background: agentFilter !== 'all' ? '#ffeff2' : '#ffffff',
                  color: agentFilter !== 'all' ? '#ff2d55' : '#64748b',
                  borderRadius: 10,
                  width: 32,
                  height: 32,
                  flexShrink: 0,
                }}
              >
                <SlidersHorizontal size={14} />
              </button>

              {filterOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: 6,
                    width: 150,
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    boxShadow: '0 10px 25px rgba(15,23,42,0.1)',
                    padding: 6,
                    zIndex: 50,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  {[
                    { id: 'all', label: 'All Agents' },
                    { id: 'instant', label: 'Instant Agents' },
                    { id: 'claimed', label: 'Claimed ₦Tags' },
                    { id: 'verified', label: 'Verified Bots' },
                    { id: 'apps', label: 'App Modules' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAgentFilter(opt.id);
                        setFilterOpen(false);
                      }}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: agentFilter === opt.id ? 700 : 500,
                        color: agentFilter === opt.id ? '#ff2d55' : '#1e293b',
                        background: agentFilter === opt.id ? '#ffeff2' : 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Agent Rows */}
          <div className="suite-agent-list">
            {/* Mobile Promo Banner + Section Header */}
            <div className="suite-mobile-only" style={{ padding: '4px 4px 10px' }}>
              <div
                style={{
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, #ffe4ea 0%, #fff0f3 100%)',
                  border: '1px solid rgba(254, 205, 211, 0.7)',
                  padding: '14px 16px',
                  marginBottom: 12,
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2, color: '#0f172a' }}>
                  Your tag is <span style={{ color: '#ff2d55' }}>your agent</span>
                </div>
                <div style={{ fontSize: 11.5, color: '#475569', marginTop: 4 }}>
                  Give every Nigerian an AI agent
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Your Agents</span>
              </div>
            </div>
            {filteredAgents.map((agent) => {
              const isActive = agent.id === selectedAgentId;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => {
                    recordUsage(agent.id);
                    setActiveModule(null);
                    setSelectedAgentId(agent.id);
                    setMobileView('chat');
                    setMobileSidebarOpen(false);
                  }}
                  className={`suite-agent-row ${!activeModule && isActive ? 'suite-agent-row--active' : ''}`}
                >
                  <span
                    onClick={(e) => {
                      if (window.innerWidth < 1024) {
                        e.stopPropagation();
                        setProfileModalAgent(agent);
                      }
                    }}
                    style={{ display: 'inline-flex', flexShrink: 0 }}
                    title="View agent profile"
                  >
                    <AgentAvatar agent={agent} size="md" />
                  </span>
                  <div className="suite-agent-row-body">
                    <div className="suite-agent-row-top">
                      <span className="suite-agent-name" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <span>{agent.name}</span>
                        <img src="/verified-badge.png" alt="Verified" style={{ width: 14, height: 14, flexShrink: 0, objectFit: 'contain' }} />
                      </span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        {agent.isInstant && (
                          <span
                            style={{
                              fontSize: 9.5,
                              fontWeight: 700,
                              padding: '1px 6px',
                              borderRadius: 9999,
                              background: '#eef2ff',
                              color: '#4f46e5',
                              flexShrink: 0,
                            }}
                          >
                            Instant
                          </span>
                        )}
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => togglePin(e, agent.id)}
                          title={pinnedIds.includes(agent.id) ? 'Unpin agent' : 'Pin agent'}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            color: pinnedIds.includes(agent.id) ? '#ff2d55' : '#94a3b8',
                            opacity: pinnedIds.includes(agent.id) ? 1 : 0.45,
                            cursor: 'pointer',
                          }}
                        >
                          <Pin size={12} />
                        </span>
                        {agent.statusTag ? (
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: '1px 6px',
                              borderRadius: 9999,
                              background: agent.statusTag === 'New' ? '#ffe4ea' : '#e0f2fe',
                              color: agent.statusTag === 'New' ? '#ff2d55' : '#0284c7',
                              flexShrink: 0,
                            }}
                          >
                            {agent.statusTag}
                          </span>
                        ) : (
                          <span className="suite-agent-time">{agent.time}</span>
                        )}
                      </div>
                    </div>
                    <p className="suite-agent-preview">{agent.preview}</p>
                  </div>
                </button>
              );
            })}

            {[
              { id: 'instant', href: '/instant', name: 'Instant Agents', preview: 'Embeddable agent widget', color: '#4F46E5', Icon: Rocket },
              { id: 'claim', href: '/claim#claim', name: 'Claim ₦Tag', preview: 'Mint onchain identity', color: '#FF2D55', Icon: Sparkles },
              { id: 'pay', href: '/pay#pay', name: 'Pay', preview: 'Send & swap USD₮ ⇄ cNGN', color: '#10B981', Icon: Wallet },
              { id: 'tasks', href: '/tasks#tasks', name: 'Tasks', preview: 'Bounties & tasks', color: '#6366F1', Icon: CheckSquare },
              { id: 'bookings', href: '/bookings#bookings', name: 'Bookings', preview: 'Schedule services', color: '#F59E0B', Icon: Calendar },
              { id: 'agents', href: '/agents#agents', name: 'Agents', preview: 'Discover agents', color: '#0EA5E9', Icon: Bot },
              { id: 'chat', href: '/chat#chat', name: 'Chat', preview: 'Wallet assistant', color: '#EC4899', Icon: MessageSquare },
            ].map((item) => {
              const NavIcon = item.Icon;
              const isModuleActive = activeModule?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveModule(item);
                    setMobileView('chat');
                    setMobileSidebarOpen(false);
                  }}
                  className={`suite-agent-row ${isModuleActive ? 'suite-agent-row--active' : ''}`}
                >
                  <div className="suite-avatar suite-avatar--md" style={{ backgroundColor: item.color }}>
                    <NavIcon size={16} />
                  </div>
                  <div className="suite-agent-row-body">
                    <div className="suite-agent-row-top">
                      <span className="suite-agent-name">{item.name}</span>
                      <span className="suite-agent-time">App</span>
                    </div>
                    <p className="suite-agent-preview">{item.preview}</p>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowRightPanel(true)}
              className="suite-agent-row"
            >
              <div className="suite-avatar suite-avatar--md" style={{ backgroundColor: '#e2e8f0', color: '#475569' }}>
                <LayoutGrid size={16} />
              </div>
              <div className="suite-agent-row-body">
                <div className="suite-agent-name">More Agents</div>
                <p className="suite-agent-preview">Explore the full suite →</p>
              </div>
            </button>
          </div>

          {/* Sidebar Footer */}
          <div className="suite-sidebar-footer">
            <button
              type="button"
              onClick={() => {
                setActiveModule({
                  id: 'profile',
                  href: '/profile#profile',
                  name: 'Profile',
                  preview: 'Sign in to view your profile & wallet',
                  color: '#0F172A',
                  Icon: User,
                });
                setMobileSidebarOpen(false);
              }}
              className="suite-user-row"
              style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left' }}
              title="Sign in"
            >
              <div className="suite-user-avatar">
                <User size={14} />
              </div>
              <span className="suite-user-name">Sign in</span>
            </button>
          </div>
        </aside>

        {/* CENTER PANE: Active Agent Chat or Embedded Module */}
        <main className={`suite-main ${mobileView === 'chat' ? 'suite-mobile-visible' : 'suite-mobile-hidden'}`}>
          {activeModule ? (
            <>
              <header className="suite-chat-header">
                <div className="suite-chat-header-left">
                  <button
                    type="button"
                    onClick={() => setMobileView('list')}
                    className="suite-icon-btn suite-mobile-menu-btn"
                    aria-label="Back to agents"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div className="suite-avatar suite-avatar--md" style={{ backgroundColor: activeModule.color }}>
                    <activeModule.Icon size={16} />
                  </div>
                  <div>
                    <div className="suite-chat-title-row">
                      <h1 className="suite-chat-title">{activeModule.name}</h1>
                      <img src="/verified-badge.png" alt="Verified" style={{ width: 16, height: 16, flexShrink: 0, objectFit: 'contain' }} />
                    </div>
                    <p className="suite-chat-subtitle">{activeModule.preview}</p>
                  </div>
                </div>
                <div className="suite-chat-actions">
                  <button
                    type="button"
                    onClick={() => setShowRightPanel((v) => !v)}
                    className="suite-icon-btn"
                    title="Toggle Agent Suites panel"
                  >
                    <Monitor size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule(null)}
                    className="suite-icon-btn"
                    title="Back to agent chat"
                  >
                    <X size={16} />
                  </button>
                </div>
              </header>
              <iframe
                src={activeModule.href}
                title={activeModule.name}
                style={{ flex: 1, width: '100%', height: '100%', border: 'none' }}
              />
            </>
          ) : (
            <>
              {/* Chat Header */}
              <header className="suite-chat-header">
                <div className="suite-chat-header-left">
                  <button
                    type="button"
                    onClick={() => setMobileView('list')}
                    className="suite-icon-btn suite-mobile-menu-btn"
                    aria-label="Back to agents"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <AgentAvatar agent={selectedAgent} size="md" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="suite-chat-title-row">
                      <h1 className="suite-chat-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedAgent.name}
                      </h1>
                      {selectedAgent.verified && (
                        <img src="/verified-badge.png" alt="Verified" style={{ width: 15, height: 15, flexShrink: 0, objectFit: 'contain' }} />
                      )}
                    </div>
                    <p className="suite-chat-subtitle" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {selectedAgent.subtitle}
                    </p>
                  </div>
                </div>

                <div className="suite-chat-actions">
                  <button
                    type="button"
                    onClick={() => setMobileHistoryOpen(true)}
                    className="suite-icon-btn suite-mobile-only-flex"
                    title="Chat History"
                  >
                    <History size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRightPanel((v) => !v)}
                    className="suite-icon-btn suite-desktop-only"
                    title="Toggle Agent Suites panel"
                  >
                    <Monitor size={16} />
                  </button>
                  <button type="button" className="suite-icon-btn suite-desktop-only" title="Expand">
                    <Maximize2 size={16} />
                  </button>
                  <button type="button" className="suite-icon-btn suite-desktop-only" title="Share">
                    <Share2 size={16} />
                  </button>
                  <button type="button" className="suite-icon-btn suite-desktop-only" title="Settings">
                    <Settings size={16} />
                  </button>
                  <a href="/" className="suite-icon-btn suite-desktop-only" title="Close suite">
                    <X size={16} />
                  </a>
                </div>
              </header>

              {/* Chat Transcript */}
              <div className="suite-transcript">
                <div className="suite-timestamp">{selectedAgent.time}</div>

                {activeMessages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="suite-msg-user-wrap">
                        <div className="suite-msg-user">{msg.text}</div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="suite-msg-agent-wrap">
                      <AgentAvatar agent={selectedAgent} size="sm" />
                      <div className="suite-msg-agent-col">
                        <div className="suite-msg-agent">
                          <p>{msg.text}</p>

                          {msg.attachment && (
                            <div className="suite-attachment">
                              <div className="suite-attachment-left">
                                <div className="suite-attachment-icon">
                                  <FileText size={16} />
                                </div>
                                <div>
                                  <div className="suite-attachment-name">{msg.attachment.name}</div>
                                  <div className="suite-attachment-meta">{msg.attachment.meta}</div>
                                </div>
                              </div>
                              <button type="button" className="suite-icon-btn" title="Download">
                                <Download size={15} />
                              </button>
                            </div>
                          )}

                          {msg.checklist && (
                            <ul className="suite-checklist">
                              {msg.checklist.map((item) => (
                                <li key={item}>
                                  <CheckCircle2 size={15} color="#10b981" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {msg.cta && (
                          <div>
                            <button
                              type="button"
                              onClick={() => setShowRightPanel(true)}
                              className="suite-cta-btn"
                            >
                              <Sparkles size={14} color="#ff2d55" />
                              {msg.cta}
                              <ChevronRight size={14} color="#94a3b8" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Composer with ₦ / @ Agent Tagging */}
              <div className="suite-composer-wrap" style={{ position: 'relative' }}>
                {mentionQuery !== null && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '100%',
                      left: 24,
                      right: 24,
                      marginBottom: 8,
                      maxHeight: 220,
                      overflowY: 'auto',
                      borderRadius: 14,
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      boxShadow: '0 12px 30px rgba(15,23,42,0.12)',
                      padding: 6,
                      zIndex: 40,
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', padding: '4px 8px' }}>
                      Tag an agent (₦)
                    </div>
                    {allAgents
                      .filter((a) =>
                        a.name.toLowerCase().includes(mentionQuery.toLowerCase())
                      )
                      .slice(0, 6)
                      .map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            const tag = a.name.startsWith('₦') ? a.name : `₦${a.name.replace(/\s+/g, '')}`;
                            setInputValue((prev) => prev.replace(/[₦@][^\s]*$/, `${tag} `));
                            setMentionQuery(null);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            width: '100%',
                            padding: '6px 8px',
                            borderRadius: 10,
                            border: 'none',
                            background: 'transparent',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <AgentAvatar agent={a} size="sm" />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0f172a' }}>{a.name}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{a.subtitle}</div>
                          </div>
                          <img src="/verified-badge.png" alt="Verified" style={{ width: 13, height: 13 }} />
                        </button>
                      ))}
                  </div>
                )}
                <form onSubmit={handleSend} className="suite-composer">
                  <button
                    type="button"
                    onClick={() => {
                      setInputValue((prev) => `${prev}₦`);
                      setMentionQuery('');
                    }}
                    className="suite-composer-plus"
                    title="Tag an agent (₦)"
                  >
                    <span style={{ fontWeight: 800, fontSize: 13 }}>₦</span>
                  </button>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInputValue(val);
                      const match = val.match(/[₦@]([^\s]*)$/);
                      setMentionQuery(match ? match[1] : null);
                    }}
                    placeholder={`Message ${selectedAgent.name} (type ₦ to tag an agent)...`}
                    className="suite-composer-input"
                  />
                  <button type="submit" className="suite-composer-send" title="Send message">
                    <ArrowUp size={16} />
                  </button>
                </form>
              </div>
            </>
          )}
        </main>

        {/* RIGHT PANE: Selected Agent Profile & Details */}
        {showRightPanel && (
          <aside className={`suite-right ${mobileView === 'suites' ? 'suite-mobile-visible' : 'suite-mobile-hidden'}`}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Profile Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <AgentAvatar agent={selectedAgent} size="lg" />
                  <span
                    style={{
                      position: 'absolute',
                      right: -2,
                      bottom: -2,
                      width: 12,
                      height: 12,
                      borderRadius: 9999,
                      background: '#22c55e',
                      border: '2px solid #ffffff',
                    }}
                  />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                      {selectedAgent.name}
                    </span>
                    <img
                      src="/verified-badge.png"
                      alt="Verified"
                      style={{ width: 15, height: 15, objectFit: 'contain' }}
                    />
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 2, lineHeight: 1.35 }}>
                    {selectedAgent.subtitle}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(`https://nairatag.ng/${selectedAgent.name.replace(/^₦/, '')}`)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 8px',
                        borderRadius: 8,
                        border: '1px solid #e2e8f0',
                        background: '#ffffff',
                        fontSize: 11,
                        color: '#475569',
                        cursor: 'pointer',
                      }}
                      title="Copy agent link"
                    >
                      <LinkIcon size={11} />
                      <span>nairatag.ng/{selectedAgent.name.replace(/^₦/, '')}</span>
                      <Copy size={11} color="#94a3b8" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFollow(selectedAgent)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '3px 10px',
                        borderRadius: 9999,
                        border: followedIds.includes(selectedAgent.id) ? '1px solid #e2e8f0' : 'none',
                        background: followedIds.includes(selectedAgent.id) ? '#ffffff' : '#ff2d55',
                        color: followedIds.includes(selectedAgent.id) ? '#0f172a' : '#ffffff',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {followedIds.includes(selectedAgent.id) ? 'Following' : '+ Follow'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 4-Column Interactive Stats Tabs */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  borderRadius: 14,
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  padding: 4,
                  gap: 4,
                  textAlign: 'center',
                }}
              >
                {[
                  { id: 'tasks', value: String(selectedAgent.tasksCount ?? 0), label: 'Tasks' },
                  { id: 'history', value: String((customMessages[selectedAgent.id]?.length || 0) + (selectedAgent.messages?.length || 0)), label: 'History' },
                  { id: 'users', value: String(followCounts[selectedAgent.id] ?? selectedAgent.usersCount ?? 0), label: 'Users' },
                  { id: 'rating', value: `★ ${selectedAgent.rating ?? '0.0'}`, label: 'Rating' },
                ].map((stat) => {
                  const isActive = activeStatTab === stat.id;
                  return (
                    <button
                      key={stat.id}
                      type="button"
                      onClick={() => setActiveStatTab(stat.id)}
                      style={{
                        border: 'none',
                        borderRadius: 10,
                        padding: '8px 4px',
                        background: isActive ? '#ffeff2' : 'transparent',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease',
                      }}
                    >
                      <div style={{ fontSize: 13.5, fontWeight: 800, color: isActive ? '#ff2d55' : '#0f172a' }}>
                        {stat.value}
                      </div>
                      <div style={{ fontSize: 10.5, color: isActive ? '#ff2d55' : '#64748b', fontWeight: isActive ? 600 : 400 }}>
                        {stat.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Users List or Chat History when stat tab is active */}
              {activeStatTab === 'history' ? (
                <div
                  style={{
                    borderRadius: 14,
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
                      History
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModule(null);
                        setMobileView('chat');
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#ff2d55',
                        cursor: 'pointer',
                      }}
                    >
                      Open Chat →
                    </button>
                  </div>
                  {walletAddress && (
                    <div style={{ fontSize: 11, color: '#475569', padding: '5px 8px', borderRadius: 8, background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                      Linked Identity: <strong>{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</strong>
                    </div>
                  )}
                  <div className="suite-history-list" style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 240, overflowY: 'auto' }}>
                    {activeMessages.slice(-6).map((m) => (
                      <div
                        key={m.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '6px 8px',
                          borderRadius: 10,
                          background: '#f8fafc',
                          border: '1px solid #f1f5f9',
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: 9999,
                            background: m.role === 'user' ? '#111827' : '#ff2d55',
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#475569' }}>
                            {m.role === 'user' ? 'You' : selectedAgent.name}
                          </div>
                          <div style={{ fontSize: 11.5, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {m.text}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : activeStatTab === 'users' ? (
                <div
                  style={{
                    borderRadius: 14,
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0f172a', padding: '0 2px' }}>
                    Active Users ({selectedAgent.usersCount || '1.4k'})
                  </div>
                  {[
                    { handle: '₦segun', role: 'Verified Owner', color: '#FF2D55' },
                    { handle: '₦ada_celo', role: 'Daily Sender', color: '#7C5CFC' },
                    { handle: '₦tunde_fx', role: 'Corridor Trader', color: '#10B981' },
                    { handle: '₦kemi_dev', role: 'Task Creator', color: '#2563EB' },
                  ].map((u) => (
                    <div
                      key={u.handle}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '4px 2px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 9999,
                            background: u.color,
                            color: '#ffffff',
                            fontSize: 11,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {u.handle.replace(/^₦/, '').slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a' }}>{u.handle}</div>
                          <div style={{ fontSize: 10.5, color: '#64748b' }}>{u.role}</div>
                        </div>
                      </div>
                      <img src="/verified-badge.png" alt="Verified" style={{ width: 13, height: 13 }} />
                    </div>
                  ))}
                </div>
              ) : (
                /* Action Rows */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  { id: 'chat', title: 'Chat with agent', sub: 'Start a conversation', Icon: MessageSquare, highlight: true, action: () => { setActiveModule(null); setMobileView('chat'); } },
                  { id: 'cap', title: 'Capabilities', sub: 'What this agent can do', Icon: Zap, action: () => { setActiveModule({ id: 'agents', href: '/agents#agents', name: 'Agents', preview: 'Capabilities', color: '#0EA5E9', Icon: Bot }); setMobileView('chat'); } },
                  { id: 'tasks', title: 'Tasks', sub: 'Agent activities and requests', Icon: CheckSquare, action: () => { setActiveModule({ id: 'tasks', href: '/tasks#tasks', name: 'Tasks', preview: 'Bounties & tasks', color: '#6366F1', Icon: CheckSquare }); setMobileView('chat'); } },
                  { id: 'wallet', title: 'Wallet', sub: 'Agent payment identity', Icon: Wallet, action: () => { setActiveModule({ id: 'pay', href: '/pay#pay', name: 'Pay', preview: 'Send & swap USD₮ ⇄ cNGN', color: '#10B981', Icon: Wallet }); setMobileView('chat'); } },
                  { id: 'conn', title: 'Connections', sub: 'Other agents and services', Icon: Users, action: () => { setActiveModule({ id: 'bookings', href: '/bookings#bookings', name: 'Bookings', preview: 'Schedule services', color: '#F59E0B', Icon: Calendar }); setMobileView('chat'); } },
                  { id: 'act', title: 'Activity', sub: 'History and transactions', Icon: BarChart2, action: () => { setActiveModule({ id: 'profile', href: '/profile#profile', name: 'Profile', preview: 'Activity', color: '#0F172A', Icon: User }); setMobileView('chat'); } },
                  ...(selectedAgent.id.startsWith('claimed-')
                    ? [
                        { id: 'configurator', title: 'Configurator', sub: 'Configure your Instant Agent', Icon: Rocket, action: () => { setActiveModule({ id: 'instant', href: '/instant', name: 'Instant Agents', preview: 'Developer Agent Studio', color: '#4F46E5', Icon: Rocket }); setMobileView('chat'); } },
                        { id: 'manage', title: 'Manage agent', sub: 'Settings, permissions & more', Icon: Settings, action: () => { setActiveModule({ id: 'agents', href: '/agents#agents', name: 'Manage Agent', preview: 'Settings & permissions', color: '#0EA5E9', Icon: Settings }); setMobileView('chat'); } },
                      ]
                    : []),
                ].map((row) => {
                  const RIcon = row.Icon;
                  return (
                    <button
                      key={row.id}
                      type="button"
                      onClick={row.action}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: 12,
                        border: 'none',
                        background: row.highlight ? '#ffeff2' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 10,
                          background: row.highlight ? '#ff2d55' : '#f1f5f9',
                          color: row.highlight ? '#ffffff' : '#334155',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <RIcon size={15} />
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{row.title}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{row.sub}</div>
                      </div>
                      <ChevronRight size={15} color="#94a3b8" />
                    </button>
                  );
                })}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Mobile History Slide-in Drawer */}
      {mobileHistoryOpen && (
        <div
          onClick={() => setMobileHistoryOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 65,
            background: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '84%',
              maxWidth: 320,
              height: '100%',
              background: '#ffffff',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              boxShadow: '-12px 0 32px rgba(15, 23, 42, 0.16)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>History</span>
              <button type="button" onClick={() => setMobileHistoryOpen(false)} className="suite-icon-btn" aria-label="Close history">
                <X size={16} />
              </button>
            </div>
            <div className="suite-history-list" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeMessages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: '#f8fafc',
                    border: '1px solid #f1f5f9',
                  }}
                >
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', marginBottom: 2 }}>
                    {m.role === 'user' ? 'You' : selectedAgent.name}
                  </div>
                  <div style={{ fontSize: 12, color: '#0f172a', lineHeight: 1.4 }}>{m.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Agent Profile Slide-in Drawer */}
      {profileModalAgent && (
        <div
          onClick={() => setProfileModalAgent(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            background: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '86%',
              maxWidth: 340,
              height: '100%',
              background: '#ffffff',
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              overflowY: 'auto',
              boxShadow: '-12px 0 32px rgba(15, 23, 42, 0.18)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <AgentAvatar agent={profileModalAgent} size="lg" />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                      {profileModalAgent.name}
                    </span>
                    <img src="/verified-badge.png" alt="Verified" style={{ width: 15, height: 15 }} />
                  </div>
                  <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                    {profileModalAgent.subtitle}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalAgent(null)}
                className="suite-icon-btn"
                aria-label="Close profile"
              >
                <X size={16} />
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 8,
                marginTop: 16,
                paddingTop: 14,
                borderTop: '1px solid #f1f5f9',
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Earnings</div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#10b981' }}>
                  {profileModalAgent.earnings || '₦245,000'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Tasks</div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                  {profileModalAgent.tasksCount || '142'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Rating</div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                  {profileModalAgent.rating || '4.9 ★'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                recordUsage(profileModalAgent.id);
                setActiveModule(null);
                setSelectedAgentId(profileModalAgent.id);
                setProfileModalAgent(null);
                setMobileView('chat');
              }}
              style={{
                marginTop: 16,
                width: '100%',
                borderRadius: 12,
                border: 'none',
                background: '#ff2d55',
                color: '#ffffff',
                padding: '10px 14px',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Message {profileModalAgent.name}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar (< 1024px) */}
      {mobileView !== 'chat' && (
        <nav className="suite-mobile-tabs" aria-label="Mobile Navigation">
          <button
            type="button"
            onClick={() => setMobileView('list')}
            className={`suite-mobile-tab-btn ${mobileView === 'list' ? 'suite-mobile-tab-btn--active' : ''}`}
          >
            <MessageSquare size={18} />
            <span>Chat</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('suites')}
            className={`suite-mobile-tab-btn ${mobileView === 'suites' ? 'suite-mobile-tab-btn--active' : ''}`}
          >
            <LayoutGrid size={18} />
            <span>Agents</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveModule({ id: 'tasks', href: '/tasks#tasks', name: 'Tasks', preview: 'Bounties & tasks', color: '#6366F1', Icon: CheckSquare });
              setMobileView('chat');
            }}
            className="suite-mobile-tab-btn"
          >
            <CheckSquare size={18} />
            <span>Tasks</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveModule({ id: 'profile', href: '/profile#profile', name: 'Profile', preview: 'Sign in to view your profile & wallet', color: '#0F172A', Icon: User });
              setMobileView('chat');
            }}
            className="suite-mobile-tab-btn"
          >
            <User size={18} />
            <span>Me</span>
          </button>
        </nav>
      )}
    </div>
  );
}
