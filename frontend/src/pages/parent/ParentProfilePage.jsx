import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  Camera,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  Activity,
  Globe,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useParentChild } from '../../context/ParentChildContext';

export default function ParentProfilePage() {
  const { user, updateProfile } = useAuth();
  const { children } = useParentChild();

  // Section A: Personal Information
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    relationship: user?.relationship || 'Parent / Guardian',
    address: user?.address || '',
  });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  // Section C: Account Security
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwError, setPwError] = useState('');

  // Section D: Temporary Profile Picture (no DB storage)
  const fileInputRef = useRef(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarError, setAvatarError] = useState('');

  // Section E: Account Activity
  const [activity, setActivity] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    document.title = 'My Profile | Parent Portal | SchoolOS';
    setForm({
      name: user?.name || '',
      phone: user?.phone || '',
      relationship: user?.relationship || 'Parent / Guardian',
      address: user?.address || '',
    });
  }, [user]);

  useEffect(() => {
    return () => {
      if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    };
  }, [avatarUrl]);

  useEffect(() => {
    let active = true;
    api
      .get('/auth/activity')
      .then(({ data }) => {
        if (active) setActivity(data.activity || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingActivity(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const initials = (user?.name || 'P')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaveMessage('');
    setSaveError('');
    if (!form.name.trim() || form.name.trim().length < 2) {
      setSaveError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.patch('/auth/profile', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        relationship: form.relationship.trim(),
        address: form.address.trim(),
      });
      if (updateProfile) {
        await updateProfile(data.user);
      }
      setSaveMessage('Personal information updated successfully.');
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwSaving) return;
    setPwError('');
    setPwSuccess('');

    if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) {
      setPwError('All password fields are required.');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    if (pwForm.newPassword === pwForm.currentPassword) {
      setPwError('New password must differ from current password.');
      return;
    }

    setPwSaving(true);
    try {
      const { data } = await api.post('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwSuccess(data.message || 'Password updated successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwOpen(false);
    } catch (err) {
      setPwError(err.response?.data?.message || 'Unable to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError('');

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setAvatarError('Please select a JPG, JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image size must be 5 MB or smaller.');
      return;
    }
    if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    setAvatarUrl(URL.createObjectURL(file));
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            ACCOUNT &amp; FAMILY IDENTITY
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Parent Profile</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Manage your guardian contact details, view linked children, and keep your account secure.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-dark/15 bg-surface-card text-xs font-semibold text-brand-dark hover:bg-brand-cream self-start"
        >
          <Globe className="w-3.5 h-3.5" /> Public Site
        </Link>
      </div>

      {/* Identity & Temporary Profile Picture Card */}
      <div className="bg-surface-obsidian text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user?.name || 'Parent'}
                className="w-16 h-16 rounded-full object-cover border-2 border-accent-dark-ui"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-accent-dark-ui text-brand-dark font-bold text-lg flex items-center justify-center">
                {initials}
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold">{user?.name || 'Parent Guardian'}</h2>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200">
                Active Account
              </span>
            </div>
            <p className="text-xs text-white/80 mt-0.5">{user?.email}</p>
            <p className="text-xs text-white/65 mt-0.5">
              {user?.relationship || 'Parent / Guardian'} · {user?.campus || 'Main Campus'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
            {avatarUrl ? 'Replace Photo' : 'Edit Profile Picture'}
          </button>
          {avatarUrl && (
            <button
              type="button"
              onClick={() => {
                URL.revokeObjectURL(avatarUrl);
                setAvatarUrl(null);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-xs font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove
            </button>
          )}
        </div>
      </div>

      {avatarUrl && (
        <p className="text-[11px] text-brand-dark/60 -mt-3">
          Profile picture preview is temporary in your browser session and is not saved to the database.
        </p>
      )}
      {avatarError && <p className="text-xs text-red-600">{avatarError}</p>}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Section A: Personal Information */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-surface-card border border-brand-dark/10 rounded-2xl p-6 space-y-4"
        >
          <div>
            <h2 className="text-base font-bold text-brand-dark">Personal Information</h2>
            <p className="text-xs text-brand-dark/60">
              Email identity is institution-managed. Update permitted guardian contact details below.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark mb-1">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark mb-1">
              Registered Email (Read-only)
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/10 bg-brand-cream/80 text-sm text-brand-dark/60 cursor-not-allowed"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+91-9876501122"
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">Relationship</label>
              <input
                type="text"
                value={form.relationship}
                onChange={(e) => setForm((f) => ({ ...f, relationship: e.target.value }))}
                placeholder="Parent / Guardian"
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark mb-1">Address</label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
            />
          </div>

          {saveMessage && (
            <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {saveMessage}
            </p>
          )}
          {saveError && <p className="text-xs text-red-600 font-medium">{saveError}</p>}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Section B: Linked Children (Read-only) */}
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-brand-accent" />
                Linked Children
              </h2>
              <p className="text-xs text-brand-dark/60">
                Read-only student relationships verified by your campus administrator.
              </p>
            </div>
            <ShieldCheck className="w-4 h-4 text-brand-accent shrink-0" />
          </div>

          {children.length === 0 ? (
            <p className="text-sm text-brand-dark/60 py-4">No linked children found.</p>
          ) : (
            <div className="space-y-3">
              {children.map((child) => (
                <div
                  key={child._id}
                  className="p-4 rounded-xl bg-brand-cream/60 border border-brand-dark/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-brand-dark">{child.fullName}</p>
                    <p className="text-xs text-brand-dark/65 mt-0.5">
                      {child.studentCode} · Grade {child.grade}
                      {child.section}
                      {child.stream && child.stream !== 'NONE' ? ` · ${child.stream}` : ''} ·{' '}
                      {user?.campus || 'Main Campus'}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-surface-tint text-brand-dark shrink-0">
                    {form.relationship || 'Guardian'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section C: Account Security */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand-accent" />
              Account Security
            </h2>
            <p className="text-xs text-brand-dark/60">
              Update your password regularly to keep your family portal secure.
            </p>
          </div>
          {!pwOpen && (
            <button
              type="button"
              onClick={() => {
                setPwOpen(true);
                setPwSuccess('');
                setPwError('');
              }}
              className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream self-start"
            >
              Change Password
            </button>
          )}
        </div>

        {pwSuccess && (
          <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {pwSuccess}
          </p>
        )}

        {pwOpen && (
          <form onSubmit={handlePasswordSubmit} className="grid sm:grid-cols-3 gap-4 pt-2">
            {[
              { key: 'currentPassword', label: 'Current Password', visKey: 'current' },
              { key: 'newPassword', label: 'New Password (min 6 chars)', visKey: 'next' },
              { key: 'confirmPassword', label: 'Confirm New Password', visKey: 'confirm' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-semibold text-brand-dark mb-1">
                  {field.label}
                </label>
                <div className="relative">
                  <input
                    type={showPw[field.visKey] ? 'text' : 'password'}
                    value={pwForm[field.key]}
                    onChange={(e) => setPwForm((p) => ({ ...p, [field.key]: e.target.value }))}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                    required
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() =>
                      setShowPw((s) => ({ ...s, [field.visKey]: !s[field.visKey] }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-dark/50 hover:text-brand-dark"
                  >
                    {showPw[field.visKey] ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}

            {pwError && <p className="sm:col-span-3 text-xs text-red-600 font-medium">{pwError}</p>}

            <div className="sm:col-span-3 flex gap-2">
              <button
                type="submit"
                disabled={pwSaving}
                className="px-5 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
              >
                {pwSaving ? 'Updating...' : 'Save Password'}
              </button>
              <button
                type="button"
                onClick={() => setPwOpen(false)}
                className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Section E: Account Activity */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-accent" />
            Recent Account Activity
          </h2>
          <p className="text-xs text-brand-dark/60">
            Audited actions recorded for your parent account.
          </p>
        </div>

        {loadingActivity ? (
          <div className="h-20 bg-brand-cream/60 rounded-xl animate-pulse" />
        ) : activity.length === 0 ? (
          <p className="text-xs text-brand-dark/60">No recent audited events recorded yet.</p>
        ) : (
          <div className="divide-y divide-brand-dark/10 text-xs">
            {activity.map((item) => (
              <div key={item._id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-brand-dark">{item.action}</span>
                  {item.details && <span className="text-brand-dark/65 ml-2">— {item.details}</span>}
                </div>
                <span className="text-brand-dark/50">
                  {new Date(item.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
