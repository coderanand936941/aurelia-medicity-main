import { useState, useEffect, useMemo } from 'react';
import {
  Mail,
  Send,
  Inbox,
  FileEdit,
  Star,
  Archive,
  Trash2,
  Search,
  Paperclip,
  Reply,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  X,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { HOSPITAL_CONFIG } from '../config/hospitalConfig';
import { isEmailJsEnabled } from '../config/emailConfig';
import {
  deleteDraftMail,
  getMyMailMessages,
  sendMailMessage,
  updateMailFlags,
} from '../services/dataService';

const TEMPLATES = [
  {
    id: 'report',
    label: 'Lab Report Request',
    category: 'lab_report',
    toEmail: 'diagnostics@aureliamedicity.com',
    dept: 'diagnostics',
    subject: 'Request for Verified Copy of Recent Lab Report',
    body: 'Hello Diagnostics Team,\n\nPlease share the verified PDF copy of my recent diagnostic report in my Patient Portal and email.\n\nThank you.',
  },
  {
    id: 'tpa',
    label: 'Insurance / TPA Pre-Auth',
    category: 'insurance',
    toEmail: 'billing@aureliamedicity.com',
    dept: 'billing',
    subject: 'Cashless Insurance / TPA Pre-Authorization Request',
    body: 'Hi Billing & TPA Desk,\n\nI would like to initiate a cashless pre-authorization check for my upcoming visit. Please let me know what policy documents I should attach.\n\nRegards,',
  },
  {
    id: 'refill',
    label: 'Prescription Refill',
    category: 'prescription',
    toEmail: 'care@aureliamedicity.com',
    dept: 'helpdesk',
    subject: 'Prescription Refill & Follow-Up Inquiry',
    body: 'Dear Care Team,\n\nI need a renewal confirmation for my ongoing prescription issued during my last consultation.\n\nThank you.',
  },
  {
    id: 'escalation',
    label: 'Admin Feedback / Help',
    category: 'feedback',
    toEmail: 'admin@aureliamedicity.com',
    dept: 'admin',
    subject: 'Patient Experience Feedback',
    body: 'Dear Hospital Administration,\n\nI would like to share feedback regarding my recent experience at Aurelia Medicity:\n\n[Write your message here]\n\nWarm regards,',
  },
];

const formatTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export default function MailboxPage({ onUnreadChange }) {
  const { mailComposeContext, setMailComposeContext, setShowAuthModal, notify } = useApp();
  const { user, isLiveFirebase } = useAuth();

  const [messages, setMessages] = useState([]);
  const [folder, setFolder] = useState('inbox');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [composing, setComposing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [compose, setCompose] = useState({
    recipientEmail: 'care@aureliamedicity.com',
    recipientName: 'Patient Helpdesk',
    recipientDepartment: 'helpdesk',
    subject: '',
    body: '',
    category: 'general',
    priority: 'normal',
    attachments: [],
    threadId: null,
  });

  const loadMail = async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const list = await getMyMailMessages(user);
      setMessages(list);
      const myEmail = (user.email || '').toLowerCase();
      const unread = list.filter(
        (m) =>
          m.status === 'sent' &&
          !m.isRead &&
          (m.recipientUid === user.uid || (m.recipientEmail || '').toLowerCase() === myEmail) &&
          !(m.trashedBy || []).includes(user.uid)
      ).length;
      onUnreadChange?.(unread);
    } catch (err) {
      console.warn('[Mailbox]', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMail();
  }, [user?.uid]);

  useEffect(() => {
    if (mailComposeContext) {
      setCompose({
        recipientEmail: mailComposeContext.toEmail || 'care@aureliamedicity.com',
        recipientName: mailComposeContext.toName || mailComposeContext.toEmail || 'Hospital Desk',
        recipientDepartment: mailComposeContext.department || null,
        subject: mailComposeContext.subject || '',
        body: mailComposeContext.body || '',
        category: 'general',
        priority: 'normal',
        attachments: [],
        threadId: null,
      });
      setComposing(true);
      setMailComposeContext(null);
    }
  }, [mailComposeContext, setMailComposeContext]);

  const myEmail = (user?.email || '').toLowerCase();

  const filtered = useMemo(() => {
    if (!user?.uid) return [];
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      const trashed = (m.trashedBy || []).includes(user.uid);
      const archived = (m.archivedBy || []).includes(user.uid);
      const starred = (m.starredBy || []).includes(user.uid);
      const isMineSent = m.senderUid === user.uid && m.status === 'sent';
      const isDraft = m.senderUid === user.uid && m.status === 'draft';
      const isInbox =
        m.status === 'sent' &&
        (m.recipientUid === user.uid || (m.recipientEmail || '').toLowerCase() === myEmail);

      if (folder === 'trash' && !trashed) return false;
      if (folder !== 'trash' && trashed) return false;
      if (folder === 'archive' && !archived) return false;
      if (folder === 'inbox' && (!isInbox || archived)) return false;
      if (folder === 'sent' && !isMineSent) return false;
      if (folder === 'drafts' && !isDraft) return false;
      if (folder === 'starred' && !starred) return false;

      if (q) {
        return (
          (m.subject || '').toLowerCase().includes(q) ||
          (m.body || '').toLowerCase().includes(q) ||
          (m.senderName || '').toLowerCase().includes(q) ||
          (m.recipientEmail || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [messages, folder, search, user?.uid, myEmail]);

  const selectedMail = messages.find((m) => m.id === selectedId) || filtered[0] || null;

  const unreadCount = useMemo(() => {
    if (!user?.uid) return 0;
    return messages.filter(
      (m) =>
        m.status === 'sent' &&
        !m.isRead &&
        (m.recipientUid === user.uid || (m.recipientEmail || '').toLowerCase() === myEmail) &&
        !(m.trashedBy || []).includes(user.uid)
    ).length;
  }, [messages, user?.uid, myEmail]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-100 text-brand-800 flex items-center justify-center">
          <Mail className="w-8 h-8" />
        </div>
        <h1 className="font-display text-4xl font-semibold text-brand-900">Hospital Mailbox & Mail Sender</h1>
        <p className="text-sm text-brand-900/70 max-w-lg mx-auto">
          Every logged-in patient, doctor, staff member, and admin gets a full Inbox, Sent, Drafts,
          Starred folders, templates, and direct email sender synced via the shared Firestore database.
        </p>
        <button
          onClick={() => setShowAuthModal(true)}
          className="px-7 py-3.5 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-sm font-bold shadow-glow"
        >
          Sign In to Open Your Mailbox
        </button>
      </div>
    );
  }

  const handleOpenMail = async (m) => {
    setSelectedId(m.id);
    if (!m.isRead && m.status === 'sent' && (m.recipientUid === user.uid || (m.recipientEmail || '').toLowerCase() === myEmail)) {
      await updateMailFlags(m.id, user.uid, 'markRead');
      await loadMail();
    }
  };

  const handleFlag = async (m, action, label) => {
    await updateMailFlags(m.id, user.uid, action);
    await loadMail();
    if (label) notify(label, 'info');
  };

  const handleSend = async (status = 'sent') => {
    if (!compose.recipientEmail.trim() || !compose.subject.trim() || !compose.body.trim()) {
      notify('Please fill recipient email, subject, and message body.', 'error');
      return;
    }
    setSending(true);
    try {
      const { externalDelivery } = await sendMailMessage(user, {
        ...compose,
        status,
      });
      setComposing(false);
      setCompose({
        recipientEmail: 'care@aureliamedicity.com',
        recipientName: 'Patient Helpdesk',
        recipientDepartment: 'helpdesk',
        subject: '',
        body: '',
        category: 'general',
        priority: 'normal',
        attachments: [],
        threadId: null,
      });
      await loadMail();
      if (status === 'draft') {
        setFolder('drafts');
        notify('Saved to Drafts.');
      } else {
        setFolder('sent');
        notify(
          externalDelivery?.sent
            ? 'Email sent to Mailbox + delivered externally via EmailJS!'
            : 'Email sent to Mailbox & queued in mail_queue for SMTP/Extension delivery!'
        );
      }
    } catch (err) {
      notify(err.message || 'Could not send email.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleReply = (m) => {
    const replyToEmail = m.senderUid === user.uid ? m.recipientEmail : m.senderEmail;
    const replyToName = m.senderUid === user.uid ? m.recipientName : m.senderName;
    setCompose({
      recipientEmail: replyToEmail,
      recipientName: replyToName,
      recipientDepartment: m.recipientDepartment || null,
      subject: m.subject.startsWith('Re:') ? m.subject : `Re: ${m.subject}`,
      body: `\n\n--- On ${formatTime(m.createdAt)}, ${m.senderName} wrote: ---\n${m.body}`,
      category: m.category || 'general',
      priority: 'normal',
      attachments: [],
      threadId: m.threadId || null,
    });
    setComposing(true);
  };

  const handleAttachment = (e) => {
    const files = Array.from(e.target.files || []);
    const mapped = files.map((f) => ({
      name: f.name,
      size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
      type: f.type || 'application/octet-stream',
    }));
    setCompose((prev) => ({ ...prev, attachments: [...prev.attachments, ...mapped] }));
  };

  const folders = [
    { id: 'inbox', label: 'Inbox', icon: Inbox, badge: unreadCount },
    { id: 'sent', label: 'Sent', icon: Send },
    { id: 'drafts', label: 'Drafts', icon: FileEdit },
    { id: 'starred', label: 'Starred', icon: Star },
    { id: 'archive', label: 'Archive', icon: Archive },
    { id: 'trash', label: 'Trash', icon: Trash2 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700 inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Synced Mailbox · {user.email}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-brand-900">
            Hospital Mail Center
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-800">
            {isLiveFirebase ? 'Live Firestore + mail_queue' : 'Demo Sync + mail_queue'}
            {isEmailJsEnabled ? ' + EmailJS' : ''}
          </span>
          <button
            onClick={loadMail}
            className="p-2.5 rounded-full bg-white border border-brand-900/12 hover:bg-sand text-brand-900"
            title="Refresh Mailbox"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setComposing(true)}
            className="px-5 py-2.5 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-xs font-bold shadow-soft inline-flex items-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            Compose Mail
          </button>
        </div>
      </div>

      {/* Main Split-Pane Email Client */}
      <div className="bg-white rounded-3xl border border-brand-900/10 shadow-elevated overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* Folders Sidebar */}
        <aside className="lg:col-span-2 bg-sand/60 border-b lg:border-b-0 lg:border-r border-brand-900/8 p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {folders.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                setFolder(f.id);
                setSelectedId(null);
              }}
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                folder === f.id
                  ? 'bg-brand-800 text-white shadow-sm'
                  : 'text-brand-900/75 hover:bg-white'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <f.icon className="w-4 h-4" />
                {f.label}
              </span>
              {f.badge > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${folder === f.id ? 'bg-amber-400 text-brand-950' : 'bg-red-600 text-white'}`}>
                  {f.badge}
                </span>
              )}
            </button>
          ))}

          <div className="hidden lg:block mt-auto pt-4 border-t border-brand-900/10 px-2 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-brand-900/50">Quick Desks</div>
            {HOSPITAL_CONFIG.departmentMailboxes.slice(0, 4).map((desk) => (
              <button
                key={desk.id}
                onClick={() => {
                  setCompose((p) => ({
                    ...p,
                    recipientEmail: desk.email,
                    recipientName: desk.label,
                    recipientDepartment: desk.id,
                    subject: '',
                    body: '',
                  }));
                  setComposing(true);
                }}
                className="block w-full text-left text-[11px] font-medium text-brand-800 hover:underline truncate"
              >
                + {desk.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Message List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-brand-900/8 flex flex-col">
          <div className="p-3 border-b border-brand-900/8">
            <div className="relative">
              <Search className="w-4 h-4 text-brand-600 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder={`Search ${folder}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-sand/70 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/25"
              />
            </div>
          </div>

          <div className="divide-y divide-brand-900/6 overflow-y-auto max-h-[540px] flex-1">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-brand-900/55">
                No messages in <strong>{folder}</strong>.
              </div>
            ) : (
              filtered.map((m) => {
                const active = selectedMail?.id === m.id;
                const starred = (m.starredBy || []).includes(user.uid);
                const unread = !m.isRead && folder === 'inbox';
                return (
                  <button
                    key={m.id}
                    onClick={() => handleOpenMail(m)}
                    className={`w-full text-left p-4 transition ${
                      active ? 'bg-brand-50' : unread ? 'bg-white hover:bg-sand/40' : 'bg-white/70 hover:bg-sand/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs truncate ${unread ? 'font-extrabold text-brand-900' : 'font-semibold text-brand-900/80'}`}>
                        {folder === 'sent' || folder === 'drafts' ? `To: ${m.recipientName}` : m.senderName}
                      </span>
                      <span className="text-[10px] text-brand-900/45 shrink-0">{formatTime(m.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {unread && <span className="w-2 h-2 rounded-full bg-brand-600 shrink-0" />}
                      <span className={`text-xs truncate ${unread ? 'font-bold text-brand-900' : 'text-brand-900/80'}`}>
                        {m.subject}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-1.5">
                      <span className="text-[11px] text-brand-900/50 truncate">{m.body}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        {m.priority === 'urgent' && (
                          <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[9px] font-bold">URGENT</span>
                        )}
                        {m.priority === 'high' && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold">HIGH</span>
                        )}
                        {starred && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Message Reader */}
        <div className="lg:col-span-6 p-6 flex flex-col">
          {selectedMail ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-brand-900/10">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-brand-50 text-brand-800 text-[10px] font-bold uppercase">
                      {selectedMail.category?.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-brand-900/50">{new Date(selectedMail.createdAt).toLocaleString()}</span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-brand-900">
                    {selectedMail.subject}
                  </h2>
                  <div className="text-xs text-brand-900/65 mt-2">
                    <strong>From:</strong> {selectedMail.senderName} &lt;{selectedMail.senderEmail}&gt;
                    <br />
                    <strong>To:</strong> {selectedMail.recipientName} &lt;{selectedMail.recipientEmail}&gt;
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleFlag(selectedMail, 'toggleStar')}
                    className="p-2 rounded-xl hover:bg-sand"
                    title="Star"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        (selectedMail.starredBy || []).includes(user.uid)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-brand-900/50'
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => handleFlag(selectedMail, 'toggleArchive', 'Archive updated')}
                    className="p-2 rounded-xl hover:bg-sand text-brand-900/60"
                    title="Archive"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                  {selectedMail.status === 'draft' ? (
                    <button
                      onClick={async () => {
                        await deleteDraftMail(selectedMail.id);
                        setSelectedId(null);
                        await loadMail();
                        notify('Draft deleted.');
                      }}
                      className="p-2 rounded-xl hover:bg-red-50 text-red-600"
                      title="Delete Draft"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleFlag(selectedMail, 'toggleTrash', 'Moved to Trash')}
                      className="p-2 rounded-xl hover:bg-red-50 text-red-600"
                      title="Move to Trash"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="py-6 flex-1 whitespace-pre-wrap text-sm text-brand-900/85 leading-relaxed">
                {selectedMail.body}
              </div>

              {(selectedMail.attachments || []).length > 0 && (
                <div className="py-3 border-t border-brand-900/8 flex flex-wrap gap-2">
                  {selectedMail.attachments.map((att, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-sand text-xs font-medium text-brand-900"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-brand-700" />
                      {att.name} <span className="text-brand-900/45">({att.size})</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-brand-900/10 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-emerald-700 inline-flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Stored in shared `mail_messages`
                </span>
                <button
                  onClick={() => handleReply(selectedMail)}
                  className="px-5 py-2.5 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Reply className="w-3.5 h-3.5" /> Reply
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-brand-900/50 gap-3 py-12">
              <Mail className="w-10 h-10 opacity-40" />
              <div className="text-sm font-medium">Select an email to read or click Compose Mail.</div>
            </div>
          )}
        </div>
      </div>

      {/* Compose Mail Sender Modal */}
      {composing && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-elevated overflow-hidden animate-fade-up">
            <div className="bg-brand-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-lg font-semibold">
                <Send className="w-4 h-4 text-emerald-300" />
                Mail Sender — New Message
              </div>
              <button onClick={() => setComposing(false)} className="p-1.5 rounded-full hover:bg-white/15">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {/* Smart Templates */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700 mb-2 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> One-Click Templates
                </div>
                <div className="flex flex-wrap gap-2">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        setCompose({
                          ...compose,
                          recipientEmail: tpl.toEmail,
                          recipientName: tpl.label,
                          recipientDepartment: tpl.dept,
                          subject: tpl.subject,
                          body: tpl.body,
                          category: tpl.category,
                        })
                      }
                      className="px-3 py-1.5 rounded-full bg-brand-50 hover:bg-brand-800 hover:text-white border border-brand-200 text-xs font-semibold text-brand-800 transition"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-brand-900/55 mb-1">Hospital Desk Shortcut</label>
                  <select
                    value={compose.recipientDepartment || ''}
                    onChange={(e) => {
                      const desk = HOSPITAL_CONFIG.departmentMailboxes.find((d) => d.id === e.target.value);
                      if (desk) {
                        setCompose({
                          ...compose,
                          recipientDepartment: desk.id,
                          recipientEmail: desk.email,
                          recipientName: desk.label,
                        });
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-xs font-medium"
                  >
                    <option value="">Custom Email Address</option>
                    {HOSPITAL_CONFIG.departmentMailboxes.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label} ({d.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-brand-900/55 mb-1">Recipient Email</label>
                  <input
                    required
                    type="email"
                    placeholder="recipient@domain.com"
                    value={compose.recipientEmail}
                    onChange={(e) => setCompose({ ...compose, recipientEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <input
                    required
                    type="text"
                    placeholder="Subject line"
                    value={compose.subject}
                    onChange={(e) => setCompose({ ...compose, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm font-medium"
                  />
                </div>
                <select
                  value={compose.priority}
                  onChange={(e) => setCompose({ ...compose, priority: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-brand-900/15 text-xs font-bold"
                >
                  <option value="normal">Priority: Normal</option>
                  <option value="high">Priority: High</option>
                  <option value="urgent">Priority: Urgent</option>
                </select>
              </div>

              <textarea
                required
                rows={7}
                placeholder="Write your email message here..."
                value={compose.body}
                onChange={(e) => setCompose({ ...compose, body: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-brand-900/15 text-sm leading-relaxed resize-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-sand hover:bg-brand-100 text-xs font-semibold text-brand-900 cursor-pointer">
                  <Paperclip className="w-3.5 h-3.5" />
                  Attach Metadata
                  <input type="file" multiple className="hidden" onChange={handleAttachment} />
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => handleSend('draft')}
                    className="px-4 py-2.5 rounded-full bg-sand hover:bg-brand-100 text-brand-900 text-xs font-bold"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => handleSend('sent')}
                    className="px-6 py-2.5 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-xs font-bold inline-flex items-center gap-2 shadow-soft"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {sending ? 'Sending...' : 'Send Email'}
                  </button>
                </div>
              </div>

              {compose.attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {compose.attachments.map((att, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-50 text-[11px] font-medium text-brand-900">
                      <Paperclip className="w-3 h-3" /> {att.name}
                      <button
                        type="button"
                        onClick={() =>
                          setCompose((prev) => ({
                            ...prev,
                            attachments: prev.attachments.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-red-600 ml-1"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
