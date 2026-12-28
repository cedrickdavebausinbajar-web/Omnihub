import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Menu, Search, Edit3, Phone, Video, MoreVertical, Info, Pin, VolumeX,
  Check, CheckCheck, Smile, Paperclip, Mic, Send, X, Reply, Forward, Copy,
  Trash2, Edit2, Plus, Image as ImageIcon, FileText, BarChart2, Link as LinkIcon,
  Users, Bookmark, Settings, Moon, Sun, ArrowLeft, Play, Pause, BadgeCheck,
  Megaphone, Bell, BellOff, Download, PhoneOff, MicOff, VideoOff,
  Archive, MapPin, UserPlus, CheckSquare, Square, Monitor, Volume2,
  Bold, Italic, Code, EyeOff, PhoneCall, PhoneIncoming, PhoneOutgoing, Clock,
  Globe, Heart, MessageCircle, Repeat2, Camera, User, Newspaper, Lock
} from 'lucide-react';

// --- Storage & Utility Helpers ---
const STORAGE_KEY = 'telegram_web_clone_v5_deepfix';

const safeLoadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

const safeSaveState = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.name || 'QuotaExceededError' };
  }
};

const formatTime = (date) => {
  const d = new Date(date);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
};

const formatDateDivider = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'long', day: 'numeric' });
};

const formatTimer = (sec) => {
  const safe = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const generateId = () => Math.random().toString(36).substring(2, 10);

const EMOJI_REACTIONS = ['👍', '❤️', '🔥', '😂', '😮', '👏'];
const EMOJI_PICKER = [
  '😀','😂','🥰','😎','🤔','😭','🔥','✨','❤️','👍','👎','🎉','🚀','💯','🙌','🙏',
  '👀','💡','⚡','🎯','💻','☕','🌟','🥳','🤩','😅','😊','🤝','💬','📌','😍','👏'
];
const STICKERS = [
  { id: 's1', emoji: '🚀', label: 'Launch!' },
  { id: 's2', emoji: '🎉', label: 'Celebrate' },
  { id: 's3', emoji: '☕', label: 'Coffee' },
  { id: 's4', emoji: '🔥', label: 'Awesome' },
  { id: 's5', emoji: '👍', label: 'Agreed' },
  { id: 's6', emoji: '💡', label: 'Idea!' },
  { id: 's7', emoji: '❤️', label: 'Love it' },
  { id: 's8', emoji: '🙌', label: 'Cheers' },
  { id: 's9', emoji: '✨', label: 'Sparkle' },
];
const GIF_CARDS = [
  { id: 'g1', title: 'Good Morning', bg: 'from-amber-400 to-orange-500', emoji: '☀️' },
  { id: 'g2', title: 'Mind Blown', bg: 'from-purple-500 to-indigo-600', emoji: '🤯' },
  { id: 'g3', title: 'High Five!', bg: 'from-emerald-400 to-teal-600', emoji: '🙌' },
  { id: 'g4', title: 'On My Way', bg: 'from-sky-400 to-blue-600', emoji: '🏃' },
];

// --- Rich Text Formatter ---
function RichText({ text, isOwn, isDark }) {
  const [revealedSpoilers, setRevealedSpoilers] = useState({});
  if (!text) return null;

  const parts = String(text).split(/(\|\|[^|]+\|\||`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|https?:\/\/[^\s]+)/g);
  return (
    <span className="whitespace-pre-wrap break-words">
      {parts.map((part, i) => {
        if (part.startsWith('||') && part.endsWith('||')) {
          const isOpen = revealedSpoilers[i];
          return (
            <span
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                setRevealedSpoilers((p) => ({ ...p, [i]: !p[i] }));
              }}
              title="Click to reveal spoiler"
              className={`px-1 rounded cursor-pointer transition ${
                isOpen
                  ? 'bg-transparent'
                  : isDark
                  ? 'bg-[#3e546a] text-transparent select-none'
                  : 'bg-gray-400/60 text-transparent select-none'
              }`}
            >
              {part.slice(2, -2)}
            </span>
          );
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={i}
              className={`px-1.5 py-0.5 rounded text-[13px] font-mono ${
                isDark ? 'bg-black/30 text-sky-300' : isOwn ? 'bg-emerald-200/70 text-gray-900' : 'bg-gray-200 text-pink-600'
              }`}
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={i} className="italic">{part.slice(1, -1)}</em>;
        }
        if (part.startsWith('~~') && part.endsWith('~~')) {
          return <del key={i} className="line-through opacity-75">{part.slice(2, -2)}</del>;
        }
        if (part.match(/^https?:\/\//)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline hover:opacity-80 ${isDark ? 'text-sky-300' : 'text-[#3390ec]'}`}
              onClick={(e) => e.stopPropagation()}
            >
              {part}
            </a>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </span>
  );
}

// --- Seed Data (100% Human - ZERO Bots) ---
const now = Date.now();
const min = 60 * 1000;
const hr = 60 * min;
const day = 24 * hr;

const INITIAL_PROFILE = {
  name: 'Alex Morgan',
  username: '@alex_morgan',
  phone: '+1 (555) 234-8910',
  bio: 'Designer & Frontend Engineer • Building clean interfaces.',
  initials: 'AM',
  avatarColor: 'from-sky-400 to-blue-600',
  avatarUrl: null,
  bannerUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80',
  privacy: 'public',
};

const PRESET_BANNERS = [
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
];

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
];

const INITIAL_CONTACTS = [
  { id: 'c1', name: 'Alice Chen', username: '@alice_chen', phone: '+1 (555) 101-2020', initials: 'AC', color: 'from-rose-400 to-pink-600', online: true },
  { id: 'c2', name: 'Marcus Rivera', username: '@mrivera', phone: '+1 (555) 303-4040', initials: 'MR', color: 'from-amber-400 to-orange-600', online: false },
  { id: 'c3', name: 'Priya Nair', username: '@priyanair', phone: '+1 (555) 505-6060', initials: 'PN', color: 'from-emerald-400 to-teal-600', online: true },
  { id: 'c4', name: 'Lucas Weber', username: '@lweber', phone: '+1 (555) 707-8080', initials: 'LW', color: 'from-indigo-400 to-blue-600', online: true },
  { id: 'c5', name: 'Sofia Rossi', username: '@sofia_r', phone: '+1 (555) 909-1111', initials: 'SR', color: 'from-violet-400 to-purple-600', online: false },
];

const INITIAL_CALLS = [
  { id: 'call-1', name: 'Alice Chen', initials: 'AC', color: 'from-rose-400 to-pink-600', type: 'voice', direction: 'incoming', time: now - 3 * hr, duration: '12:41' },
  { id: 'call-2', name: 'Marcus Rivera', initials: 'MR', color: 'from-amber-400 to-orange-600', type: 'video', direction: 'outgoing', time: now - 1 * day, duration: '06:15' },
];

const INITIAL_CHATS = [
  {
    id: 'saved',
    type: 'saved',
    name: 'Saved Messages',
    username: 'Cloud Storage',
    avatarColor: 'from-sky-400 to-blue-600',
    initials: 'SM',
    bio: 'Save notes, links, files, and voice memos here.',
    online: true,
    pinned: true,
    muted: false,
    archived: false,
    unreadCount: 0,
    folder: ['personal'],
    pinnedMessageId: 'sm-1',
    messages: [
      { id: 'sm-1', sender: 'me', senderName: 'You', type: 'text', text: '**Design Inspiration:** https://dribbble.com', timestamp: now - 2 * day, status: 'read' },
      { id: 'sm-2', sender: 'me', senderName: 'You', type: 'text', text: 'Note: Finalize typography scale before Friday. ||Remember dark mode contrast!||', timestamp: now - 5 * hr, status: 'read' },
    ],
  },
  {
    id: 'alice',
    type: 'personal',
    name: 'Alice Chen',
    username: '@alice_chen',
    phone: '+1 (555) 101-2020',
    avatarColor: 'from-rose-400 to-pink-600',
    initials: 'AC',
    bio: 'Product Designer • Coffee enthusiast',
    online: true,
    pinned: true,
    muted: false,
    archived: false,
    unreadCount: 1,
    folder: ['personal', 'work'],
    messages: [
      { id: 'a-1', sender: 'them', senderName: 'Alice Chen', type: 'text', text: 'Hey! Did you get a chance to review the updated dark theme palette?', timestamp: now - 2 * hr, status: 'read' },
      { id: 'a-2', sender: 'me', senderName: 'You', type: 'text', text: 'Yes! The `#17212b` sidebar with `#0e1621` canvas looks super clean.', timestamp: now - 110 * min, status: 'read', reactions: { '🔥': 1 } },
      { id: 'a-3', sender: 'them', senderName: 'Alice Chen', type: 'voice', duration: 14, waveform: [25, 45, 70, 55, 80, 40, 65, 90, 50, 30, 60, 75, 45, 35, 55, 85, 60, 40, 25, 50, 35, 20], timestamp: now - 30 * min, status: 'read' },
      { id: 'a-4', sender: 'them', senderName: 'Alice Chen', type: 'text', text: 'Let me know when you are free for a quick call.', timestamp: now - 8 * min, status: 'read' },
    ],
  },
  {
    id: 'team',
    type: 'group',
    name: 'Design & Dev Crew',
    username: '@design_dev_crew',
    avatarColor: 'from-emerald-400 to-teal-600',
    initials: 'DD',
    bio: 'Shipping clean interfaces together.',
    memberCount: 5,
    onlineCount: 3,
    pinned: false,
    muted: false,
    archived: false,
    unreadCount: 2,
    folder: ['work'],
    members: [
      { name: 'You', role: 'Owner', online: true, initials: 'AM', color: 'from-sky-400 to-blue-600' },
      { name: 'Alice Chen', role: 'Admin', online: true, initials: 'AC', color: 'from-rose-400 to-pink-600' },
      { name: 'Lucas Weber', role: 'Member', online: true, initials: 'LW', color: 'from-indigo-400 to-blue-600' },
      { name: 'Priya Nair', role: 'Member', online: true, initials: 'PN', color: 'from-emerald-400 to-teal-600' },
      { name: 'Marcus Rivera', role: 'Member', online: false, initials: 'MR', color: 'from-amber-400 to-orange-600' },
    ],
    messages: [
      { id: 't-1', sender: 'them', senderName: 'Lucas Weber', senderColor: 'text-indigo-400', type: 'text', text: 'Quick vote for Friday standup time:', timestamp: now - 4 * hr, status: 'read' },
      {
        id: 't-2',
        sender: 'them',
        senderName: 'Lucas Weber',
        senderColor: 'text-indigo-400',
        type: 'poll',
        question: 'Best time for our Friday design sync?',
        options: [
          { id: 'p1', text: '10:00 AM', votes: 3 },
          { id: 'p2', text: '2:00 PM', votes: 2 },
          { id: 'p3', text: 'Async update', votes: 1 },
        ],
        userVotedOptionId: null,
        anonymous: true,
        multipleChoice: false,
        timestamp: now - 3 * hr,
        status: 'read',
      },
      { id: 't-3', sender: 'them', senderName: 'Priya Nair', senderColor: 'text-emerald-400', type: 'text', text: 'Uploaded the latest Figma tokens in our shared folder!', timestamp: now - 45 * min, status: 'read' },
    ],
  },
  {
    id: 'channel-ui',
    type: 'channel',
    name: 'UI Craft Daily',
    username: '@uicraft_daily',
    avatarColor: 'from-violet-500 to-purple-600',
    initials: 'UI',
    bio: 'Daily notes on typography, spacing, and interaction design.',
    subscriberCount: 14280,
    verified: true,
    pinned: false,
    muted: true,
    archived: false,
    unreadCount: 0,
    folder: ['work'],
    messages: [
      { id: 'ch-1', sender: 'them', senderName: 'UI Craft Daily', type: 'text', text: '**Spacing Rule of Thumb:** Generous padding around interactive controls reduces mis-taps and immediately makes any interface feel calmer.', timestamp: now - 1 * day, status: 'read', views: '3.4K', reactions: { '❤️': 42, '👍': 18 } },
    ],
  },
  {
    id: 'marcus',
    type: 'personal',
    name: 'Marcus Rivera',
    username: '@mrivera',
    phone: '+1 (555) 303-4040',
    avatarColor: 'from-amber-400 to-orange-600',
    initials: 'MR',
    bio: 'Systems Architect • Cyclist',
    online: false,
    lastSeen: 'last seen 2 hours ago',
    pinned: false,
    muted: false,
    archived: false,
    unreadCount: 0,
    folder: ['personal'],
    messages: [
      { id: 'm-1', sender: 'them', senderName: 'Marcus Rivera', type: 'text', text: 'Morning ride was great today. Catch up later this afternoon!', timestamp: now - 6 * hr, status: 'read' },
    ],
  },
];

const INITIAL_POSTS = [
  {
    id: 'post-1',
    authorId: 'c1',
    authorName: 'Alice Chen',
    authorUsername: '@alice_chen',
    authorInitials: 'AC',
    authorColor: 'from-rose-400 to-pink-600',
    authorAvatarUrl: null,
    text: 'Just finished tweaking the dark theme contrast ratios for our new release! The blue accent pops so nicely against the midnight canvas. ☕✨',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    privacy: 'public',
    timestamp: now - 2 * hr,
    likes: 18,
    likedByMe: true,
    reposts: 3,
    repostedByMe: false,
    comments: [
      {
        id: 'cm-1',
        authorName: 'Lucas Weber',
        authorInitials: 'LW',
        authorColor: 'from-indigo-400 to-blue-600',
        authorAvatarUrl: null,
        text: 'Looks super crisp! Love the spacing.',
        timestamp: now - 90 * min,
      },
    ],
  },
  {
    id: 'post-2',
    authorId: 'c2',
    authorName: 'Marcus Rivera',
    authorUsername: '@mrivera',
    authorInitials: 'MR',
    authorColor: 'from-amber-400 to-orange-600',
    authorAvatarUrl: null,
    text: 'Quick morning coffee walk before jumping into architecture reviews. Hope everyone has a productive week ahead!',
    mediaType: 'video',
    mediaUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    privacy: 'friends',
    timestamp: now - 6 * hr,
    likes: 11,
    likedByMe: false,
    reposts: 1,
    repostedByMe: false,
    comments: [],
  },
  {
    id: 'post-3',
    authorId: 'c3',
    authorName: 'Priya Nair',
    authorUsername: '@priyanair',
    authorInitials: 'PN',
    authorColor: 'from-emerald-400 to-teal-600',
    authorAvatarUrl: null,
    text: 'Reminder for the whole team: keeping our components clean, accessible, and fast makes every interaction feel effortless. 🚀',
    mediaType: null,
    mediaUrl: null,
    privacy: 'public',
    timestamp: now - 1 * day,
    likes: 27,
    likedByMe: false,
    reposts: 5,
    repostedByMe: false,
    comments: [],
  },
];

