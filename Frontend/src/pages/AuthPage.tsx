import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../services/api';
import type { DemoAccount, UserRole } from '../types/maintenance';

interface AuthPageProps {
  mode: 'login' | 'register';
}

const FALLBACK_DEMO_ACCOUNTS: DemoAccount[] = [
  {
    full_name: 'Aarav Sharma',
    email: 'aarav.student@campuscare.edu',
    password: 'Student@123',
    role: 'student',
    department: 'Computer Science & Engineering',
    campus_id: 'STU-2026-1042',
  },
  {
    full_name: 'Priya Verma',
    email: 'priya.student@campuscare.edu',
    password: 'Student@123',
    role: 'student',
    department: 'Electronics & Communication',
    campus_id: 'STU-2026-1108',
  },
  {
    full_name: 'Dr. Meera Nair',
    email: 'meera.faculty@campuscare.edu',
    password: 'Staff@123',
    role: 'staff',
    department: 'Campus Facilities & Engineering',
    campus_id: 'FAC-OPS-018',
  },
  {
    full_name: 'Rajesh Kumar',
    email: 'rajesh.staff@campuscare.edu',
    password: 'Staff@123',
    role: 'staff',
    department: 'Electrical & HVAC Maintenance',
    campus_id: 'FAC-TECH-042',
  },
];

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithBackend, registerWithBackend, logout } = useAuth();
  const { pushToast } = useToast();

  const initialRole: UserRole = searchParams.get('role') === 'staff' ? 'staff' : 'student';
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [campusId, setCampusId] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>(FALLBACK_DEMO_ACCOUNTS);

  useEffect(() => {
    document.title =
      mode === 'login' ? 'Sign In — CampusCare' : 'Create Account — CampusCare';
    if (searchParams.get('logout') === '1') {
      logout();
    }
  }, [logout, mode, searchParams]);

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'student' || paramRole === 'staff') {
      setRole(paramRole);
    }
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    authApi
      .getDemoAccounts()
      .then((list) => {
        if (mounted && Array.isArray(list) && list.length > 0) {
          setDemoAccounts(list);
        }
      })
      .catch(() => {
        // Keep built-in reference list if backend is starting up
      });
    return () => {
      mounted = false;
    };
  }, []);

  const navigateAfterAuth = (userRole: UserRole) => {
    const redirect = searchParams.get('redirect');
    if (redirect && ((userRole === 'staff' && redirect.startsWith('/staff')) || (userRole === 'student' && redirect.startsWith('/student')))) {
      navigate(redirect);
      return;
    }
    navigate(userRole === 'staff' ? '/staff' : '/student');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid campus email address.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const signedIn = await loginWithBackend({ email: email.trim(), password, role });
        pushToast({
          title: `Welcome back, ${signedIn.name}`,
          description: `Authenticated against CampusCare MySQL (${signedIn.role === 'staff' ? 'Faculty / Staff' : 'Student'}).`,
          variant: 'success',
        });
        navigateAfterAuth(signedIn.role);
      } else {
        const created = await registerWithBackend({
          full_name: name.trim(),
          email: email.trim(),
          password,
          role,
          department: department.trim() || undefined,
          campus_id: campusId.trim() || undefined,
        });
        pushToast({
          title: `Account Created — Welcome to CampusCare`,
          description: `${created.name} (${created.campusId}) saved to the CampusCare database.`,
          variant: 'success',
        });
        navigateAfterAuth(created.role);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the CampusCare authentication server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUseDemoAccount = async (account: DemoAccount) => {
    setError(null);
    setRole(account.role);
    setEmail(account.email);
    setPassword(account.password);
    setSubmitting(true);

    try {
      const signedIn = await loginWithBackend({
        email: account.email,
        password: account.password,
        role: account.role,
      });
      pushToast({
        title: `Signed in as ${signedIn.name}`,
        description: `Verified in CampusCare MySQL & recorded in login history.`,
        variant: 'success',
      });
      navigateAfterAuth(signedIn.role);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to authenticate demo account against CampusCare backend.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F5F7FA] lg:grid-cols-12">
      {/* Left Brand Column */}
      <div className="relative hidden flex-col justify-between bg-gradient-to-br from-[#0B1930] via-[#102340] to-[#142B4A] p-10 text-white lg:col-span-5 lg:flex">
        <div>
          <Link to="/" className="inline-block">
            <BrandLogo variant="full" theme="dark" size="lg" showTagline />
          </Link>
        </div>

        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#E5F6F4]">
            <ShieldCheck className="h-4 w-4 text-[#16A6A1]" />
            Database-Verified Campus Authentication
          </div>
          <h2 className="text-3xl font-extrabold leading-tight">
            Smarter Campus. <span className="text-[#16A6A1]">Better Living.</span>
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Sign in or register to store your CampusCare profile and login activity directly in
            MySQL, then access your Student or Faculty / Maintenance Staff workspace.
          </p>

          <div className="space-y-3 pt-2 text-sm text-slate-200">
            {[
              'Every registration & login is stored in MySQL (users & login_logs)',
              'Role-separated Student Portal & Faculty Operations Console',
              'Seeded demo credentials ready for instant testing',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A6A1]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} CampusCare Platform • Smarter Campus. Better Living.
        </p>
      </div>

      {/* Right Auth Form Column */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-lg space-y-5">
          <div className="flex items-center justify-between lg:hidden">
            <Link to="/">
              <BrandLogo variant="full" size="md" showTagline />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-card sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#142B4A]">
                  {mode === 'login' ? 'Sign in to CampusCare' : 'Create CampusCare Account'}
                </h1>
                <p className="mt-1 text-xs text-[#718096]">
                  {mode === 'login'
                    ? 'Select your role and authenticate with your CampusCare credentials.'
                    : 'Register a new Student or Faculty / Maintenance Staff account in MySQL.'}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E5F6F4] px-2.5 py-1 text-[11px] font-bold text-[#142B4A]">
                <Database className="h-3 w-3 text-[#16A6A1]" />
                MySQL Synced
              </span>
            </div>

            {/* Role Picker */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              {(
                [
                  {
                    value: 'student',
                    label: 'Student',
                    sub: 'Report & track issues',
                    icon: GraduationCap,
                  },
                  {
                    value: 'staff',
                    label: 'Faculty / Staff',
                    sub: 'Manage work orders',
                    icon: Wrench,
                  },
                ] as const
              ).map((option) => {
                const Icon = option.icon;
                const active = role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setRole(option.value);
                      setError(null);
                    }}
                    className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-[#16A6A1] bg-[#E5F6F4]/70 ring-2 ring-[#16A6A1]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${active ? 'text-[#16A6A1]' : 'text-[#718096]'}`}
                    />
                    <span className="mt-2 text-sm font-bold text-[#142B4A]">{option.label}</span>
                    <span className="text-[11px] text-[#718096]">{option.sub}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="text-xs font-semibold text-[#142B4A]">Full Name</label>
                  <div className="relative mt-1">
                    <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#718096]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Aarav Sharma"
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-[#172B4D] focus:border-[#16A6A1] focus:outline-none focus:ring-2 focus:ring-[#16A6A1]/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#142B4A]">Campus Email</label>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#718096]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      role === 'staff'
                        ? 'meera.faculty@campuscare.edu'
                        : 'aarav.student@campuscare.edu'
                    }
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-[#172B4D] focus:border-[#16A6A1] focus:outline-none focus:ring-2 focus:ring-[#16A6A1]/20"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-[#142B4A]">Department</label>
                    <div className="relative mt-1">
                      <Building2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#718096]" />
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder={role === 'staff' ? 'Facilities Ops' : 'Computer Science'}
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-[#172B4D] focus:border-[#16A6A1] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#142B4A]">
                      {role === 'staff' ? 'Staff ID (Optional)' : 'Student ID (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={campusId}
                      onChange={(e) => setCampusId(e.target.value)}
                      placeholder={role === 'staff' ? 'FAC-2026-104' : 'STU-2026-102'}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#172B4D] focus:border-[#16A6A1] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#142B4A]">Password</label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#718096]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-[#172B4D] focus:border-[#16A6A1] focus:outline-none focus:ring-2 focus:ring-[#16A6A1]/20"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-[#D9534F]/30 bg-[#FDECEC] px-3.5 py-2.5 text-xs font-medium text-[#B93834]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#142B4A] py-3 text-sm font-semibold text-white transition hover:bg-[#0B1930] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    {mode === 'login' ? 'Verifying in MySQL...' : 'Saving Account...'}
                  </>
                ) : (
                  <>
                    {mode === 'login' ? 'Sign In to Portal' : 'Register & Enter Portal'}
                    <ArrowRight className="h-4 w-4 text-[#16A6A1]" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-[#718096]">
              {mode === 'login' ? (
                <>
                  New to CampusCare?{' '}
                  <Link to={`/register?role=${role}`} className="font-bold text-[#16A6A1] hover:underline">
                    Create an account
                  </Link>
                </>
              ) : (
                <>
                  Already have a CampusCare account?{' '}
                  <Link to={`/login?role=${role}`} className="font-bold text-[#16A6A1] hover:underline">
                    Sign in
                  </Link>
                </>
              )}
            </p>
          </div>

          {/* Ready-to-use Seeded Accounts */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#16A6A1]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                  Pre-Seeded CampusCare Accounts (MySQL)
                </h3>
              </div>
              <span className="text-[11px] text-[#718096]">Click to sign in via DB</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleUseDemoAccount(acc)}
                  className="flex flex-col items-start rounded-xl border border-slate-200 bg-[#F5F7FA]/80 p-3 text-left transition hover:border-[#16A6A1] hover:bg-[#E5F6F4]/50 disabled:opacity-60"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#142B4A]">{acc.full_name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        acc.role === 'staff'
                          ? 'bg-[#142B4A] text-white'
                          : 'bg-[#E5F6F4] text-[#142B4A]'
                      }`}
                    >
                      {acc.role === 'staff' ? 'Faculty / Staff' : 'Student'}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[11px] text-[#172B4D]">{acc.email}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#718096]">
                    Pass: {acc.password}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
