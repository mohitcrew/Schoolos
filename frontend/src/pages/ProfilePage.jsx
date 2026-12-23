import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Globe,
  ShieldCheck,
  Save,
  ArrowUpRight,
  GraduationCap,
  Eye,
  EyeOff,
  CheckCircle2,
  Camera,
  Trash2,
  Lock,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { roleHomePath } from './LoginPage';

const ROLE_SCOPE_DETAILS = {
  ADMIN: {
    title: 'Campus Governance Scope',
    items: [
      'Student 360 Directory (Full CRUD)',
      'Fee Structures, Invoices & Reconciliation',
      'Public Website CMS & Immutable Audit Logs',
      'Human-in-the-Loop (HITL) Agent Approvals',
    ],
  },
  TEACHER: {
    title: 'Teaching & Classroom Scope',
    items: [
      'Daily Roll Call & Attendance Submission',
      'Assignments Creation & Submission Grading',
      'Student 360 Viewing & Enrollment',
      'Academic Remediation Draft Approvals',
    ],
  },
  STAFF: {
    title: 'Front-Office & Operations Scope',
    items: [
      'Public Admissions Leads & Counseling Desk',
      'Student Registration & Directory Entry',
      'Fee Counter Payment Recording',
    ],
  },
};

export default function ProfilePage() {
  const { user, linkedStudents, updateProfile } = useAuth();
  const prefersReduced = useReducedMotion();

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Account Security / Change Password state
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

  // Temporary in-memory profile picture state (not persisted)
  const fileInputRef = useRef(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarPanelOpen, setAvatarPanelOpen] = useState(false);
  const [avatarError, setAvatarError] = useState('');

  useEffect(() => {
    document.title = 'My Profile | SchoolOS';
    if (user?.name) setName(user.name);
  }, [user?.name]);

  useEffect(() => {
    return () => {
      if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    };
  }, [avatarUrl]);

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
    setAvatarPanelOpen(true);
  };

  const handleRemovePicture = () => {
    if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    setAvatarUrl(null);
    setAvatarError('');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setMessage('');
    setError('');

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const res = await updateProfile({ name: name.trim() });
      setMessage(res.message || 'Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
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
      setPwError('New password must differ from your current password.');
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
      setPwError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="space-y-6"
    >
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            ACCOUNT &amp; CAMPUS IDENTITY
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            My Profile
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-brand-dark/65">
            Manage your account information and view your registered campus identity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/12 bg-surface-card px-4 py-2 text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent"
          >
            <Globe className="h-3.5 w-3.5 text-brand-accent" />
            View Public Website
          </Link>
          <Link
            to={roleHomePath(user?.role)}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold text-white hover:bg-blue-rich"
          >
            My Workspace
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 2 & 3. Identity Card + Read-Only Enrolled Record */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-[1.5rem] lg:rounded-[1.75rem] bg-surface-obsidian p-6 text-white border border-white/15 space-y-5">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${user?.name || 'User'} temporary profile preview`}
                    className="h-16 w-16 rounded-full object-cover border-2 border-accent-dark-ui"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-dark-ui text-lg font-bold text-brand-dark">
                    {initials}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Edit Profile Picture"
                  title="Edit Profile Picture"
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-surface-card text-brand-dark shadow-md hover:bg-accent-soft"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
                  {user?.role}
                </span>
                <h2 className="mt-1 truncate text-xl font-bold">{user?.name}</h2>
                <p className="break-all text-xs text-white/75">{user?.email}</p>
              </div>
            </div>

            {/* Temporary Profile Picture Controls */}
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/20"
                >
                  <Camera className="h-3.5 w-3.5 text-accent-dark-ui" />
                  {avatarUrl ? 'Preview / Replace Picture' : 'Edit Profile Picture'}
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemovePicture}
                    className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-bold text-white/85 hover:bg-white/10"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove Picture
                  </button>
                )}
                {avatarPanelOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      handleRemovePicture();
                      setAvatarPanelOpen(false);
                    }}
                    className="text-[11px] font-semibold text-white/65 hover:text-white ml-auto"
                  >
                    Cancel
                  </button>
                )}
              </div>
              {avatarError && <p className="text-[11px] text-red-300">{avatarError}</p>}
              <p className="text-[10px] leading-relaxed text-white/65">
                Profile picture changes are temporary and will not be saved. Permanent profile
                picture storage will be available in a future update.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15 text-xs">
              <div className="rounded-xl bg-white/5 p-3">
                <div className="text-[10px] font-mono uppercase text-accent-dark-ui">Campus</div>
                <div className="mt-0.5 font-semibold">{user?.campus || 'Main Campus'}</div>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <div className="text-[10px] font-mono uppercase text-accent-dark-ui">Campus ID</div>
                <div className="mt-0.5 font-mono">{user?.campusId || 'MAIN_CAMPUS'}</div>
              </div>
            </div>

            {user?.assignedGrades?.length > 0 && (
              <div className="rounded-xl bg-white/5 p-3 text-xs">
                <div className="text-[10px] font-mono uppercase text-accent-dark-ui">
                  Assigned Grades
                </div>
                <div className="mt-1 font-mono">
                  {user.assignedGrades.map((g) => `Grade ${g}`).join(' · ')}
                </div>
              </div>
            )}
          </div>

          {/* Role-Specific Read-Only Scope Card (Admin, Teacher, Staff) */}
          {ROLE_SCOPE_DETAILS[user?.role] && (
            <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-brand-dark">
                  {ROLE_SCOPE_DETAILS[user.role].title}
                </h2>
                <span className="rounded-full bg-surface-tint px-2.5 py-0.5 text-[10px] font-mono text-brand-dark/60">
                  Read-Only
                </span>
              </div>
              <ul className="space-y-2 pt-1">
                {ROLE_SCOPE_DETAILS[user.role].items.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-brand-dark/75">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-accent shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 3. Read-Only Enrolled Student Record (Student & Parent) */}
          {linkedStudents?.length > 0 && (
            <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-brand-accent" />
                  <h2 className="text-base font-bold text-brand-dark">
                    {user?.role === 'STUDENT' ? 'Enrolled Student Record' : 'Linked Student Records'}
                  </h2>
                </div>
                <span className="rounded-full bg-surface-tint px-2.5 py-0.5 text-[10px] font-mono text-brand-dark/60">
                  Read-Only
                </span>
              </div>

              <div className="space-y-3">
                {linkedStudents.map((stu) => (
                  <div key={stu._id} className="rounded-2xl bg-surface-tint p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-brand-dark">{stu.fullName}</span>
                      <span className="font-mono text-[11px] font-semibold text-brand-accent">
                        {stu.studentCode}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                      <div>
                        <span className="block font-mono text-[10px] text-brand-dark/50">Grade</span>
                        <span className="font-semibold text-brand-dark">{stu.grade}</span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] text-brand-dark/50">Section</span>
                        <span className="font-semibold text-brand-dark">{stu.section}</span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] text-brand-dark/50">Stream</span>
                        <span className="font-semibold text-brand-dark">
                          {stu.stream && stu.stream !== 'NONE' ? stu.stream : 'General'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 4 & 6. Update Account Details + Security Note */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8">
            <h2 className="text-xl font-bold text-brand-dark">Update Account Details</h2>
            <p className="mt-1 text-xs sm:text-sm text-brand-dark/60">
              Update your personal account information securely.
            </p>

            {message && (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{message}</span>
              </div>
            )}
            {error && (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl sm:rounded-2xl border border-brand-dark/12 bg-surface-card px-4 py-3 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
                  Email (Read-Only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full rounded-xl sm:rounded-2xl border border-brand-dark/10 bg-surface-tint px-4 py-3 text-sm text-brand-dark/60"
                />
              </div>

              <p className="text-xs text-brand-dark/60 leading-relaxed">
                Your email address and campus identity are managed by your institution. Contact your
                campus administrator if these details need correction.
              </p>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Account Security Card (Change Password for all roles) */}
          <div className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-brand-accent">
                  <Lock className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                    Account Security
                  </div>
                  <h2 className="text-lg font-bold text-brand-dark">Change Password</h2>
                  <p className="text-xs text-brand-dark/65">
                    Keep your campus account secure by updating your password regularly.
                  </p>
                </div>
              </div>
              {!pwOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setPwOpen(true);
                    setPwError('');
                    setPwSuccess('');
                  }}
                  className="self-start sm:self-auto rounded-full border border-brand-dark/15 bg-surface-tint px-4 py-2 text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent shrink-0"
                >
                  Change Password
                </button>
              )}
            </div>

            {pwSuccess && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{pwSuccess}</span>
              </div>
            )}

            {pwOpen && (
              <form onSubmit={handlePasswordChange} className="pt-2 border-t border-brand-dark/8 space-y-4">
                {pwError && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    {pwError}
                  </div>
                )}

                {[
                  {
                    key: 'currentPassword',
                    toggleKey: 'current',
                    label: 'Current Password *',
                    placeholder: 'Enter current password',
                  },
                  {
                    key: 'newPassword',
                    toggleKey: 'next',
                    label: 'New Password *',
                    placeholder: 'Minimum 6 characters',
                  },
                  {
                    key: 'confirmPassword',
                    toggleKey: 'confirm',
                    label: 'Confirm New Password *',
                    placeholder: 'Re-enter new password',
                  },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
                      {f.label}
                    </label>
                    <div className="relative">
                      <input
                        type={showPw[f.toggleKey] ? 'text' : 'password'}
                        required
                        value={pwForm[f.key]}
                        onChange={(e) => setPwForm({ ...pwForm, [f.key]: e.target.value })}
                        placeholder={f.placeholder}
                        className="w-full rounded-xl sm:rounded-2xl border border-brand-dark/12 bg-surface-card pl-4 pr-11 py-2.5 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPw((prev) => ({ ...prev, [f.toggleKey]: !prev[f.toggleKey] }))
                        }
                        aria-label={showPw[f.toggleKey] ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-dark/50 hover:text-brand-dark"
                      >
                        {showPw[f.toggleKey] ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="text-[11px] font-mono text-brand-dark/55">
                  Password policy: minimum 6 characters · must differ from current password.
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPwOpen(false);
                      setPwError('');
                      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    }}
                    className="rounded-full border border-brand-dark/12 px-4 py-2 text-xs font-bold text-brand-dark"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pwSaving}
                    className="rounded-full bg-brand-accent px-5 py-2 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
                  >
                    {pwSaving ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 6. Security Information */}
          <div className="rounded-[1.5rem] bg-surface-tint p-5 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-brand-accent shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-bold text-brand-dark">Protected Campus Identity</div>
              <p className="text-xs leading-relaxed text-brand-dark/70">
                Role permissions are enforced by the backend. Your account can only access
                information authorized for your {user?.role?.toLowerCase()} role.
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