// --- Main Application ---
export default function App() {
  const saved = useMemo(() => safeLoadState(), []);

  const [darkMode, setDarkMode] = useState(saved?.darkMode ?? true);
  const [fontSize, setFontSize] = useState(saved?.fontSize ?? 14.5);
  const [userProfile, setUserProfile] = useState(saved?.userProfile ?? INITIAL_PROFILE);
  const [posts, setPosts] = useState(Array.isArray(saved?.posts) ? saved.posts : INITIAL_POSTS);
  const [chats, setChats] = useState(Array.isArray(saved?.chats) && saved.chats.length > 0 ? saved.chats : INITIAL_CHATS);
  const [contacts] = useState(INITIAL_CONTACTS);
  const [callHistory, setCallHistory] = useState(Array.isArray(saved?.callHistory) ? saved.callHistory : INITIAL_CALLS);
  const [drafts, setDrafts] = useState(saved?.drafts && typeof saved.drafts === 'object' ? saved.drafts : {});

  const [activeView, setActiveView] = useState('chats'); // 'chats' | 'feed' | 'profile'
  const [activeChatId, setActiveChatId] = useState(saved?.activeChatId ?? 'alice');
  const [activeFolder, setActiveFolder] = useState('all');
  const [showArchived, setShowArchived] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');

  // Feed & Profile states
  const [feedFilter, setFeedFilter] = useState('all');
  const [newPostText, setNewPostText] = useState('');
  const [newPostMedia, setNewPostMedia] = useState(null);
  const [newPostPrivacy, setNewPostPrivacy] = useState(saved?.userProfile?.privacy ?? 'public');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [showMediaUrlBox, setShowMediaUrlBox] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(saved?.userProfile ?? INITIAL_PROFILE);

  // Panels & Modals
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoTab, setInfoTab] = useState('media');
  const [composeModalOpen, setComposeModalOpen] = useState(false);
  const [composeMode, setComposeMode] = useState('chat');
  const [newChatName, setNewChatName] = useState('');
  const [newChatBio, setNewChatBio] = useState('');
  const [selectedGroupMembers, setSelectedGroupMembers] = useState([]);
  const [pollModalOpen, setPollModalOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollAnon, setPollAnon] = useState(true);
  const [pollMulti, setPollMulti] = useState(false);
  const [callModal, setCallModal] = useState(null);
  const [callTimer, setCallTimer] = useState(0);
  const [callMuted, setCallMuted] = useState(false);
  const [callVideoOff, setCallVideoOff] = useState(false);
  const [callsLogOpen, setCallsLogOpen] = useState(false);
  const [contactsModalOpen, setContactsModalOpen] = useState(false);
  const [forwardModalMsg, setForwardModalMsg] = useState(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [moreHeaderMenu, setMoreHeaderMenu] = useState(false);

  // Composer state
  const [inputText, setInputText] = useState(saved?.drafts?.[saved?.activeChatId ?? 'alice'] ?? '');
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMsg, setEditingMsg] = useState(null);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [emojiTab, setEmojiTab] = useState('emoji');
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [showFormatBar, setShowFormatBar] = useState(false);

  // Selection mode & Context menus
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedMsgIds, setSelectedMsgIds] = useState([]);
  const [contextMenu, setContextMenu] = useState(null);
  const [chatContextMenu, setChatContextMenu] = useState(null);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const [voiceSpeed, setVoiceSpeed] = useState(1);
  const [highlightedMsgId, setHighlightedMsgId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const photoInputRef = useRef(null);
  const feedMediaInputRef = useRef(null);
  const avatarUploadRef = useRef(null);
  const bannerUploadRef = useRef(null);
  const quotaWarnedRef = useRef(false);

  const activeChat = useMemo(() => {
    if (!chats.length) return null;
    return chats.find((c) => c.id === activeChatId) || chats[0];
  }, [chats, activeChatId]);

  const showToast = (message) => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2600);
  };

  // Safe Persistence
  useEffect(() => {
    const result = safeSaveState({ darkMode, fontSize, userProfile, posts, chats, callHistory, drafts, activeChatId });
    if (!result.ok && !quotaWarnedRef.current) {
      quotaWarnedRef.current = true;
      showToast('Storage almost full — large media may not persist after refresh.');
    }
  }, [darkMode, fontSize, userProfile, posts, chats, callHistory, drafts, activeChatId]);

  useEffect(() => {
    if (activeView === 'chats') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChatId, activeChat?.messages?.length, activeView]);

  useEffect(() => {
    const closeMenus = () => {
      setContextMenu(null);
      setChatContextMenu(null);
      setMoreHeaderMenu(false);
    };
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  useEffect(() => {
    if (!callModal) {
      setCallTimer(0);
      setCallMuted(false);
      setCallVideoOff(false);
      return;
    }
    const interval = setInterval(() => setCallTimer((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [callModal]);

  useEffect(() => {
    if (!isRecording) {
      setRecordSeconds(0);
      return;
    }
    const interval = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  useEffect(() => {
    if (!playingVoiceId) {
      setVoiceProgress(0);
      return;
    }
    const interval = setInterval(() => {
      setVoiceProgress((p) => {
        if (p >= 100) {
          setPlayingVoiceId(null);
          return 0;
        }
        return p + 4 * voiceSpeed;
      });
    }, 180);
    return () => clearInterval(interval);
  }, [playingVoiceId, voiceSpeed]);

  // Folder counts
  const folderCounts = useMemo(() => {
    const unarchived = chats.filter((c) => !c.archived);
    return {
      all: unarchived.reduce((s, c) => s + (c.unreadCount > 0 ? 1 : 0), 0),
      personal: unarchived.filter((c) => (c.type === 'personal' || c.type === 'saved') && c.unreadCount > 0).length,
      work: unarchived.filter((c) => c.folder?.includes('work') && c.unreadCount > 0).length,
      unread: unarchived.filter((c) => c.unreadCount > 0).length,
      groups: unarchived.filter((c) => c.type === 'group' && c.unreadCount > 0).length,
      channels: unarchived.filter((c) => c.type === 'channel' && c.unreadCount > 0).length,
    };
  }, [chats]);

  const archivedCount = useMemo(() => chats.filter((c) => c.archived).length, [chats]);

  // Filtered Sidebar Chats
  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chats
      .filter((chat) => {
        if (showArchived ? !chat.archived : chat.archived) return false;
        if (!showArchived) {
          if (activeFolder === 'unread' && chat.unreadCount === 0) return false;
          if (activeFolder === 'personal' && chat.type !== 'personal' && chat.type !== 'saved') return false;
          if (activeFolder === 'work' && !chat.folder?.includes('work')) return false;
          if (activeFolder === 'groups' && chat.type !== 'group') return false;
          if (activeFolder === 'channels' && chat.type !== 'channel') return false;
        }
        if (!q) return true;
        return (
          chat.name.toLowerCase().includes(q) ||
          (chat.username && chat.username.toLowerCase().includes(q)) ||
          (chat.messages || []).some((m) => m.text?.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        const aLast = a.messages?.[a.messages.length - 1]?.timestamp || 0;
        const bLast = b.messages?.[b.messages.length - 1]?.timestamp || 0;
        return bLast - aLast;
      });
  }, [chats, activeFolder, searchQuery, showArchived]);

  const visibleMessages = useMemo(() => {
    if (!activeChat) return [];
    const msgs = activeChat.messages || [];
    const q = chatSearchQuery.trim().toLowerCase();
    if (!q) return msgs;
    return msgs.filter((m) => m.text?.toLowerCase().includes(q) || m.question?.toLowerCase().includes(q));
  }, [activeChat, chatSearchQuery]);

  const groupedMessages = useMemo(() => {
    const groups = [];
    let lastDate = null;
    visibleMessages.forEach((msg) => {
      const d = formatDateDivider(msg.timestamp);
      if (d !== lastDate) {
        groups.push({ type: 'divider', label: d, id: `div-${msg.id}` });
        lastDate = d;
      }
      groups.push({ type: 'msg', data: msg });
    });
    return groups;
  }, [visibleMessages]);

  const pinnedMessage = useMemo(() => {
    if (!activeChat?.pinnedMessageId) return null;
    return (activeChat.messages || []).find((m) => m.id === activeChat.pinnedMessageId) || null;
  }, [activeChat]);

  const selectChat = (id) => {
    if (activeChatId && inputText.trim() && !editingMsg) {
      setDrafts((prev) => ({ ...prev, [activeChatId]: inputText }));
    } else if (activeChatId && !inputText.trim()) {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[activeChatId];
        return next;
      });
    }
    setActiveView('chats');
    setActiveChatId(id);
    setInputText(drafts[id] || '');
    setMobileShowChat(true);
    setContextMenu(null);
    setChatContextMenu(null);
    setReplyingTo(null);
    setEditingMsg(null);
    setSelectionMode(false);
    setSelectedMsgIds([]);
    setChatSearchOpen(false);
    setChatSearchQuery('');
    setChats((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)));
  };

  const handleInputChange = (val) => {
    setInputText(val);
    if (!editingMsg && activeChat) {
      setDrafts((prev) => {
        if (!val.trim()) {
          const next = { ...prev };
          delete next[activeChat.id];
          return next;
        }
        return { ...prev, [activeChat.id]: val };
      });
    }
  };

  const applyFormat = (wrapper) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = inputText.slice(start, end) || 'text';
    handleInputChange(inputText.slice(0, start) + wrapper + selected + wrapper + inputText.slice(end));
  };

  const sendMessage = (payload = null) => {
    if (!activeChat) return;
    const targetId = activeChat.id;
    if (editingMsg && !payload) {
      if (!inputText.trim()) return;
      setChats((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                messages: (c.messages || []).map((m) =>
                  m.id === editingMsg.id ? { ...m, text: inputText.trim(), edited: true } : m
                ),
              }
            : c
        )
      );
      setEditingMsg(null);
      handleInputChange('');
      showToast('Message edited');
      return;
    }

    let newMsg;
    if (payload) {
      newMsg = {
        id: generateId(),
        sender: 'me',
        senderName: userProfile.name,
        timestamp: Date.now(),
        status: 'sent',
        ...payload,
      };
    } else {
      if (!inputText.trim()) return;
      newMsg = {
        id: generateId(),
        sender: 'me',
        senderName: userProfile.name,
        type: 'text',
        text: inputText.trim(),
        timestamp: Date.now(),
        status: 'sent',
        replyTo: replyingTo
          ? { id: replyingTo.id, senderName: replyingTo.senderName, text: replyingTo.text || `[${replyingTo.type}]` }
          : null,
      };
      handleInputChange('');
      setReplyingTo(null);
    }

    setChats((prev) =>
      prev.map((c) => (c.id === targetId ? { ...c, messages: [...(c.messages || []), newMsg] } : c))
    );

    setTimeout(() => {
      setChats((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, messages: (c.messages || []).map((m) => (m.id === newMsg.id ? { ...m, status: 'read' } : m)) }
            : c
        )
      );
    }, 450);
  };

  const stopAndSendRecording = () => {
    const duration = Math.max(2, recordSeconds);
    const waveform = Array.from({ length: 22 }, () => Math.floor(Math.random() * 75) + 20);
    setIsRecording(false);
    sendMessage({ type: 'voice', duration, waveform });
    showToast('Voice message sent');
  };

  const toggleReaction = (msgId, emoji) => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: (c.messages || []).map((m) => {
                if (m.id !== msgId) return m;
                const reactions = { ...(m.reactions || {}) };
                if (reactions[emoji]) {
                  reactions[emoji] = reactions[emoji] > 1 ? reactions[emoji] - 1 : 0;
                  if (reactions[emoji] === 0) delete reactions[emoji];
                } else {
                  reactions[emoji] = 1;
                }
                return { ...m, reactions };
              }),
            }
          : c
      )
    );
    setContextMenu(null);
  };

  const votePoll = (msgId, optionId) => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: (c.messages || []).map((m) => {
                if (m.id !== msgId || m.type !== 'poll') return m;
                const previousVotes = Array.isArray(m.userVotedOptionIds)
                  ? m.userVotedOptionIds
                  : (m.userVotedOptionId ? [m.userVotedOptionId] : []);
                const nextVotes = m.multipleChoice
                  ? (previousVotes.includes(optionId)
                      ? previousVotes.filter((id) => id !== optionId)
                      : [...previousVotes, optionId])
                  : (previousVotes.includes(optionId) ? [] : [optionId]);
                const newOptions = (m.options || []).map((opt) => {
                  const wasSelected = previousVotes.includes(opt.id);
                  const isSelected = nextVotes.includes(opt.id);
                  return { ...opt, votes: Math.max(0, (opt.votes || 0) + (isSelected ? 1 : 0) - (wasSelected ? 1 : 0)) };
                });
                return {
                  ...m,
                  options: newOptions,
                  userVotedOptionIds: nextVotes,
                  userVotedOptionId: m.multipleChoice ? null : (nextVotes[0] || null),
                };
              }),
            }
          : c
      )
    );
  };

  const pinMessage = (msgId) => {
    if (!activeChat) return;
    const isUnpin = activeChat.pinnedMessageId === msgId;
    setChats((prev) =>
      prev.map((c) => (c.id === activeChat.id ? { ...c, pinnedMessageId: isUnpin ? null : msgId } : c))
    );
    setContextMenu(null);
    showToast(isUnpin ? 'Message unpinned' : 'Message pinned');
  };

  const deleteMessage = (msgId) => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: (c.messages || []).filter((m) => m.id !== msgId),
              pinnedMessageId: c.pinnedMessageId === msgId ? null : c.pinnedMessageId,
            }
          : c
      )
    );
    setContextMenu(null);
    showToast('Message deleted');
  };

  const bulkDeleteSelected = () => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: (c.messages || []).filter((m) => !selectedMsgIds.includes(m.id)),
              pinnedMessageId: selectedMsgIds.includes(c.pinnedMessageId) ? null : c.pinnedMessageId,
            }
          : c
      )
    );
    showToast(`Deleted ${selectedMsgIds.length} message(s)`);
    setSelectionMode(false);
    setSelectedMsgIds([]);
  };

  const jumpToMessage = (msgId) => {
    const el = document.getElementById(`msg-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(msgId);
      setTimeout(() => setHighlightedMsgId(null), 1500);
    }
  };

  const copyMessageText = (text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    setContextMenu(null);
    showToast('Copied to clipboard');
  };

  const toggleMuteChat = (chatId) => {
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, muted: !c.muted } : c)));
    setChatContextMenu(null);
    showToast('Notification settings updated');
  };

  const togglePinChat = (chatId) => {
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, pinned: !c.pinned } : c)));
    setChatContextMenu(null);
  };

  const toggleArchiveChat = (chatId) => {
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, archived: !c.archived } : c)));
    setChatContextMenu(null);
    showToast('Chat archive status updated');
  };

  const deleteChat = (chatId) => {
    const remaining = chats.filter((c) => c.id !== chatId);
    setChats(remaining);
    if (activeChatId === chatId) {
      setActiveChatId(remaining[0]?.id || null);
      setMobileShowChat(false);
    }
    setChatContextMenu(null);
    setMoreHeaderMenu(false);
    showToast('Chat deleted');
  };

  const clearChatHistory = (chatId) => {
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, messages: [], pinnedMessageId: null } : c)));
    setMoreHeaderMenu(false);
    showToast('Chat history cleared');
  };

  const startCall = (type, chat) => {
    if (!chat) return;
    setCallModal({ type, chat });
    setCallHistory((prev) => [
      { id: generateId(), name: chat.name, initials: chat.initials, color: chat.avatarColor, type, direction: 'outgoing', time: Date.now(), duration: '0:00' },
      ...prev,
    ]);
  };

  const createNewConversation = () => {
    if (!newChatName.trim()) return;
    const id = generateId();
    const colors = [
      'from-blue-500 to-indigo-600',
      'from-emerald-400 to-teal-600',
      'from-rose-400 to-pink-600',
      'from-amber-400 to-orange-500',
      'from-violet-500 to-purple-600',
    ];
    const initials = newChatName.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    const newChat = {
      id,
      type: composeMode === 'chat' ? 'personal' : composeMode,
      name: newChatName.trim(),
      username: `@${newChatName.trim().toLowerCase().replace(/\s+/g, '_')}`,
      avatarColor: colors[Math.floor(Math.random() * colors.length)],
      initials,
      bio: newChatBio.trim() || `New ${composeMode}`,
      online: true,
      memberCount: composeMode === 'group' ? selectedGroupMembers.length + 1 : undefined,
      subscriberCount: composeMode === 'channel' ? 1 : undefined,
      verified: false,
      pinned: false,
      muted: false,
      archived: false,
      unreadCount: 0,
      folder: ['personal'],
      members:
        composeMode === 'group'
          ? [
              { name: userProfile.name, role: 'Owner', online: true, initials: userProfile.initials, color: userProfile.avatarColor },
              ...selectedGroupMembers.map((m) => ({ name: m.name, role: 'Member', online: m.online, initials: m.initials, color: m.color })),
            ]
          : undefined,
      messages: [
        { id: generateId(), sender: 'me', senderName: userProfile.name, type: 'text', text: `Created **${newChatName.trim()}**.`, timestamp: Date.now(), status: 'read' },
      ],
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(id);
    setActiveView('chats');
    setComposeModalOpen(false);
    setNewChatName('');
    setNewChatBio('');
    setSelectedGroupMembers([]);
    setMobileShowChat(true);
    showToast(`${composeMode.charAt(0).toUpperCase() + composeMode.slice(1)} created`);
  };

  const createPoll = () => {
    const validOpts = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!pollQuestion.trim() || validOpts.length < 2) {
      showToast('Enter a question and at least 2 options');
      return;
    }
    sendMessage({
      type: 'poll',
      question: pollQuestion.trim(),
      options: validOpts.map((text, idx) => ({ id: `p-${idx}-${generateId()}`, text, votes: 0 })),
      userVotedOptionId: null,
      anonymous: pollAnon,
      multipleChoice: pollMulti,
    });
    setPollModalOpen(false);
    setPollQuestion('');
    setPollOptions(['', '']);
    showToast('Poll created');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast('Image is too large (max 4MB).');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => sendMessage({ type: 'image', imageUrl: reader.result, text: file.name });
    reader.readAsDataURL(file);
    setAttachMenuOpen(false);
    e.target.value = '';
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKB = Math.max(1, Math.round(file.size / 1024));
    sendMessage({
      type: 'file',
      fileName: file.name,
      fileSize: sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`,
    });
    setAttachMenuOpen(false);
    e.target.value = '';
  };

  // --- Profile & Feed Handlers ---
  const handleImageFileToProfile = (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      showToast('Image is too large (max 3.5MB for reliable saving).');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setUserProfile((prev) => ({ ...prev, [field]: reader.result }));
      setProfileDraft((prev) => ({ ...prev, [field]: reader.result }));
      showToast(field === 'avatarUrl' ? 'Profile photo updated' : 'Banner updated');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const saveProfileChanges = () => {
    const cleanName = (profileDraft.name || '').trim() || userProfile.name;
    const initials = cleanName.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    const updated = { ...userProfile, ...profileDraft, name: cleanName, initials };
    setUserProfile(updated);
    setNewPostPrivacy(updated.privacy);
    setEditingProfile(false);
    showToast('Profile saved');
  };

  const handleFeedMediaUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    if (isVideo) {
      const url = URL.createObjectURL(file);
      setNewPostMedia({ type: 'video', url });
      showToast('Video attached for this session');
    } else {
      if (file.size > 3.5 * 1024 * 1024) {
        showToast('Photo exceeds 3.5MB — using session preview');
        setNewPostMedia({ type: 'image', url: URL.createObjectURL(file) });
      } else {
        const reader = new FileReader();
        reader.onload = () => setNewPostMedia({ type: 'image', url: reader.result });
        reader.readAsDataURL(file);
      }
    }
    e.target.value = '';
  };

  const createFeedPost = () => {
    if (!newPostText.trim() && !newPostMedia) {
      showToast('Write something or attach a photo/video');
      return;
    }
    const post = {
      id: `post-${generateId()}`,
      authorId: 'me',
      authorName: userProfile.name,
      authorUsername: userProfile.username,
      authorInitials: userProfile.initials,
      authorColor: userProfile.avatarColor,
      authorAvatarUrl: userProfile.avatarUrl,
      text: newPostText.trim(),
      mediaType: newPostMedia?.type || null,
      mediaUrl: newPostMedia?.url || null,
      privacy: newPostPrivacy,
      timestamp: Date.now(),
      likes: 0,
      likedByMe: false,
      reposts: 0,
      repostedByMe: false,
      comments: [],
    };
    setPosts((prev) => [post, ...prev]);
    setNewPostText('');
    setNewPostMedia(null);
    setMediaUrlInput('');
    setShowMediaUrlBox(false);
    showToast('Post published');
  };

  const togglePostHeart = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? Math.max(0, (p.likes || 0) - 1) : (p.likes || 0) + 1 }
          : p
      )
    );
  };

  const addPostComment = (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    const comment = {
      id: `cm-${generateId()}`,
      authorName: userProfile.name,
      authorInitials: userProfile.initials,
      authorColor: userProfile.avatarColor,
      authorAvatarUrl: userProfile.avatarUrl,
      text,
      timestamp: Date.now(),
    };
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...(p.comments || []), comment] } : p))
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const repostItem = (origPost) => {
    const targetPost = origPost.repostOf || origPost;
    const newRepost = {
      id: `repost-${generateId()}`,
      authorId: 'me',
      authorName: userProfile.name,
      authorUsername: userProfile.username,
      authorInitials: userProfile.initials,
      authorColor: userProfile.avatarColor,
      authorAvatarUrl: userProfile.avatarUrl,
      text: '',
      mediaType: null,
      mediaUrl: null,
      privacy: userProfile.privacy,
      timestamp: Date.now(),
      likes: 0,
      likedByMe: false,
      reposts: 0,
      repostedByMe: false,
      comments: [],
      repostOf: targetPost,
    };
    setPosts((prev) => [
      newRepost,
      ...prev.map((p) =>
        p.id === targetPost.id ? { ...p, reposts: (p.reposts || 0) + 1, repostedByMe: true } : p
      ),
    ]);
    showToast('Reposted to Feed');
  };

  const togglePostPrivacy = (postId) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, privacy: p.privacy === 'public' ? 'friends' : 'public' } : p))
    );
  };

  const deletePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast('Post deleted');
  };

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (feedFilter === 'public') return p.privacy === 'public';
      if (feedFilter === 'friends') return p.privacy === 'friends';
      if (feedFilter === 'mine') return p.authorId === 'me';
      return true;
    });
  }, [posts, feedFilter]);

  const myPostsCount = useMemo(() => posts.filter((p) => p.authorId === 'me').length, [posts]);
  const myRepostsCount = useMemo(() => posts.filter((p) => p.authorId === 'me' && p.repostOf).length, [posts]);

  // --- Theme Tokens ---
  const t = darkMode
    ? {
        bgApp: 'bg-[#0e1621]',
        bgSidebar: 'bg-[#17212b]',
        bgHeader: 'bg-[#17212b]',
        bgInput: 'bg-[#242f3d] text-white placeholder-[#7f91a4]',
        border: 'border-[#0e1621]',
        borderSubtle: 'border-[#242f3d]',
        text: 'text-[#f5f5f5]',
        textMuted: 'text-[#7f91a4]',
        hover: 'hover:bg-[#202b36]',
        chatActive: 'bg-[#2b5278]',
        bubbleIn: 'bg-[#182533] text-[#f5f5f5]',
        bubbleOut: 'bg-[#2b5278] text-[#f5f5f5]',
        accent: 'text-[#6ab3f3]',
        accentBg: 'bg-[#5288c1]',
        modal: 'bg-[#17212b] text-[#f5f5f5] border-[#242f3d]',
        wallpaper: '#0e1621',
        wallpaperPattern: 'radial-gradient(#1f2c3a 1px, transparent 1px)',
      }
    : {
        bgApp: 'bg-[#e6ebee]',
        bgSidebar: 'bg-white',
        bgHeader: 'bg-white',
        bgInput: 'bg-[#f1f3f4] text-[#111827] placeholder-[#707579]',
        border: 'border-gray-200',
        borderSubtle: 'border-gray-100',
        text: 'text-[#111827]',
        textMuted: 'text-[#707579]',
        hover: 'hover:bg-[#f4f4f5]',
        chatActive: 'bg-[#3390ec] text-white',
        bubbleIn: 'bg-white text-[#111827] shadow-sm',
        bubbleOut: 'bg-[#eeffde] text-[#111827] shadow-sm',
        accent: 'text-[#3390ec]',
        accentBg: 'bg-[#3390ec]',
        modal: 'bg-white text-[#111827] border-gray-200',
        wallpaper: '#cfd9df',
        wallpaperPattern: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
      };

  return (
    <div className={`h-screen w-screen overflow-hidden flex ${t.bgApp} ${t.text} font-sans select-none sm:select-auto`}>
      {/* Left Sidebar: Chat List */}
      <aside
        className={`${
          activeView !== 'chats' ? 'hidden md:flex' : mobileShowChat ? 'hidden md:flex' : 'flex'
        } w-full md:w-[320px] lg:w-[360px] flex-shrink-0 flex-col border-r ${t.bgSidebar} ${t.border} relative`}
      >
        <div className="h-14 px-3 flex items-center gap-2 flex-shrink-0">
          <button onClick={() => setDrawerOpen(true)} className={`p-2 rounded-full transition ${t.hover}`} title="Menu">
            <Menu size={20} className={t.textMuted} />
          </button>
          <div className={`flex-1 flex items-center gap-2 px-3 py-1.5 rounded-full ${t.bgInput}`}>
            <Search size={16} className={t.textMuted} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="bg-transparent outline-none text-sm w-full"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="opacity-70 hover:opacity-100">
                <X size={14} />
              </button>
            )}
          </div>
          <button
            onClick={() => setDarkMode((d) => !d)}
            className={`p-2 rounded-full transition ${t.hover}`}
            title="Toggle Night Mode"
          >
            {darkMode ? <Sun size={18} className="text-amber-300" /> : <Moon size={18} className={t.textMuted} />}
          </button>
        </div>

        {/* Folders Tabs (Zero Bot Folder) */}
        {!showArchived && (
          <div className={`flex items-center gap-1 px-2 border-b overflow-x-auto no-scrollbar ${t.borderSubtle}`}>
            {[
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
              { id: 'personal', label: 'Personal' },
              { id: 'work', label: 'Work' },
              { id: 'groups', label: 'Groups' },
              { id: 'channels', label: 'Channels' },
            ].map((f) => {
              const active = activeFolder === f.id;
              const count = folderCounts[f.id] || 0;
              return (
                <button
                  key={f.id}
                  onClick={() => setActiveFolder(f.id)}
                  className={`px-3 py-2.5 text-[13px] font-semibold whitespace-nowrap relative flex items-center gap-1.5 transition ${
                    active ? t.accent : t.textMuted
                  }`}
                >
                  <span>{f.label}</span>
                  {count > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] text-white ${active ? t.accentBg : 'bg-gray-500/60'}`}>
                      {count}
                    </span>
                  )}
                  {active && <span className={`absolute bottom-0 inset-x-2 h-[2.5px] rounded-t ${t.accentBg}`} />}
                </button>
              );
            })}
          </div>
        )}

        {/* Archived Toggle Row */}
        {(archivedCount > 0 || showArchived) && (
          <button
            onClick={() => setShowArchived((v) => !v)}
            className={`mx-2 mt-1.5 px-3 py-2 rounded-xl flex items-center justify-between text-xs font-semibold ${t.hover} ${t.textMuted}`}
          >
            <span className="flex items-center gap-2">
              <Archive size={15} /> {showArchived ? 'Back to All Chats' : 'Archived Chats'}
            </span>
            {!showArchived && <span className={`px-1.5 rounded-full text-white ${t.accentBg}`}>{archivedCount}</span>}
          </button>
        )}

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto px-1.5 py-1.5 space-y-0.5">
          {filteredChats.length === 0 ? (
            <div className={`text-center py-12 text-xs ${t.textMuted}`}>No chats found</div>
          ) : (
            filteredChats.map((chat) => {
              const isActive = activeView === 'chats' && activeChat?.id === chat.id;
              const lastMsg = chat.messages?.[chat.messages.length - 1];
              const hasDraft = drafts[chat.id];
              return (
                <button
                  key={chat.id}
                  onClick={() => selectChat(chat.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setChatContextMenu({ chat, x: e.clientX, y: e.clientY });
                  }}
                  className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-left transition ${
                    isActive ? t.chatActive : t.hover
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div
                      className={`w-12 h-12 rounded-full bg-gradient-to-br ${chat.avatarColor} flex items-center justify-center text-white font-semibold text-sm shadow-sm`}
                    >
                      {chat.type === 'saved' ? <Bookmark size={20} /> : chat.initials}
                    </div>
                    {chat.online && chat.type === 'personal' && (
                      <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-[#17212b]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="font-semibold text-[14.5px] truncate">{chat.name}</span>
                        {chat.verified && <BadgeCheck size={14} className={isActive && !darkMode ? 'text-white' : t.accent} />}
                        {chat.muted && <VolumeX size={13} className="opacity-60" />}
                      </div>
                      <span className={`text-[11.5px] flex-shrink-0 ${isActive && !darkMode ? 'text-white/85' : t.textMuted}`}>
                        {lastMsg ? formatTime(lastMsg.timestamp) : ''}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className={`text-[13px] truncate ${isActive && !darkMode ? 'text-white/90' : t.textMuted}`}>
                        {hasDraft ? (
                          <>
                            <span className="text-red-400 font-semibold">Draft: </span>
                            {hasDraft}
                          </>
                        ) : lastMsg ? (
                          lastMsg.text || (lastMsg.type === 'voice' ? '🎤 Voice message' : lastMsg.type === 'poll' ? '📊 Poll' : lastMsg.type === 'image' ? '🖼 Photo' : `[${lastMsg.type}]`)
                        ) : (
                          'No messages yet'
                        )}
                      </p>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {chat.pinned && <Pin size={13} className="opacity-60 rotate-45" />}
                        {chat.unreadCount > 0 && (
                          <span
                            className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                              isActive && !darkMode ? 'bg-white text-[#3390ec]' : chat.muted ? 'bg-gray-500/60 text-white' : `${t.accentBg} text-white`
                            }`}
                          >
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Floating Compose Button */}
        <button
          onClick={() => {
            setComposeMode('chat');
            setComposeModalOpen(true);
          }}
          className={`absolute bottom-5 right-5 w-12 h-12 rounded-full ${t.accentBg} text-white shadow-lg flex items-center justify-center hover:scale-105 transition`}
          title="New Chat / Group / Channel"
        >
          <Edit3 size={20} />
        </button>
      </aside>

      {/* Main Area: Feed | Profile | Active Chat */}
      {activeView === 'feed' ? (
        <main className={`flex-1 flex flex-col min-w-0 overflow-hidden ${t.bgApp}`}>
          <header className={`h-14 px-4 flex items-center justify-between border-b flex-shrink-0 ${t.bgHeader} ${t.border}`}>
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveView('chats')} className={`p-1.5 rounded-full ${t.hover}`} title="Back to Chats">
                <ArrowLeft size={20} />
              </button>
              <Newspaper size={20} className={t.accent} />
              <h2 className="font-bold text-[16px]">Feed</h2>
            </div>
            <button onClick={() => setActiveView('profile')} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-full text-xs font-semibold ${t.hover}`}>
              {userProfile.avatarUrl ? (
                <img src={userProfile.avatarUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${userProfile.avatarColor} text-white flex items-center justify-center text-[10px] font-bold`}>
                  {userProfile.initials}
                </div>
              )}
              <span className="hidden sm:inline">{userProfile.name}</span>
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4">
            <div className="max-w-2xl mx-auto space-y-4">
              {/* Post Composer */}
              <div className={`rounded-2xl border p-4 shadow-sm ${t.modal}`}>
                <div className="flex gap-3">
                  {userProfile.avatarUrl ? (
                    <img src={userProfile.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${userProfile.avatarColor} text-white flex items-center justify-center font-bold text-sm flex-shrink-0`}>
                      {userProfile.initials}
                    </div>
                  )}
                  <div className="flex-1 space-y-2.5">
                    <textarea
                      rows={2}
                      value={newPostText}
                      onChange={(e) => setNewPostText(e.target.value)}
                      placeholder="What's on your mind? Share a thought, photo, or video..."
                      className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none resize-none ${t.bgInput}`}
                    />
                    {newPostMedia && (
                      <div className="relative rounded-xl overflow-hidden border border-white/10">
                        {newPostMedia.type === 'video' ? (
                          <video src={newPostMedia.url} controls className="w-full max-h-72 bg-black" />
                        ) : (
                          <img src={newPostMedia.url} alt="" className="w-full max-h-72 object-cover" />
                        )}
                        <button
                          onClick={() => setNewPostMedia(null)}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    )}
                    {showMediaUrlBox && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={mediaUrlInput}
                          onChange={(e) => setMediaUrlInput(e.target.value)}
                          placeholder="Paste image or video URL (.mp4)..."
                          className={`flex-1 px-3 py-1.5 rounded-lg text-xs outline-none ${t.bgInput}`}
                        />
                        <button
                          onClick={() => {
                            if (!mediaUrlInput.trim()) return;
                            const isVid = /\.(mp4|webm|ogg)(\?|$)/i.test(mediaUrlInput.trim());
                            setNewPostMedia({ type: isVid ? 'video' : 'image', url: mediaUrlInput.trim() });
                            setShowMediaUrlBox(false);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-white ${t.accentBg}`}
                        >
                          Add
                        </button>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5">
                        <input ref={feedMediaInputRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFeedMediaUpload} />
                        <button
                          onClick={() => feedMediaInputRef.current?.click()}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${t.hover} ${t.textMuted}`}
                        >
                          <ImageIcon size={15} className="text-emerald-400" /> Photo / Video
                        </button>
                        <button
                          onClick={() => setShowMediaUrlBox((v) => !v)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${t.hover} ${t.textMuted}`}
                        >
                          <LinkIcon size={14} className={t.accent} /> URL
                        </button>
                        <button
                          onClick={() => setNewPostPrivacy((p) => (p === 'public' ? 'friends' : 'public'))}
                          className={`px-2.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border ${
                            newPostPrivacy === 'public'
                              ? darkMode ? 'border-sky-500/40 bg-sky-500/15 text-sky-300' : 'border-blue-300 bg-blue-50 text-blue-600'
                              : darkMode ? 'border-amber-500/40 bg-amber-500/15 text-amber-300' : 'border-amber-300 bg-amber-50 text-amber-700'
                          }`}
                        >
                          {newPostPrivacy === 'public' ? <Globe size={13} /> : <Users size={13} />}
                          {newPostPrivacy === 'public' ? 'Public' : 'Friends'}
                        </button>
                      </div>
                      <button
                        onClick={createFeedPost}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold text-white ${t.accentBg} hover:opacity-90 transition`}
                      >
                        Post
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'public', label: 'Public' },
                  { id: 'friends', label: 'Friends' },
                  { id: 'mine', label: 'My Posts' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFeedFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                      feedFilter === tab.id ? `${t.accentBg} text-white` : `${t.bgHeader} ${t.textMuted} ${t.hover}`
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Feed Posts */}
              {filteredPosts.map((post) => {
                const isOwnPost = post.authorId === 'me';
                const displayPost = post.repostOf || post;
                const commentsOpen = expandedComments[post.id];
                return (
                  <article key={post.id} className={`rounded-2xl border p-4 shadow-sm space-y-3 ${t.modal}`}>
                    {post.repostOf && (
                      <div className={`flex items-center gap-1.5 text-xs font-medium ${t.textMuted}`}>
                        <Repeat2 size={14} className="text-emerald-400" />
                        <span>Reposted by {isOwnPost ? userProfile.name : post.authorName}</span>
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {(isOwnPost ? userProfile.avatarUrl : post.authorAvatarUrl) ? (
                          <img src={isOwnPost ? userProfile.avatarUrl : post.authorAvatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${isOwnPost ? userProfile.avatarColor : post.authorColor} text-white flex items-center justify-center font-bold text-xs`}>
                            {isOwnPost ? userProfile.initials : post.authorInitials}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-sm">{isOwnPost ? userProfile.name : post.authorName}</span>
                            <span className={`text-xs ${t.textMuted}`}>{isOwnPost ? userProfile.username : post.authorUsername}</span>
                          </div>
                          <div className={`flex items-center gap-2 text-[11px] ${t.textMuted}`}>
                            <span>{formatTime(post.timestamp)}</span>
                            <span>•</span>
                            <button
                              disabled={!isOwnPost}
                              onClick={() => isOwnPost && togglePostPrivacy(post.id)}
                              className={`inline-flex items-center gap-1 ${isOwnPost ? 'hover:underline cursor-pointer' : ''}`}
                              title={isOwnPost ? 'Click to toggle privacy' : ''}
                            >
                              {post.privacy === 'public' ? <Globe size={11} /> : <Users size={11} />}
                              {post.privacy === 'public' ? 'Public' : 'Friends'}
                            </button>
                          </div>
                        </div>
                      </div>
                      {isOwnPost && (
                        <button onClick={() => deletePost(post.id)} className="p-1.5 rounded-full text-red-400 hover:bg-red-500/10" title="Delete post">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>

                    {post.repostOf ? (
                      <div className={`rounded-xl border p-3 space-y-2 ${t.borderSubtle}`}>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs">{displayPost.authorName}</span>
                          <span className={`text-xs ${t.textMuted}`}>{displayPost.authorUsername}</span>
                        </div>
                        {displayPost.text && <p className="text-sm whitespace-pre-wrap">{displayPost.text}</p>}
                        {displayPost.mediaType === 'image' && displayPost.mediaUrl && (
                          <img src={displayPost.mediaUrl} alt="" className="rounded-xl w-full max-h-80 object-cover" />
                        )}
                        {displayPost.mediaType === 'video' && displayPost.mediaUrl && (
                          <video src={displayPost.mediaUrl} controls className="rounded-xl w-full max-h-80 bg-black" />
                        )}
                      </div>
                    ) : (
                      <>
                        {post.text && <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap">{post.text}</p>}
                        {post.mediaType === 'image' && post.mediaUrl && (
                          <img
                            src={post.mediaUrl}
                            alt=""
                            onClick={() => setLightboxImg(post.mediaUrl)}
                            className="rounded-xl w-full max-h-96 object-cover cursor-pointer"
                          />
                        )}
                        {post.mediaType === 'video' && post.mediaUrl && (
                          <video src={post.mediaUrl} controls className="rounded-xl w-full max-h-96 bg-black" />
                        )}
                      </>
                    )}

                    {/* Strictly ONLY 3 Interaction Buttons: Heart, Comments, Repost */}
                    <div className={`flex items-center gap-6 pt-2 border-t ${t.borderSubtle}`}>
                      <button
                        onClick={() => togglePostHeart(post.id)}
                        className={`flex items-center gap-1.5 text-sm transition ${
                          post.likedByMe ? 'text-rose-500 font-semibold' : `${t.textMuted} hover:text-rose-500`
                        }`}
                      >
                        <Heart size={18} fill={post.likedByMe ? 'currentColor' : 'none'} />
                        <span>{post.likes || 0}</span>
                      </button>
                      <button
                        onClick={() => setExpandedComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                        className={`flex items-center gap-1.5 text-sm transition ${t.textMuted} hover:text-sky-400`}
                      >
                        <MessageCircle size={18} />
                        <span>{post.comments?.length || 0}</span>
                      </button>
                      <button
                        onClick={() => repostItem(post)}
                        className={`flex items-center gap-1.5 text-sm transition ${
                          post.repostedByMe ? 'text-emerald-400 font-semibold' : `${t.textMuted} hover:text-emerald-400`
                        }`}
                      >
                        <Repeat2 size={19} />
                        <span>{post.reposts || 0}</span>
                      </button>
                    </div>

                    {commentsOpen && (
                      <div className={`pt-2.5 border-t space-y-2.5 ${t.borderSubtle}`}>
                        {(post.comments || []).map((cm) => (
                          <div key={cm.id} className="flex items-start gap-2">
                            {cm.authorAvatarUrl ? (
                              <img src={cm.authorAvatarUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                            ) : (
                              <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${cm.authorColor} text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0`}>
                                {cm.authorInitials}
                              </div>
                            )}
                            <div className={`rounded-xl px-3 py-1.5 text-xs flex-1 ${t.bgInput}`}>
                              <span className="font-semibold mr-1.5">{cm.authorName}</span>
                              <span>{cm.text}</span>
                            </div>
                          </div>
                        ))}
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={commentInputs[post.id] || ''}
                            onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => e.key === 'Enter' && addPostComment(post.id)}
                            placeholder="Write a comment..."
                            className={`flex-1 px-3 py-1.5 rounded-full text-xs outline-none ${t.bgInput}`}
                          />
                          <button
                            onClick={() => addPostComment(post.id)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold text-white ${t.accentBg}`}
                          >
                            Send
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </main>
      ) : activeView === 'profile' ? (
        <main className={`flex-1 flex flex-col min-w-0 overflow-hidden ${t.bgApp}`}>
          <header className={`h-14 px-4 flex items-center justify-between border-b flex-shrink-0 ${t.bgHeader} ${t.border}`}>
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveView('chats')} className={`p-1.5 rounded-full ${t.hover}`}>
                <ArrowLeft size={20} />
              </button>
              <h2 className="font-bold text-[16px]">My Profile</h2>
            </div>
            <button
              onClick={() => {
                setProfileDraft(userProfile);
                setEditingProfile((v) => !v);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${t.accentBg} text-white`}
            >
              {editingProfile ? 'Cancel' : 'Edit Profile'}
            </button>
          </header>

          <div className="flex-1 overflow-y-auto">
            <div className="max-w-2xl mx-auto pb-10">
              {/* Banner */}
              <div className="relative h-44 sm:h-52 w-full bg-gradient-to-r from-sky-500 to-indigo-600">
                {userProfile.bannerUrl && (
                  <img src={userProfile.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                )}
                <input ref={bannerUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageFileToProfile(e, 'bannerUrl')} />
                <button
                  onClick={() => bannerUploadRef.current?.click()}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm"
                >
                  <Camera size={14} /> Change Banner
                </button>
              </div>

              {/* Avatar & Live Counters */}
              <div className="px-4 sm:px-6 -mt-12 relative z-10">
                <div className="flex items-end justify-between">
                  <div className="relative">
                    {userProfile.avatarUrl ? (
                      <img
                        src={userProfile.avatarUrl}
                        alt={userProfile.name}
                        className={`w-24 h-24 rounded-full object-cover border-4 ${darkMode ? 'border-[#0e1621]' : 'border-[#e6ebee]'} shadow-lg`}
                      />
                    ) : (
                      <div
                        className={`w-24 h-24 rounded-full bg-gradient-to-br ${userProfile.avatarColor} border-4 ${darkMode ? 'border-[#0e1621]' : 'border-[#e6ebee]'} text-white flex items-center justify-center text-3xl font-bold shadow-lg`}
                      >
                        {userProfile.initials}
                      </div>
                    )}
                    <input ref={avatarUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageFileToProfile(e, 'avatarUrl')} />
                    <button
                      onClick={() => avatarUploadRef.current?.click()}
                      className={`absolute bottom-0 right-0 p-2 rounded-full ${t.accentBg} text-white shadow-md hover:scale-105 transition`}
                      title="Change Profile Photo"
                    >
                      <Camera size={14} />
                    </button>
                  </div>
                  <div className="flex items-center gap-5 text-center pb-1">
                    <div>
                      <p className="font-bold text-base">{myPostsCount}</p>
                      <p className={`text-[11px] ${t.textMuted}`}>Posts</p>
                    </div>
                    <div>
                      <p className="font-bold text-base">{contacts.length}</p>
                      <p className={`text-[11px] ${t.textMuted}`}>Friends</p>
                    </div>
                    <div>
                      <p className="font-bold text-base">{myRepostsCount}</p>
                      <p className={`text-[11px] ${t.textMuted}`}>Reposts</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-xl">{userProfile.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 ${
                        userProfile.privacy === 'public'
                          ? darkMode ? 'bg-sky-500/20 text-sky-300' : 'bg-blue-100 text-blue-600'
                          : darkMode ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {userProfile.privacy === 'public' ? <Globe size={10} /> : <Lock size={10} />}
                      {userProfile.privacy === 'public' ? 'Public' : 'Friends'}
                    </span>
                  </div>
                  <p className={`text-sm ${t.textMuted}`}>{userProfile.username}</p>
                  <p className="text-sm pt-1">{userProfile.bio}</p>
                </div>

                {/* Edit Profile Form */}
                {editingProfile && (
                  <div className={`mt-4 rounded-2xl border p-4 space-y-3 ${t.modal}`}>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className={`text-xs font-semibold ${t.textMuted}`}>Display Name</label>
                        <input
                          type="text"
                          value={profileDraft.name}
                          onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                          className={`w-full mt-1 px-3 py-2 rounded-xl text-sm outline-none ${t.bgInput}`}
                        />
                      </div>
                      <div>
                        <label className={`text-xs font-semibold ${t.textMuted}`}>Username</label>
                        <input
                          type="text"
                          value={profileDraft.username}
                          onChange={(e) => setProfileDraft({ ...profileDraft, username: e.target.value })}
                          className={`w-full mt-1 px-3 py-2 rounded-xl text-sm outline-none ${t.bgInput}`}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={`text-xs font-semibold ${t.textMuted}`}>Bio</label>
                      <textarea
                        rows={2}
                        value={profileDraft.bio}
                        onChange={(e) => setProfileDraft({ ...profileDraft, bio: e.target.value })}
                        className={`w-full mt-1 px-3 py-2 rounded-xl text-sm outline-none resize-none ${t.bgInput}`}
                      />
                    </div>
                    <div>
                      <label className={`text-xs font-semibold ${t.textMuted}`}>Default Privacy</label>
                      <div className="flex gap-2 mt-1">
                        {['public', 'friends'].map((p) => (
                          <button
                            key={p}
                            onClick={() => setProfileDraft({ ...profileDraft, privacy: p })}
                            className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize flex items-center justify-center gap-1.5 ${
                              profileDraft.privacy === p ? `${t.accentBg} text-white` : `${t.bgInput} ${t.textMuted}`
                            }`}
                          >
                            {p === 'public' ? <Globe size={14} /> : <Users size={14} />} {p}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={`text-xs font-semibold ${t.textMuted}`}>Preset Banners</label>
                      <div className="grid grid-cols-4 gap-2 mt-1.5">
                        {PRESET_BANNERS.map((url, idx) => (
                          <img
                            key={idx}
                            src={url}
                            alt=""
                            onClick={() => setProfileDraft({ ...profileDraft, bannerUrl: url })}
                            className={`h-12 w-full object-cover rounded-lg cursor-pointer border-2 ${
                              profileDraft.bannerUrl === url ? 'border-sky-400' : 'border-transparent'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={`text-xs font-semibold ${t.textMuted}`}>Preset Avatars</label>
                      <div className="flex gap-2 mt-1.5">
                        {PRESET_AVATARS.map((url, idx) => (
                          <img
                            key={idx}
                            src={url}
                            alt=""
                            onClick={() => setProfileDraft({ ...profileDraft, avatarUrl: url })}
                            className={`h-11 w-11 object-cover rounded-full cursor-pointer border-2 ${
                              profileDraft.avatarUrl === url ? 'border-sky-400' : 'border-transparent'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={saveProfileChanges}
                      className={`w-full py-2.5 rounded-xl text-sm font-bold text-white ${t.accentBg} hover:opacity-90`}
                    >
                      Save Profile
                    </button>
                  </div>
                )}

                {/* User's Own Posts */}
                <div className="mt-6 space-y-3">
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${t.textMuted}`}>My Posts</h4>
                  {posts.filter((p) => p.authorId === 'me').length === 0 ? (
                    <div className={`rounded-2xl border p-6 text-center text-sm ${t.modal} ${t.textMuted}`}>
                      You haven't posted anything yet.{' '}
                      <button onClick={() => setActiveView('feed')} className={`${t.accent} font-semibold hover:underline`}>
                        Go to Feed
                      </button>
                    </div>
                  ) : (
                    posts
                      .filter((p) => p.authorId === 'me')
                      .map((post) => (
                        <div key={post.id} className={`rounded-2xl border p-4 space-y-2 ${t.modal}`}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2">
                              <span className={t.textMuted}>{formatTime(post.timestamp)}</span>
                              <button
                                onClick={() => togglePostPrivacy(post.id)}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
                                  post.privacy === 'public'
                                    ? darkMode ? 'bg-sky-500/20 text-sky-300' : 'bg-blue-100 text-blue-600'
                                    : darkMode ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                {post.privacy === 'public' ? <Globe size={11} /> : <Users size={11} />}
                                {post.privacy === 'public' ? 'Public' : 'Friends'}
                              </button>
                            </span>
                            <button onClick={() => deletePost(post.id)} className="text-red-400 hover:underline">Delete</button>
                          </div>
                          {post.repostOf ? (
                            <p className="text-sm italic opacity-80">Reposted: {post.repostOf.text || '[Media Post]'}</p>
                          ) : (
                            <>
                              {post.text && <p className="text-sm whitespace-pre-wrap">{post.text}</p>}
                              {post.mediaType === 'image' && post.mediaUrl && (
                                <img src={post.mediaUrl} alt="" className="rounded-xl w-full max-h-64 object-cover" />
                              )}
                              {post.mediaType === 'video' && post.mediaUrl && (
                                <video src={post.mediaUrl} controls className="rounded-xl w-full max-h-64 bg-black" />
                              )}
                            </>
                          )}
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      ) : !activeChat ? (
        <main className={`flex-1 flex items-center justify-center ${t.bgApp}`}>
          <div className={`text-center p-6 rounded-2xl border ${t.modal}`}>
            <p className="font-semibold mb-2">No chat selected</p>
            <button onClick={() => { setComposeMode('chat'); setComposeModalOpen(true); }} className={`px-4 py-2 rounded-xl text-sm text-white ${t.accentBg}`}>
              Start a Chat
            </button>
          </div>
        </main>
      ) : (
        <main
          className={`${!mobileShowChat ? 'hidden md:flex' : 'flex'} flex-1 flex-col min-w-0 relative`}
          style={{ backgroundColor: t.wallpaper, backgroundImage: t.wallpaperPattern }}
        >
          {/* Chat Header */}
          <header className={`h-14 px-3 flex items-center justify-between border-b flex-shrink-0 z-10 ${t.bgHeader} ${t.border}`}>
            {selectionMode ? (
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <button onClick={() => { setSelectionMode(false); setSelectedMsgIds([]); }} className={`p-1.5 rounded-full ${t.hover}`}>
                    <X size={20} />
                  </button>
                  <span className="font-semibold text-sm">{selectedMsgIds.length} selected</span>
                </div>
                <button
                  onClick={bulkDeleteSelected}
                  disabled={selectedMsgIds.length === 0}
                  className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button onClick={() => setMobileShowChat(false)} className={`md:hidden p-1.5 rounded-full ${t.hover}`}>
                    <ArrowLeft size={20} />
                  </button>
                  <button onClick={() => setInfoOpen((v) => !v)} className="flex items-center gap-3 min-w-0 text-left flex-1">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${activeChat.avatarColor} flex items-center justify-center text-white font-semibold text-sm flex-shrink-0`}>
                      {activeChat.type === 'saved' ? <Bookmark size={18} /> : activeChat.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <h2 className="font-semibold text-[15px] truncate">{activeChat.name}</h2>
                        {activeChat.verified && <BadgeCheck size={15} className={t.accent} />}
                      </div>
                      <p className={`text-[12.5px] truncate ${t.textMuted}`}>
                        {activeChat.type === 'saved'
                          ? 'cloud storage'
                          : activeChat.type === 'group'
                          ? `${activeChat.memberCount || 0} members`
                          : activeChat.type === 'channel'
                          ? `${(activeChat.subscriberCount || 0).toLocaleString()} subscribers`
                          : activeChat.online
                          ? <span className={t.accent}>online</span>
                          : activeChat.lastSeen || 'last seen recently'}
                      </p>
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-1 relative">
                  <button onClick={() => setChatSearchOpen((v) => !v)} className={`p-2 rounded-full transition ${t.hover} ${chatSearchOpen ? t.accent : t.textMuted}`} title="Search in chat">
                    <Search size={19} />
                  </button>
                  <button onClick={() => startCall('voice', activeChat)} className={`p-2 rounded-full transition ${t.hover} ${t.textMuted}`} title="Voice call">
                    <Phone size={19} />
                  </button>
                  <button onClick={() => startCall('video', activeChat)} className={`p-2 rounded-full transition ${t.hover} ${t.textMuted} hidden sm:flex`} title="Video call">
                    <Video size={19} />
                  </button>
                  <button onClick={() => setInfoOpen((v) => !v)} className={`p-2 rounded-full transition ${t.hover} ${infoOpen ? t.accent : t.textMuted}`} title="Chat info">
                    <Info size={19} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMoreHeaderMenu((v) => !v);
                    }}
                    className={`p-2 rounded-full transition ${t.hover} ${t.textMuted}`}
                  >
                    <MoreVertical size={19} />
                  </button>

                  {moreHeaderMenu && (
                    <div className={`absolute right-0 top-12 w-48 rounded-xl border shadow-2xl py-1.5 z-30 ${t.modal}`} onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => { toggleMuteChat(activeChat.id); setMoreHeaderMenu(false); }} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
                        {activeChat.muted ? <Volume2 size={16} /> : <VolumeX size={16} />}
                        {activeChat.muted ? 'Unmute' : 'Mute'}
                      </button>
                      <button onClick={() => { setSelectionMode(true); setMoreHeaderMenu(false); }} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
                        <CheckSquare size={16} /> Select Messages
                      </button>
                      <button onClick={() => clearChatHistory(activeChat.id)} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
                        <Clock size={16} /> Clear History
                      </button>
                      <button onClick={() => deleteChat(activeChat.id)} className="w-full px-3.5 py-2 text-sm flex items-center gap-3 text-red-400 hover:bg-red-500/10">
                        <Trash2 size={16} /> Delete Chat
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </header>

          {/* Search in Chat Bar */}
          {chatSearchOpen && (
            <div className={`px-4 py-2 flex items-center gap-2 border-b ${t.bgHeader} ${t.borderSubtle}`}>
              <Search size={16} className={t.textMuted} />
              <input
                type="text"
                autoFocus
                value={chatSearchQuery}
                onChange={(e) => setChatSearchQuery(e.target.value)}
                placeholder="Search messages in this chat..."
                className="flex-1 bg-transparent outline-none text-sm"
              />
              <span className={`text-xs ${t.textMuted}`}>{visibleMessages.length} found</span>
              <button onClick={() => { setChatSearchOpen(false); setChatSearchQuery(''); }} className="p-1 opacity-70 hover:opacity-100">
                <X size={16} />
              </button>
            </div>
          )}

          {/* Pinned Message Banner */}
          {pinnedMessage && (
            <div onClick={() => jumpToMessage(pinnedMessage.id)} className={`px-4 py-2 flex items-center justify-between border-b cursor-pointer ${t.bgHeader} ${t.borderSubtle} text-sm`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-0.5 h-7 rounded-full ${t.accentBg}`} />
                <div className="min-w-0">
                  <p className={`text-xs font-semibold ${t.accent}`}>Pinned Message</p>
                  <p className={`text-xs truncate ${t.textMuted}`}>{pinnedMessage.text || pinnedMessage.question || `[${pinnedMessage.type}]`}</p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  pinMessage(pinnedMessage.id);
                }}
                className={`p-1 rounded-full ${t.hover} ${t.textMuted}`}
                title="Unpin"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-14 py-4 space-y-2" style={{ fontSize: `${fontSize}px` }}>
            {groupedMessages.map((item) => {
              if (item.type === 'divider') {
                return (
                  <div key={item.id} className="flex justify-center my-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md ${darkMode ? 'bg-[#182533]/80 text-white/90' : 'bg-black/25 text-white'}`}>
                      {item.label}
                    </span>
                  </div>
                );
              }
              const msg = item.data;
              const isOwn = msg.sender === 'me';
              const isVoicePlaying = playingVoiceId === msg.id;
              const isSelected = selectedMsgIds.includes(msg.id);

              return (
                <div
                  id={`msg-${msg.id}`}
                  key={msg.id}
                  onClick={() => {
                    if (selectionMode) {
                      setSelectedMsgIds((prev) => (prev.includes(msg.id) ? prev.filter((id) => id !== msg.id) : [...prev, msg.id]));
                    }
                  }}
                  className={`flex items-end gap-2 ${isOwn ? 'justify-end' : 'justify-start'} group transition-colors rounded-xl ${
                    highlightedMsgId === msg.id ? 'bg-sky-500/20 p-1' : ''
                  }`}
                >
                  {selectionMode && (
                    <button className={`mb-2 ${t.accent}`}>
                      {isSelected ? <CheckSquare size={18} /> : <Square size={18} className={t.textMuted} />}
                    </button>
                  )}

                  <div className="relative max-w-[85%] sm:max-w-[70%] lg:max-w-[62%]">
                    {!selectionMode && (
                      <div
                        className={`hidden group-hover:flex items-center gap-0.5 absolute top-0 ${
                          isOwn ? '-left-24' : '-right-24'
                        } p-1 rounded-full shadow-md z-10 ${darkMode ? 'bg-[#17212b] border border-[#242f3d]' : 'bg-white border border-gray-200'}`}
                      >
                        <button onClick={() => setReplyingTo(msg)} className={`p-1 rounded-full ${t.hover}`} title="Reply">
                          <Reply size={14} />
                        </button>
                        <button onClick={() => toggleReaction(msg.id, '👍')} className={`p-1 rounded-full ${t.hover}`} title="Like">
                          <Smile size={14} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setContextMenu({ msg, x: e.clientX, y: e.clientY });
                          }}
                          className={`p-1 rounded-full ${t.hover}`}
                          title="More"
                        >
                          <MoreVertical size={14} />
                        </button>
                      </div>
                    )}

                    <div
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setContextMenu({ msg, x: e.clientX, y: e.clientY });
                      }}
                      className={`rounded-2xl px-3.5 py-2 leading-relaxed ${
                        msg.type === 'sticker'
                          ? 'bg-transparent shadow-none px-1'
                          : isOwn
                          ? `${t.bubbleOut} rounded-br-sm`
                          : `${t.bubbleIn} rounded-bl-sm`
                      }`}
                    >
                      {activeChat.type === 'group' && !isOwn && (
                        <p className={`text-[12.5px] font-semibold mb-0.5 ${msg.senderColor || 'text-sky-400'}`}>{msg.senderName}</p>
                      )}
                      {msg.forwardedFrom && (
                        <p className={`text-[12px] italic mb-1 flex items-center gap-1 ${t.accent}`}>
                          <Forward size={12} /> Forwarded from {msg.forwardedFrom}
                        </p>
                      )}
                      {msg.replyTo && (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            jumpToMessage(msg.replyTo.id);
                          }}
                          className={`mb-1.5 pl-2.5 pr-2 py-1 rounded border-l-2 cursor-pointer ${
                            darkMode ? 'border-sky-400 bg-black/20' : 'border-[#3390ec] bg-black/5'
                          }`}
                        >
                          <p className={`text-[12px] font-semibold ${t.accent}`}>{msg.replyTo.senderName}</p>
                          <p className={`text-[12px] truncate ${t.textMuted}`}>{msg.replyTo.text}</p>
                        </div>
                      )}

                      {msg.type === 'sticker' && (
                        <div className="text-center">
                          <span className="text-7xl leading-none block">{msg.emoji}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full inline-block mt-1 bg-black/35 text-white">{msg.label}</span>
                        </div>
                      )}
                      {msg.type === 'gif' && (
                        <div className={`w-48 h-28 rounded-xl bg-gradient-to-br ${msg.bg} flex flex-col items-center justify-center text-white shadow-inner`}>
                          <span className="text-4xl">{msg.emoji}</span>
                          <span className="text-xs font-bold mt-1 tracking-wide">{msg.title}</span>
                        </div>
                      )}
                      {msg.type === 'image' && (
                        <div className="space-y-1.5">
                          <img
                            src={msg.imageUrl}
                            alt="attachment"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxImg(msg.imageUrl);
                            }}
                            className="rounded-xl max-h-72 w-full object-cover cursor-pointer hover:opacity-95 transition"
                          />
                          {msg.text && <RichText text={msg.text} isOwn={isOwn} isDark={darkMode} />}
                        </div>
                      )}
                      {msg.type === 'file' && (
                        <div className="flex items-center gap-3 py-1">
                          <div className={`w-11 h-11 rounded-full ${t.accentBg} text-white flex items-center justify-center flex-shrink-0`}>
                            <FileText size={20} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm truncate">{msg.fileName}</p>
                            <p className={`text-xs ${t.textMuted}`}>{msg.fileSize}</p>
                          </div>
                          <button onClick={() => showToast(`Downloading ${msg.fileName}`)} className={`p-1.5 rounded-full ${t.hover}`}>
                            <Download size={16} />
                          </button>
                        </div>
                      )}
                      {msg.type === 'location' && (
                        <div className="flex items-center gap-3 py-1">
                          <div className="w-11 h-11 rounded-xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                            <MapPin size={22} />
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{msg.label || 'Shared Location'}</p>
                            <p className={`text-xs ${t.textMuted}`}>{msg.coords || '10.9167° N, 121.9833° E'}</p>
                          </div>
                        </div>
                      )}
                      {msg.type === 'contact' && (
                        <div className="flex items-center gap-3 py-1">
                          <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${msg.color || 'from-sky-400 to-blue-600'} text-white flex items-center justify-center font-bold text-sm flex-shrink-0`}>
                            {msg.initials}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{msg.contactName}</p>
                            <p className={`text-xs ${t.textMuted}`}>{msg.phone}</p>
                          </div>
                        </div>
                      )}
                      {msg.type === 'voice' && (
                        <div className="flex items-center gap-3 py-1 min-w-[230px]">
                          <button onClick={() => setPlayingVoiceId(isVoicePlaying ? null : msg.id)} className={`w-10 h-10 rounded-full ${t.accentBg} text-white flex items-center justify-center flex-shrink-0`}>
                            {isVoicePlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                          </button>
                          <div className="flex-1">
                            <div className="flex items-center gap-[3px] h-7">
                              {(msg.waveform || []).map((h, idx) => {
                                const pct = (idx / msg.waveform.length) * 100;
                                const activeBar = isVoicePlaying && pct <= voiceProgress;
                                return (
                                  <span
                                    key={idx}
                                    className={`w-[3px] rounded-full transition-all ${
                                      activeBar ? (darkMode ? 'bg-sky-300' : 'bg-[#3390ec]') : darkMode ? 'bg-white/30' : 'bg-black/20'
                                    }`}
                                    style={{ height: `${Math.max(16, h * 0.28)}px` }}
                                  />
                                );
                              })}
                            </div>
                            <div className="flex items-center justify-between">
                              <span className={`text-[11px] ${t.textMuted}`}>{formatTimer(msg.duration)}</span>
                              <button
                                onClick={() => setVoiceSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1))}
                                className={`text-[10px] font-bold px-1.5 rounded ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}
                              >
                                {voiceSpeed}x
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                      {msg.type === 'poll' && (() => {
                        const totalVotes = (msg.options || []).reduce((s, o) => s + o.votes, 0);
                        return (
                          <div className="min-w-[240px] space-y-2 py-1">
                            <p className="font-semibold text-[15px]">{msg.question}</p>
                            <p className={`text-[11.5px] ${t.textMuted}`}>
                              {msg.anonymous !== false ? 'Anonymous Poll' : 'Public Poll'} • {totalVotes} votes
                            </p>
                            <div className="space-y-1.5 pt-1">
                              {(msg.options || []).map((opt) => {
                                const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                                const voted = Array.isArray(msg.userVotedOptionIds)
                                  ? msg.userVotedOptionIds.includes(opt.id)
                                  : msg.userVotedOptionId === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    onClick={() => votePoll(msg.id, opt.id)}
                                    className={`w-full text-left rounded-lg p-2 relative overflow-hidden border transition ${
                                      voted
                                        ? darkMode ? 'border-sky-400 bg-sky-500/15' : 'border-[#3390ec] bg-blue-50'
                                        : darkMode ? 'border-white/10 bg-black/15 hover:bg-black/25' : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                                    }`}
                                  >
                                    <div
                                      className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                                        voted ? (darkMode ? 'bg-sky-500/25' : 'bg-[#3390ec]/20') : darkMode ? 'bg-white/10' : 'bg-gray-200/70'
                                      }`}
                                      style={{ width: `${pct}%` }}
                                    />
                                    <div className="relative flex items-center justify-between gap-2 text-[13px]">
                                      <span className="font-medium">{opt.text}</span>
                                      <span className="font-semibold text-xs">{pct}%</span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}
                      {msg.type === 'text' && <RichText text={msg.text} isOwn={isOwn} isDark={darkMode} />}

                      <div
                        className={`flex items-center justify-end gap-1 mt-1 text-[11px] ${
                          msg.type === 'sticker'
                            ? 'bg-black/35 text-white px-2 py-0.5 rounded-full w-fit ml-auto'
                            : isOwn
                            ? darkMode ? 'text-sky-200/80' : 'text-emerald-700/80'
                            : t.textMuted
                        }`}
                      >
                        {msg.views && <span>👁 {msg.views}</span>}
                        {msg.edited && <span>edited</span>}
                        <span>{formatTime(msg.timestamp)}</span>
                        {isOwn && (msg.status === 'read' ? <CheckCheck size={14} /> : <Check size={14} />)}
                      </div>

                      {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {Object.entries(msg.reactions).map(([emoji, count]) => (
                            <button
                              key={emoji}
                              onClick={() => toggleReaction(msg.id, emoji)}
                              className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 transition ${
                                darkMode ? 'bg-[#2b5278]/70 hover:bg-[#2b5278] text-white' : 'bg-blue-100 hover:bg-blue-200 text-[#3390ec]'
                              }`}
                            >
                              <span>{emoji}</span>
                              <span className="font-semibold">{count}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Composer */}
          <div className="px-3 sm:px-6 lg:px-14 pb-3 pt-1 relative">
            {emojiPickerOpen && (
              <div className={`absolute bottom-16 left-4 sm:left-14 w-72 rounded-2xl shadow-2xl border overflow-hidden z-30 ${t.modal}`}>
                <div className={`flex border-b ${t.borderSubtle}`}>
                  {['emoji', 'sticker', 'gif'].map((tab) => (
                    <button key={tab} onClick={() => setEmojiTab(tab)} className={`flex-1 py-2 text-xs font-semibold capitalize ${emojiTab === tab ? t.accent : t.textMuted}`}>
                      {tab === 'gif' ? 'GIFs' : `${tab}s`}
                    </button>
                  ))}
                </div>
                {emojiTab === 'emoji' && (
                  <div className="p-2.5 grid grid-cols-6 gap-1 max-h-52 overflow-y-auto">
                    {EMOJI_PICKER.map((em) => (
                      <button key={em} onClick={() => handleInputChange(inputText + em)} className={`text-xl p-1.5 rounded-lg ${t.hover}`}>
                        {em}
                      </button>
                    ))}
                  </div>
                )}
                {emojiTab === 'sticker' && (
                  <div className="p-2.5 grid grid-cols-3 gap-2 max-h-52 overflow-y-auto">
                    {STICKERS.map((st) => (
                      <button key={st.id} onClick={() => { sendMessage({ type: 'sticker', emoji: st.emoji, label: st.label }); setEmojiPickerOpen(false); }} className={`p-2 rounded-xl flex flex-col items-center gap-1 ${t.hover}`}>
                        <span className="text-4xl">{st.emoji}</span>
                        <span className={`text-[10px] ${t.textMuted}`}>{st.label}</span>
                      </button>
                    ))}
                  </div>
                )}
                {emojiTab === 'gif' && (
                  <div className="p-2.5 grid grid-cols-2 gap-2 max-h-52 overflow-y-auto">
                    {GIF_CARDS.map((g) => (
                      <button key={g.id} onClick={() => { sendMessage({ type: 'gif', title: g.title, bg: g.bg, emoji: g.emoji }); setEmojiPickerOpen(false); }} className={`h-20 rounded-xl bg-gradient-to-br ${g.bg} text-white flex flex-col items-center justify-center hover:scale-105 transition`}>
                        <span className="text-2xl">{g.emoji}</span>
                        <span className="text-[11px] font-bold mt-0.5">{g.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {attachMenuOpen && (
              <div className={`absolute bottom-16 right-16 sm:right-24 w-48 rounded-2xl shadow-2xl border py-1.5 z-30 ${t.modal}`}>
                <button onClick={() => photoInputRef.current?.click()} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
                  <ImageIcon size={17} className="text-blue-400" /> Photo or Video
                </button>
                <button onClick={() => fileInputRef.current?.click()} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
                  <FileText size={17} className="text-emerald-400" /> File
                </button>
                <button onClick={() => { setAttachMenuOpen(false); setPollModalOpen(true); }} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
                  <BarChart2 size={17} className="text-amber-400" /> Poll
                </button>
                <button
                  onClick={() => {
                    const c = contacts[0];
                    sendMessage({ type: 'contact', contactName: c.name, phone: c.phone, initials: c.initials, color: c.color });
                    setAttachMenuOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}
                >
                  <UserPlus size={17} className="text-purple-400" /> Contact
                </button>
                <button
                  onClick={() => {
                    sendMessage({ type: 'location', label: 'Patnongon, Antique', coords: '10.9167° N, 121.9833° E' });
                    setAttachMenuOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}
                >
                  <MapPin size={17} className="text-rose-400" /> Location
                </button>
              </div>
            )}

            <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />

            {showFormatBar && (
              <div className={`mb-1.5 px-2 py-1 rounded-xl inline-flex items-center gap-1 border ${t.bgHeader} ${t.borderSubtle}`}>
                <button onClick={() => applyFormat('**')} className={`p-1.5 rounded-lg ${t.hover}`} title="Bold"><Bold size={15} /></button>
                <button onClick={() => applyFormat('*')} className={`p-1.5 rounded-lg ${t.hover}`} title="Italic"><Italic size={15} /></button>
                <button onClick={() => applyFormat('`')} className={`p-1.5 rounded-lg ${t.hover}`} title="Monospace"><Code size={15} /></button>
                <button onClick={() => applyFormat('||')} className={`p-1.5 rounded-lg ${t.hover}`} title="Spoiler"><EyeOff size={15} /></button>
              </div>
            )}

            {(replyingTo || editingMsg) && (
              <div className={`mb-1.5 px-3 py-2 rounded-t-2xl rounded-b-lg flex items-center justify-between border ${t.bgHeader} ${t.borderSubtle}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  {editingMsg ? <Edit2 size={16} className={t.accent} /> : <Reply size={16} className={t.accent} />}
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold ${t.accent}`}>{editingMsg ? 'Edit Message' : `Reply to ${replyingTo.senderName}`}</p>
                    <p className={`text-xs truncate ${t.textMuted}`}>{editingMsg ? editingMsg.text : replyingTo.text || `[${replyingTo.type}]`}</p>
                  </div>
                </div>
                <button onClick={() => { setReplyingTo(null); setEditingMsg(null); if (editingMsg) handleInputChange(''); }} className={`p-1 rounded-full ${t.hover}`}>
                  <X size={16} />
                </button>
              </div>
            )}

            <div className="flex items-end gap-2">
              <div className={`flex-1 flex items-center gap-1 px-2.5 py-2 rounded-2xl shadow-md ${t.bgHeader}`}>
                {isRecording ? (
                  <div className="flex-1 flex items-center justify-between px-2 py-1">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-sm font-semibold">{formatTimer(recordSeconds)}</span>
                      <span className={`text-xs ${t.textMuted}`}>Recording voice message...</span>
                    </div>
                    <button onClick={() => setIsRecording(false)} className="text-xs font-semibold text-red-400 hover:text-red-500 px-2">Cancel</button>
                  </div>
                ) : (
                  <>
                    <button onClick={() => { setEmojiPickerOpen((v) => !v); setAttachMenuOpen(false); }} className={`p-2 rounded-full transition ${t.hover} ${emojiPickerOpen ? t.accent : t.textMuted}`}>
                      <Smile size={21} />
                    </button>
                    <textarea
                      ref={textareaRef}
                      rows={1}
                      value={inputText}
                      onChange={(e) => handleInputChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage();
                        }
                      }}
                      placeholder="Write a message..."
                      className="flex-1 bg-transparent outline-none resize-none text-[14.5px] max-h-28 py-1"
                    />
                    <button onClick={() => setShowFormatBar((v) => !v)} className={`p-1.5 rounded-full transition text-xs font-bold ${t.hover} ${showFormatBar ? t.accent : t.textMuted}`} title="Formatting">
                      Aa
                    </button>
                    <button onClick={() => { setAttachMenuOpen((v) => !v); setEmojiPickerOpen(false); }} className={`p-2 rounded-full transition ${t.hover} ${attachMenuOpen ? t.accent : t.textMuted}`}>
                      <Paperclip size={20} />
                    </button>
                  </>
                )}
              </div>

              {isRecording ? (
                <button onClick={stopAndSendRecording} className="w-12 h-12 rounded-full bg-emerald-500 text-white shadow-md flex items-center justify-center hover:scale-105 transition flex-shrink-0" title="Send voice note">
                  <Send size={20} />
                </button>
              ) : inputText.trim() ? (
                <button onClick={() => sendMessage()} className={`w-12 h-12 rounded-full ${t.accentBg} text-white shadow-md flex items-center justify-center hover:scale-105 transition flex-shrink-0`} title="Send message">
                  <Send size={20} />
                </button>
              ) : (
                <button onClick={() => setIsRecording(true)} className={`w-12 h-12 rounded-full ${t.bgHeader} ${t.textMuted} shadow-md flex items-center justify-center hover:scale-105 transition flex-shrink-0`} title="Record voice message">
                  <Mic size={21} />
                </button>
              )}
            </div>
          </div>
        </main>
      )}

      {/* Right Sidebar: Chat Info */}
      {infoOpen && activeView === 'chats' && activeChat && (
        <aside className={`hidden lg:flex w-[320px] flex-shrink-0 flex-col border-l ${t.bgSidebar} ${t.border} overflow-y-auto`}>
          <div className={`h-14 px-4 flex items-center justify-between border-b ${t.borderSubtle}`}>
            <span className="font-semibold text-[15px]">
              {activeChat.type === 'group' ? 'Group Info' : activeChat.type === 'channel' ? 'Channel Info' : 'User Info'}
            </span>
            <button onClick={() => setInfoOpen(false)} className={`p-1.5 rounded-full ${t.hover}`}>
              <X size={19} />
            </button>
          </div>
          <div className="p-5 flex flex-col items-center text-center border-b border-dashed border-gray-500/20">
            <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${activeChat.avatarColor} flex items-center justify-center text-white text-3xl font-bold shadow-md mb-3`}>
              {activeChat.type === 'saved' ? <Bookmark size={38} /> : activeChat.initials}
            </div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-lg">{activeChat.name}</h3>
              {activeChat.verified && <BadgeCheck size={17} className={t.accent} />}
            </div>
            <p className={`text-xs mt-0.5 ${t.textMuted}`}>{activeChat.username}</p>
            {activeChat.phone && <p className={`text-xs mt-1 ${t.textMuted}`}>{activeChat.phone}</p>}
            <p className={`text-sm mt-3 leading-relaxed ${t.textMuted}`}>{activeChat.bio}</p>
          </div>

          <div className={`p-2 border-b ${t.borderSubtle}`}>
            <button onClick={() => toggleMuteChat(activeChat.id)} className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-sm ${t.hover}`}>
              <span className="flex items-center gap-3">
                {activeChat.muted ? <BellOff size={18} className={t.textMuted} /> : <Bell size={18} className={t.accent} />}
                Notifications
              </span>
              <span className={`text-xs font-semibold ${activeChat.muted ? t.textMuted : t.accent}`}>{activeChat.muted ? 'Off' : 'On'}</span>
            </button>
            <button onClick={() => togglePinChat(activeChat.id)} className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-sm ${t.hover}`}>
              <span className="flex items-center gap-3"><Pin size={18} className={t.textMuted} /> Pin Chat</span>
              <span className={`text-xs font-semibold ${activeChat.pinned ? t.accent : t.textMuted}`}>{activeChat.pinned ? 'Pinned' : 'No'}</span>
            </button>
          </div>

          <div className={`flex border-b ${t.borderSubtle} text-xs font-semibold`}>
            {['media', 'files', 'links', 'voice', ...(activeChat.type === 'group' ? ['members'] : [])].map((tab) => (
              <button key={tab} onClick={() => setInfoTab(tab)} className={`flex-1 py-2.5 capitalize relative ${infoTab === tab ? t.accent : t.textMuted}`}>
                {tab}
                {infoTab === tab && <span className={`absolute bottom-0 inset-x-2 h-[2px] ${t.accentBg}`} />}
              </button>
            ))}
          </div>

          <div className="p-3 flex-1">
            {infoTab === 'media' && (
              <div className="grid grid-cols-3 gap-1.5">
                {(activeChat.messages || []).filter((m) => m.type === 'image').map((m) => (
                  <img key={m.id} src={m.imageUrl} alt="" onClick={() => setLightboxImg(m.imageUrl)} className="aspect-square object-cover rounded-lg cursor-pointer" />
                ))}
                {(activeChat.messages || []).filter((m) => m.type === 'image').length === 0 && (
                  <p className={`col-span-3 text-center text-xs py-6 ${t.textMuted}`}>No shared media yet</p>
                )}
              </div>
            )}
            {infoTab === 'files' && (
              <div className="space-y-2">
                {(activeChat.messages || []).filter((m) => m.type === 'file').map((m) => (
                  <div key={m.id} className={`flex items-center gap-2.5 p-2 rounded-lg ${t.hover}`}>
                    <FileText size={18} className={t.accent} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{m.fileName}</p>
                      <p className={`text-[11px] ${t.textMuted}`}>{m.fileSize}</p>
                    </div>
                  </div>
                ))}
                {(activeChat.messages || []).filter((m) => m.type === 'file').length === 0 && (
                  <p className={`text-center text-xs py-6 ${t.textMuted}`}>No files shared yet</p>
                )}
              </div>
            )}
            {infoTab === 'links' && (
              <div className="space-y-2">
                {(activeChat.messages || []).filter((m) => m.text?.includes('http')).map((m) => (
                  <div key={m.id} className={`flex items-center gap-2.5 p-2 rounded-lg ${t.hover}`}>
                    <LinkIcon size={16} className={t.accent} />
                    <p className="text-xs truncate">{m.text.match(/https?:\/\/[^\s]+/)?.[0]}</p>
                  </div>
                ))}
                {(activeChat.messages || []).filter((m) => m.text?.includes('http')).length === 0 && (
                  <p className={`text-center text-xs py-6 ${t.textMuted}`}>No links shared yet</p>
                )}
              </div>
            )}
            {infoTab === 'voice' && (
              <div className="space-y-2">
                {(activeChat.messages || []).filter((m) => m.type === 'voice').map((m) => (
                  <div key={m.id} className={`flex items-center justify-between p-2 rounded-lg ${t.hover}`}>
                    <div className="flex items-center gap-2.5">
                      <Mic size={16} className={t.accent} />
                      <span className="text-xs">{m.senderName}</span>
                    </div>
                    <span className={`text-xs ${t.textMuted}`}>{formatTimer(m.duration)}</span>
                  </div>
                ))}
                {(activeChat.messages || []).filter((m) => m.type === 'voice').length === 0 && (
                  <p className={`text-center text-xs py-6 ${t.textMuted}`}>No voice messages yet</p>
                )}
              </div>
            )}
            {infoTab === 'members' && activeChat.members && (
              <div className="space-y-2">
                {activeChat.members.map((mem, i) => (
                  <div key={i} className={`flex items-center gap-2.5 p-1.5 rounded-lg ${t.hover}`}>
                    <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${mem.color} flex items-center justify-center text-white text-xs font-semibold`}>
                      {mem.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{mem.name}</p>
                      <p className={`text-[11px] ${mem.online ? t.accent : t.textMuted}`}>{mem.online ? 'online' : 'offline'}</p>
                    </div>
                    <span className={`text-[10px] ${t.textMuted}`}>{mem.role}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Hamburger Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <div className={`relative w-72 max-w-[82vw] h-full flex flex-col shadow-2xl ${t.bgSidebar}`}>
            <div className={`p-5 bg-gradient-to-br ${darkMode ? 'from-[#1f3042] to-[#17212b]' : 'from-[#3390ec] to-[#2176d2]'} text-white`}>
              <div className="flex items-center justify-between mb-4">
                <button onClick={() => { setActiveView('profile'); setDrawerOpen(false); }} className="rounded-full overflow-hidden hover:opacity-90 transition">
                  {userProfile.avatarUrl ? (
                    <img src={userProfile.avatarUrl} alt="" className="w-14 h-14 rounded-full object-cover border-2 border-white/30" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">{userProfile.initials}</div>
                  )}
                </button>
                <button onClick={() => setDarkMode((d) => !d)} className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition">
                  {darkMode ? <Sun size={19} /> : <Moon size={19} />}
                </button>
              </div>
              <p className="font-bold text-base">{userProfile.name}</p>
              <p className="text-xs text-white/75">{userProfile.username} • {userProfile.phone}</p>
            </div>

            <div className="flex-1 py-2 space-y-0.5 text-sm">
              {[
                { icon: User, label: 'My Profile', action: () => { setActiveView('profile'); setDrawerOpen(false); } },
                { icon: Newspaper, label: 'Feed', action: () => { setActiveView('feed'); setDrawerOpen(false); } },
                { icon: Users, label: 'New Group', action: () => { setActiveView('chats'); setComposeMode('group'); setComposeModalOpen(true); setDrawerOpen(false); } },
                { icon: Megaphone, label: 'New Channel', action: () => { setActiveView('chats'); setComposeMode('channel'); setComposeModalOpen(true); setDrawerOpen(false); } },
                { icon: UserPlus, label: 'Contacts', action: () => { setContactsModalOpen(true); setDrawerOpen(false); } },
                { icon: PhoneCall, label: 'Calls', action: () => { setCallsLogOpen(true); setDrawerOpen(false); } },
                { icon: Bookmark, label: 'Saved Messages', action: () => { selectChat('saved'); setDrawerOpen(false); } },
                { icon: Settings, label: 'Settings', action: () => { setSettingsModalOpen(true); setDrawerOpen(false); } },
              ].map((item, i) => (
                <button key={i} onClick={item.action} className={`w-full px-5 py-3 flex items-center gap-4 ${t.hover}`}>
                  <item.icon size={19} className={t.textMuted} />
                  <span>{item.label}</span>
                </button>
              ))}
              <div className={`my-2 border-t ${t.borderSubtle}`} />
              <div className={`w-full px-5 py-3 flex items-center justify-between ${t.hover}`}>
                <span className="flex items-center gap-4">
                  {darkMode ? <Moon size={19} className={t.textMuted} /> : <Sun size={19} className={t.textMuted} />}
                  Night Mode
                </span>
                <button onClick={() => setDarkMode((d) => !d)} className={`w-10 h-5 rounded-full p-0.5 transition ${darkMode ? 'bg-[#5288c1]' : 'bg-gray-300'}`}>
                  <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
            <div className={`px-5 py-3 text-xs ${t.textMuted} border-t ${t.borderSubtle}`}>
              Telegram Web Clone • Saved Locally
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Chat Context Menu */}
      {chatContextMenu && (
        <div
          className={`fixed z-50 w-48 rounded-xl shadow-2xl border py-1.5 ${t.modal}`}
          style={{ top: Math.min(chatContextMenu.y, window.innerHeight - 230), left: Math.min(chatContextMenu.x, window.innerWidth - 200) }}
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={() => togglePinChat(chatContextMenu.chat.id)} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
            <Pin size={15} /> {chatContextMenu.chat.pinned ? 'Unpin' : 'Pin'}
          </button>
          <button onClick={() => toggleMuteChat(chatContextMenu.chat.id)} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
            {chatContextMenu.chat.muted ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {chatContextMenu.chat.muted ? 'Unmute' : 'Mute'}
          </button>
          <button onClick={() => toggleArchiveChat(chatContextMenu.chat.id)} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
            <Archive size={15} /> {chatContextMenu.chat.archived ? 'Unarchive' : 'Archive'}
          </button>
          <button onClick={() => deleteChat(chatContextMenu.chat.id)} className="w-full px-3.5 py-2 text-sm flex items-center gap-3 text-red-400 hover:bg-red-500/10">
            <Trash2 size={15} /> Delete Chat
          </button>
        </div>
      )}

      {/* Message Context Menu */}
      {contextMenu && (
        <div
          className={`fixed z-50 w-52 rounded-xl shadow-2xl border py-1.5 ${t.modal}`}
          style={{ top: Math.min(contextMenu.y, window.innerHeight - 330), left: Math.min(contextMenu.x, window.innerWidth - 220) }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={`flex items-center justify-around px-2 py-1.5 mb-1 border-b ${t.borderSubtle}`}>
            {EMOJI_REACTIONS.map((em) => (
              <button key={em} onClick={() => toggleReaction(contextMenu.msg.id, em)} className="text-lg hover:scale-125 transition">
                {em}
              </button>
            ))}
          </div>
          <button onClick={() => { setReplyingTo(contextMenu.msg); setContextMenu(null); }} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
            <Reply size={15} /> Reply
          </button>
          {contextMenu.msg.sender === 'me' && contextMenu.msg.type === 'text' && (
            <button onClick={() => { setEditingMsg(contextMenu.msg); setInputText(contextMenu.msg.text); setContextMenu(null); }} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
              <Edit2 size={15} /> Edit
            </button>
          )}
          <button onClick={() => { setForwardModalMsg(contextMenu.msg); setContextMenu(null); }} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
            <Forward size={15} /> Forward
          </button>
          {contextMenu.msg.text && (
            <button onClick={() => copyMessageText(contextMenu.msg.text)} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
              <Copy size={15} /> Copy Text
            </button>
          )}
          <button onClick={() => pinMessage(contextMenu.msg.id)} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
            <Pin size={15} /> {activeChat?.pinnedMessageId === contextMenu.msg.id ? 'Unpin' : 'Pin'}
          </button>
          <button onClick={() => { setSelectionMode(true); setSelectedMsgIds([contextMenu.msg.id]); setContextMenu(null); }} className={`w-full px-3.5 py-2 text-sm flex items-center gap-3 ${t.hover}`}>
            <CheckSquare size={15} /> Select
          </button>
          <button onClick={() => deleteMessage(contextMenu.msg.id)} className="w-full px-3.5 py-2 text-sm flex items-center gap-3 text-red-400 hover:bg-red-500/10">
            <Trash2 size={15} /> Delete
          </button>
        </div>
      )}

      {/* Compose Modal */}
      {composeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className={`w-full max-w-sm rounded-2xl border shadow-2xl p-5 ${t.modal}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">New Conversation</h3>
              <button onClick={() => setComposeModalOpen(false)} className={`p-1 rounded-full ${t.hover}`}><X size={18} /></button>
            </div>
            <div className="flex gap-1.5 mb-4">
              {['chat', 'group', 'channel'].map((mode) => (
                <button key={mode} onClick={() => setComposeMode(mode)} className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize ${composeMode === mode ? `${t.accentBg} text-white` : `${t.bgInput} ${t.textMuted}`}`}>
                  {mode}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              <input type="text" placeholder={`${composeMode.charAt(0).toUpperCase() + composeMode.slice(1)} name`} value={newChatName} onChange={(e) => setNewChatName(e.target.value)} className={`w-full px-3.5 py-2.5 rounded-xl text-sm outline-none ${t.bgInput}`} />
              <textarea rows={2} placeholder="Description / bio (optional)" value={newChatBio} onChange={(e) => setNewChatBio(e.target.value)} className={`w-full px-3.5 py-2.5 rounded-xl text-sm outline-none resize-none ${t.bgInput}`} />
              {composeMode === 'group' && (
                <div className="max-h-32 overflow-y-auto space-y-1">
                  <p className={`text-xs font-semibold ${t.textMuted}`}>Add Members:</p>
                  {contacts.map((c) => {
                    const checked = selectedGroupMembers.some((m) => m.id === c.id);
                    return (
                      <button key={c.id} onClick={() => setSelectedGroupMembers((prev) => (checked ? prev.filter((m) => m.id !== c.id) : [...prev, c]))} className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs ${t.hover}`}>
                        <span>{c.name}</span>
                        {checked ? <CheckSquare size={15} className={t.accent} /> : <Square size={15} className={t.textMuted} />}
                      </button>
                    );
                  })}
                </div>
              )}
              <button onClick={createNewConversation} className={`w-full py-2.5 rounded-xl ${t.accentBg} text-white font-semibold text-sm hover:opacity-90 transition`}>
                Create {composeMode.charAt(0).toUpperCase() + composeMode.slice(1)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Poll Modal */}
      {pollModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className={`w-full max-w-sm rounded-2xl border shadow-2xl p-5 ${t.modal}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">Create a Poll</h3>
              <button onClick={() => setPollModalOpen(false)} className={`p-1 rounded-full ${t.hover}`}><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Ask a question..." value={pollQuestion} onChange={(e) => setPollQuestion(e.target.value)} className={`w-full px-3.5 py-2.5 rounded-xl text-sm outline-none ${t.bgInput}`} />
              <div className="space-y-2">
                {pollOptions.map((opt, idx) => (
                  <input key={idx} type="text" placeholder={`Option ${idx + 1}`} value={opt} onChange={(e) => { const next = [...pollOptions]; next[idx] = e.target.value; setPollOptions(next); }} className={`w-full px-3.5 py-2 rounded-xl text-sm outline-none ${t.bgInput}`} />
                ))}
              </div>
              {pollOptions.length < 5 && (
                <button onClick={() => setPollOptions([...pollOptions, ''])} className={`text-xs font-semibold flex items-center gap-1 ${t.accent}`}>
                  <Plus size={14} /> Add Option
                </button>
              )}
              <div className="flex items-center justify-between text-xs pt-1">
                <span>Anonymous Voting</span>
                <input type="checkbox" checked={pollAnon} onChange={(e) => setPollAnon(e.target.checked)} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span>Multiple Choice</span>
                <input type="checkbox" checked={pollMulti} onChange={(e) => setPollMulti(e.target.checked)} />
              </div>
              <button onClick={createPoll} className={`w-full py-2.5 rounded-xl ${t.accentBg} text-white font-semibold text-sm hover:opacity-90 transition`}>
                Send Poll
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contacts Modal */}
      {contactsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className={`w-full max-w-sm rounded-2xl border shadow-2xl p-4 ${t.modal}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base">Contacts</h3>
              <button onClick={() => setContactsModalOpen(false)} className={`p-1 rounded-full ${t.hover}`}><X size={18} /></button>
            </div>
            <div className="space-y-1 max-h-72 overflow-y-auto">
              {contacts.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    const existing = chats.find((ch) => ch.name === c.name);
                    if (existing) selectChat(existing.id);
                    else {
                      const newId = generateId();
                      setChats((prev) => [
                        { id: newId, type: 'personal', name: c.name, username: c.username, phone: c.phone, avatarColor: c.color, initials: c.initials, bio: 'Telegram User', online: c.online, pinned: false, muted: false, archived: false, unreadCount: 0, folder: ['personal'], messages: [] },
                        ...prev,
                      ]);
                      setActiveChatId(newId);
                      setActiveView('chats');
                      setMobileShowChat(true);
                    }
                    setContactsModalOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 p-2 rounded-xl ${t.hover}`}
                >
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${c.color} flex items-center justify-center text-white text-xs font-bold`}>{c.initials}</div>
                  <div className="text-left">
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className={`text-xs ${c.online ? t.accent : t.textMuted}`}>{c.online ? 'online' : 'offline'}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Calls Modal */}
      {callsLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className={`w-full max-w-sm rounded-2xl border shadow-2xl p-4 ${t.modal}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base">Calls</h3>
              <button onClick={() => setCallsLogOpen(false)} className={`p-1 rounded-full ${t.hover}`}><X size={18} /></button>
            </div>
            <div className="space-y-1 max-h-72 overflow-y-auto">
              {callHistory.map((call) => (
                <div key={call.id} className={`flex items-center justify-between p-2 rounded-xl ${t.hover}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${call.color} flex items-center justify-center text-white text-xs font-bold`}>{call.initials}</div>
                    <div>
                      <p className="text-sm font-medium">{call.name}</p>
                      <p className={`text-xs flex items-center gap-1 ${t.textMuted}`}>
                        {call.direction === 'incoming' ? <PhoneIncoming size={12} /> : <PhoneOutgoing size={12} />}
                        {call.type} • {call.duration}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[11px] ${t.textMuted}`}>{formatTime(call.time)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Forward Modal */}
      {forwardModalMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className={`w-full max-w-sm rounded-2xl border shadow-2xl p-4 ${t.modal}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base">Forward message to...</h3>
              <button onClick={() => setForwardModalMsg(null)} className={`p-1 rounded-full ${t.hover}`}><X size={18} /></button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1">
              {chats.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    const fwd = { ...forwardModalMsg, id: generateId(), sender: 'me', senderName: userProfile.name, forwardedFrom: forwardModalMsg.senderName, timestamp: Date.now(), status: 'read' };
                    setChats((prev) => prev.map((ch) => (ch.id === c.id ? { ...ch, messages: [...(ch.messages || []), fwd] } : ch)));
                    setForwardModalMsg(null);
                    selectChat(c.id);
                    showToast(`Forwarded to ${c.name}`);
                  }}
                  className={`w-full flex items-center gap-3 p-2 rounded-xl ${t.hover}`}
                >
                  <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${c.avatarColor} flex items-center justify-center text-white text-xs font-bold`}>{c.initials}</div>
                  <span className="text-sm font-medium">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxImg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setLightboxImg(null)}>
          <button className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"><X size={24} /></button>
          <img src={lightboxImg} alt="Preview" className="max-h-[90vh] max-w-[90vw] rounded-xl shadow-2xl" />
        </div>
      )}

      {/* Call Modal */}
      {callModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-3xl bg-gradient-to-b from-[#1e3148] to-[#0f1924] text-white p-8 flex flex-col items-center shadow-2xl">
            <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${callModal.chat.avatarColor} flex items-center justify-center text-3xl font-bold shadow-lg mb-4 ring-4 ring-white/10 animate-pulse`}>
              {callModal.chat.initials}
            </div>
            <h3 className="text-xl font-bold">{callModal.chat.name}</h3>
            <p className="text-sm text-sky-300 mt-1">
              {callTimer < 2 ? 'Calling...' : `${callModal.type === 'video' ? 'Video' : 'Voice'} Call • ${formatTimer(callTimer)}`}
            </p>
            <div className="flex items-center gap-4 mt-8">
              <button onClick={() => setCallMuted((m) => !m)} className={`w-11 h-11 rounded-full flex items-center justify-center transition ${callMuted ? 'bg-white text-gray-900' : 'bg-white/15 hover:bg-white/25'}`}>
                <MicOff size={18} />
              </button>
              <button onClick={() => showToast('Screen sharing toggled')} className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition">
                <Monitor size={18} />
              </button>
              <button onClick={() => { setCallModal(null); showToast('Call ended'); }} className="p-3.5 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-lg transition">
                <PhoneOff size={22} />
              </button>
              <button onClick={() => setCallVideoOff((v) => !v)} className={`w-11 h-11 rounded-full flex items-center justify-center transition ${callVideoOff ? 'bg-white text-gray-900' : 'bg-white/15 hover:bg-white/25'}`}>
                <VideoOff size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {settingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className={`w-full max-w-sm rounded-2xl border shadow-2xl p-5 ${t.modal}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">Settings</h3>
              <button onClick={() => setSettingsModalOpen(false)} className={`p-1 rounded-full ${t.hover}`}><X size={18} /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className={`text-xs font-semibold ${t.textMuted}`}>Display Name</label>
                <input type="text" value={userProfile.name} onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })} className={`w-full mt-1 px-3 py-2 rounded-xl outline-none ${t.bgInput}`} />
              </div>
              <div>
                <label className={`text-xs font-semibold ${t.textMuted}`}>Bio</label>
                <input type="text" value={userProfile.bio} onChange={(e) => setUserProfile({ ...userProfile, bio: e.target.value })} className={`w-full mt-1 px-3 py-2 rounded-xl outline-none ${t.bgInput}`} />
              </div>
              <div className="flex items-center justify-between py-1">
                <span>Message Font Size ({fontSize}px)</span>
                <input type="range" min={12} max={18} step={0.5} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
              </div>
              <button onClick={() => setDarkMode((d) => !d)} className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between ${t.hover}`}>
                <span className="flex items-center gap-3">{darkMode ? <Moon size={18} /> : <Sun size={18} />} Theme</span>
                <span className={t.accent}>{darkMode ? 'Night Mode' : 'Light Mode'}</span>
              </button>
              <button onClick={() => { localStorage.removeItem(STORAGE_KEY); window.location.reload(); }} className="w-full px-3 py-2 rounded-xl text-red-400 hover:bg-red-500/10 text-xs font-semibold">
                Reset Local Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div key={toast.id} className="px-4 py-2.5 rounded-xl bg-[#17212b]/95 text-white text-sm shadow-lg border border-white/10 backdrop-blur-md">
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}