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
  Briefcase,
  Activity,
  Globe,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function TeacherProfilePage() {
  const { user, updateProfile } = useAuth();

  // Section A: Personal Information
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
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

  // Section D: Temporary Profile Picture
  const fileInputRef = useRef(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarError, setAvatarError] = useState('');

  // Section E: Account Activity
  const [activity, setActivity] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    document.title = 'My Profile | Teacher Portal | SchoolOS';
    setForm({
      name: user?.name || '',
      phone: user?.phone || '',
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

  const initials = (user?.name || 'T')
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
        address: form.address.trim(),
      });
      if (updateProfile) {
        await updateProfile(data.user);
      }
      setSaveMessage('Personal details updated successfully.');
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            FACULTY IDENTITY &amp; SECURITY
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Teacher Profile</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            View your institutional teaching scope, update permitted contact fields, and manage security.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-dark/15 bg-surface-card text-xs font-semibold text-brand-dark hover:bg-brand-cream self-start"
        >
          <Globe className="w-3.5 h-3.5" /> Public Site
        </Link>
      </div>

      {/* Header Card */}
      <div className="bg-surface-obsidian text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user?.name || 'Teacher'}
              className="w-16 h-16 rounded-full object-cover border-2 border-accent-dark-ui"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-accent-dark-ui text-brand-dark font-bold text-lg flex items-center justify-center">
              {initials}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold">{user?.name || 'Senior Teacher'}</h2>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200">
                Active Faculty
              </span>
            </div>
            <p className="text-xs text-white/80 mt-0.5">
              {user?.staffId || 'TCH-104'} · {user?.designation || 'Senior Faculty'}
            </p>
            <p className="text-xs text-white/65 mt-0.5">
              {user?.department || 'Academics'} · {user?.campus || 'Main Campus'}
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold"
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
          Profile picture preview is temporary in your browser session and is not stored in MongoDB.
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
              Update your permitted faculty contact details. Institutional role fields are read-only.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark mb-1">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark mb-1">
              Campus Email (Read-only)
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/10 bg-brand-cream/80 text-sm text-brand-dark/60 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark mb-1">Phone Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark mb-1">Address</label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark"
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

        {/* Section B: Professional Information (Read-only) */}
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-accent" />
                Professional Information
              </h2>
              <p className="text-xs text-brand-dark/60">
                Institution-managed teaching scope and campus assignment.
              </p>
            </div>
            <ShieldCheck className="w-4 h-4 text-brand-accent" />
          </div>

          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-brand-cream/60 rounded-xl p-3">
              <dt className="text-brand-dark/55">Staff ID</dt>
              <dd className="font-bold text-brand-dark mt-0.5">{user?.staffId || 'TCH-104'}</dd>
            </div>
            <div className="bg-brand-cream/60 rounded-xl p-3">
              <dt className="text-brand-dark/55">Employment Status</dt>
              <dd className="font-bold text-emerald-700 mt-0.5">Active · Full-Time</dd>
            </div>
            <div className="bg-brand-cream/60 rounded-xl p-3 col-span-2">
              <dt className="text-brand-dark/55">Designation &amp; Department</dt>
              <dd className="font-bold text-brand-dark mt-0.5">
                {user?.designation || 'Senior Faculty'} · {user?.department || 'Academics'}
              </dd>
            </div>
            <div className="bg-brand-cream/60 rounded-xl p-3">
              <dt className="text-brand-dark/55">Assigned Campus</dt>
              <dd className="font-bold text-brand-dark mt-0.5">{user?.campus || 'Main Campus'}</dd>
            </div>
            <div className="bg-brand-cream/60 rounded-xl p-3">
              <dt className="text-brand-dark/55">Assigned Grades</dt>
              <dd className="font-bold text-brand-dark mt-0.5">
                {(user?.assignedGrades || []).length
                  ? `Grades ${user.assignedGrades.join(', ')}`
                  : 'All Grades'}
              </dd>
            </div>
            <div className="bg-brand-cream/60 rounded-xl p-3 col-span-2">
              <dt className="text-brand-dark/55">Assigned Subjects</dt>
              <dd className="font-bold text-brand-dark mt-0.5">
                {(user?.assignedSubjects || []).length
                  ? user.assignedSubjects.join(', ')
                  : 'Physics, Mathematics, Chemistry'}
              </dd>
            </div>
          </dl>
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
              Change your faculty portal password using verified server-side authentication.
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
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark"
                    required
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() =>
                      setShowPw((s) => ({ ...s, [field.visKey]: !s[field.visKey] }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-dark/50"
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
                className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Section E: Account Activity */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
          <Activity className="w-4 h-4 text-brand-accent" />
          Recent Account Activity
        </h2>
        {loadingActivity ? (
          <div className="h-20 bg-brand-cream/60 rounded-xl animate-pulse" />
        ) : activity.length === 0 ? (
          <p className="text-xs text-brand-dark/60">No audited events recorded yet.</p>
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
