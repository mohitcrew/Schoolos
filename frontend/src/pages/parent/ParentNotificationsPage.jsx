import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ArrowRight,
  Calendar,
  BookOpen,
  CreditCard,
  Award,
  Megaphone,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useParentChild } from '../../context/ParentChildContext';

const CATEGORIES = [
  { key: 'ALL', label: 'All' },
  { key: 'ATTENDANCE', label: 'Attendance' },
  { key: 'ASSIGNMENT', label: 'Assignments' },
  { key: 'EXAM', label: 'Exams' },
  { key: 'FEE', label: 'Fees' },
  { key: 'EVENT', label: 'Events' },
  { key: 'ANNOUNCEMENT', label: 'Announcements' },
];

const CATEGORY_ICON = {
  ATTENDANCE: Calendar,
  ASSIGNMENT: BookOpen,
  EXAM: Award,
  FEE: CreditCard,
  EVENT: Bell,
  ANNOUNCEMENT: Megaphone,
};

export default function ParentNotificationsPage() {
  const navigate = useNavigate();
  const { setSelectedChildId, setUnreadNotifications } = useParentChild();

  const [notifications, setNotifications] = useState([]);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadNotifications(data.unreadCount ?? 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load notifications');
    } finally {
      setLoading(false);
    }
  }, [setUnreadNotifications]);

  useEffect(() => {
    document.title = 'Notifications | Parent Portal | SchoolOS';
    loadNotifications();
  }, [loadNotifications]);

  const filtered = useMemo(() => {
    if (activeCategory === 'ALL') return notifications;
    return notifications.filter((n) => n.category === activeCategory);
  }, [notifications, activeCategory]);

  const handleMarkRead = async (id) => {
    try {
      const { data } = await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadNotifications(data.unreadCount ?? 0);
    } catch {
      // ignore non-critical error
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadNotifications(0);
    } catch {
      // ignore
    }
  };

  const handleOpenModule = async (notif) => {
    if (!notif.read) {
      await handleMarkRead(notif._id);
    }
    if (notif.studentId?._id) {
      setSelectedChildId(notif.studentId._id);
    }
    navigate(notif.actionPath || '/portal/parent');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            FAMILY ALERTS &amp; UPDATES
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Notifications</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Stay updated on attendance, assignments, published exam results, fee reminders, and campus events.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllRead}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-brand-dark/15 bg-surface-card text-xs font-semibold text-brand-dark hover:bg-brand-cream self-start"
        >
          <CheckCheck className="w-4 h-4 text-brand-accent" />
          Mark All as Read
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setActiveCategory(cat.key)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeCategory === cat.key
                ? 'bg-surface-obsidian text-white'
                : 'bg-surface-card border border-brand-dark/10 text-brand-dark/75 hover:bg-surface-tint'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadNotifications}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-surface-card border border-brand-dark/10 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-10 text-center text-sm text-brand-dark/60">
          No notifications in this category.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((notif) => {
            const Icon = CATEGORY_ICON[notif.category] || Bell;
            return (
              <div
                key={notif._id}
                className={`bg-surface-card rounded-2xl p-5 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  notif.read
                    ? 'border-brand-dark/10'
                    : 'border-surface-obsidian/40 ring-1 ring-surface-obsidian/10'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      notif.read
                        ? 'bg-brand-cream text-brand-dark/60'
                        : 'bg-surface-obsidian text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-accent">
                        {notif.category}
                      </span>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-accent-dark-ui" title="Unread" />
                      )}
                      {notif.studentId?.fullName && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-surface-tint text-brand-dark">
                          {notif.studentId.fullName} · Gr {notif.studentId.grade}
                          {notif.studentId.section}
                        </span>
                      )}
                      <span className="text-[11px] text-brand-dark/50">
                        {new Date(notif.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-brand-dark mt-1">{notif.title}</h3>
                    <p className="text-xs text-brand-dark/70 mt-0.5">{notif.message}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(notif._id)}
                      className="px-3 py-1.5 rounded-lg border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenModule(notif)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95"
                  >
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
