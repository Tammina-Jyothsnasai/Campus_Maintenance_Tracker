import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { maintenanceApi } from '../services/api';
import type { MaintenanceRequest } from '../types/maintenance';
import { computeMetrics, formatRequestCode } from '../utils/maintenanceHelpers';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [apiConnected, setApiConnected] = useState<boolean>(false);

  useEffect(() => {
    document.title = 'CampusCare — Smarter Campus. Better Living.';
    let mounted = true;
    maintenanceApi
      .getRequests()
      .then((data) => {
        if (!mounted) return;
        setRequests([...data].sort((a, b) => b.request_id - a.request_id));
        setApiConnected(true);
      })
      .catch(() => {
        if (!mounted) return;
        setApiConnected(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const metrics = computeMetrics(requests);

  const handleOpenPortal = (role: 'student' | 'staff') => {
    if (user && user.role === role) {
      navigate(role === 'student' ? '/student' : '/staff');
      return;
    }
    navigate(`/login?role=${role}&redirect=${encodeURIComponent(role === 'student' ? '/student' : '/staff')}`);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172B4D]">
      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <BrandLogo variant="full" size="md" showTagline />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-[#172B4D] md:flex">
            <a href="#features" className="transition hover:text-[#16A6A1]">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-[#16A6A1]">
              How It Works
            </a>
            <a href="#experiences" className="transition hover:text-[#16A6A1]">
              Portals
            </a>
            <a href="#live-board" className="transition hover:text-[#16A6A1]">
              Live Status
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <button
                type="button"
                onClick={() => navigate(user.role === 'staff' ? '/staff' : '/student')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#142B4A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B1930]"
              >
                Open {user.role === 'staff' ? 'Staff Console' : 'Student Portal'}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-[#142B4A] transition hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A6A1] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#118581]"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="campus-grid-bg relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-0.5 w-8 rounded-full bg-[#16A6A1]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#142B4A]">
                Smart Campus Facility Management
              </span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#142B4A] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              CampusCare — <span className="text-[#16A6A1]">Smarter Campus.</span> Better Living.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#718096] sm:text-lg">
              A unified maintenance and facility operations platform built for universities and
              colleges. Report infrastructure issues in seconds, track repairs transparently, and
              empower maintenance teams with structured control.
            </p>

            {/* Feature Pills */}
            <div className="mt-7 flex flex-wrap gap-2.5">
              {[
                { icon: ClipboardCheck, label: 'Rapid Issue Reporting' },
                { icon: Activity, label: 'Real-Time Status Tracking' },
                { icon: BarChart3, label: 'Operations Analytics & Reports' },
              ].map((pill) => {
                const Icon = pill.icon;
                return (
                  <span
                    key={pill.label}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F5F7FA] px-3.5 py-2 text-xs font-semibold text-[#172B4D]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#16A6A1]" />
                    {pill.label}
                  </span>
                );
              })}
            </div>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => handleOpenPortal('student')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#142B4A] px-6 py-3.5 text-sm font-semibold text-white shadow-card transition hover:bg-[#0B1930]"
              >
                Student Portal
                <ArrowRight className="h-4 w-4 text-[#16A6A1]" />
              </button>
              <button
                type="button"
                onClick={() => handleOpenPortal('staff')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#142B4A] shadow-sm transition hover:border-[#16A6A1] hover:bg-[#E5F6F4]/50"
              >
                <Wrench className="h-4 w-4 text-[#16A6A1]" />
                Staff Operations Console
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#718096]">
              <span>Sign in or create an account:</span>
              <Link
                to="/login?role=student"
                className="font-semibold text-[#16A6A1] underline-offset-4 hover:underline"
              >
                Student Sign In
              </Link>
              <span>•</span>
              <Link
                to="/login?role=staff"
                className="font-semibold text-[#142B4A] underline-offset-4 hover:underline"
              >
                Faculty / Staff Sign In
              </Link>
              <span>•</span>
              <Link
                to="/register"
                className="font-semibold text-[#16A6A1] underline-offset-4 hover:underline"
              >
                Register Account
              </Link>
            </div>
          </div>

          {/* Right 2x2 Bento Stat Cards (inspired by Image 1) */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F6F4] text-[#16A6A1]">
                  <Building2 className="h-5 w-5" />
                </div>
                <p className="mt-5 text-3xl font-extrabold text-[#142B4A]">
                  {apiConnected ? metrics.total : '24/7'}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#172B4D]">
                  {apiConnected ? 'Live Logged Requests' : 'Facility Coverage'}
                </p>
                <p className="mt-1 text-xs text-[#718096]">
                  {apiConnected
                    ? `Across ${metrics.uniqueLocations || 1} campus locations`
                    : 'Labs, classrooms, libraries & hostels'}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated sm:translate-y-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#142B4A] text-white">
                  <CheckCircle2 className="h-5 w-5 text-[#16A6A1]" />
                </div>
                <p className="mt-5 text-3xl font-extrabold text-[#16A6A1]">
                  {apiConnected ? `${metrics.resolutionRate}%` : '99.2%'}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#172B4D]">
                  {apiConnected ? 'Resolution Rate' : 'Service Reliability'}
                </p>
                <p className="mt-1 text-xs text-[#718096]">
                  {apiConnected
                    ? `${metrics.resolved} requests verified resolved`
                    : 'Transparent end-to-end SLA tracking'}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF4E2] text-[#E5A33D]">
                  <Clock className="h-5 w-5" />
                </div>
                <p className="mt-5 text-3xl font-extrabold text-[#142B4A]">
                  {apiConnected ? metrics.activeCount : '< 2m'}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#172B4D]">
                  {apiConnected ? 'Active Open & In Progress' : 'Submission Time'}
                </p>
                <p className="mt-1 text-xs text-[#718096]">
                  {apiConnected
                    ? `${metrics.open} open • ${metrics.inProgress} in progress`
                    : 'Streamlined intake for busy students'}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated sm:translate-y-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F5EF] text-[#22966B]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <p className="mt-5 text-3xl font-extrabold text-[#22966B]">
                  {apiConnected ? 'Live' : '100%'}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#172B4D]">
                  Database Synchronized
                </p>
                <p className="mt-1 text-xs text-[#718096]">
                  {apiConnected
                    ? 'Connected directly to CampusCare API'
                    : 'Enterprise MySQL-backed persistence'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#16A6A1]">
            Platform Capabilities
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#142B4A]">
            Enterprise facility clarity across your entire campus
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#718096]">
            Purpose-built workflows ensure every broken fixture, cooling issue, or lab equipment
            fault is logged cleanly and resolved without lost emails or guesswork.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: 'Guided Issue Intake',
              desc: 'Preset campus locations, smart category helpers, and real-time validation ensure every ticket has actionable details.',
            },
            {
              icon: Layers,
              title: 'Live Status Lifecycle',
              desc: 'Track every request seamlessly across Open, In Progress, and Resolved states with instant database synchronization.',
            },
            {
              icon: FileText,
              title: 'Exportable Facility Reports',
              desc: 'Generate clean CSV datasets and print-ready CampusCare PDF reports with KPI summaries and location breakdowns.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:border-[#16A6A1]/50"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F6F4] text-[#142B4A]">
                  <Icon className="h-5 w-5 text-[#16A6A1]" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#142B4A]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#718096]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dual Experience Showcase */}
      <section id="experiences" className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#16A6A1]">
              Role-Tailored Workspaces
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#142B4A]">
              One platform, two dedicated experiences
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Student Experience */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F5F7FA] p-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E5F6F4] px-3 py-1 text-xs font-bold text-[#142B4A]">
                  <Users className="h-3.5 w-3.5 text-[#16A6A1]" />
                  Student Experience
                </div>
                <h3 className="mt-4 text-2xl font-bold text-[#142B4A]">
                  Simplicity & Total Transparency
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#718096]">
                  Students shouldn’t wonder if their classroom or hostel report was seen. CampusCare
                  provides a calm, intuitive portal with step-by-step ticket visibility.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-[#172B4D]">
                  {[
                    'Submit maintenance issues with quick campus location presets',
                    'Visual 3-stage progress stepper on every request',
                    'Filter by Open, In Progress, or Resolved status anytime',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22966B]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => handleOpenPortal('student')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16A6A1] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#118581]"
                >
                  Open Student Portal
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Faculty / Maintenance Staff Experience */}
            <div className="flex flex-col justify-between rounded-2xl bg-[#142B4A] p-8 text-white shadow-elevated">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#E5F6F4]">
                  <Wrench className="h-3.5 w-3.5 text-[#16A6A1]" />
                  Faculty & Maintenance Staff
                </div>
                <h3 className="mt-4 text-2xl font-bold text-white">
                  Organization, Control & Analytics
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Built for facility directors and technicians who need crisp work-order triage,
                  instant status updates, location hotspots, and exportable reports.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-100">
                  {[
                    'One-click status transitions (Open → In Progress → Resolved)',
                    'Live KPI gauges, status donut chart & location workload bars',
                    'Download branded CampusCare CSV & printable facility reports',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A6A1]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => handleOpenPortal('staff')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#142B4A] transition hover:bg-[#E5F6F4]"
                >
                  Open Staff Operations Console
                  <ArrowRight className="h-4 w-4 text-[#16A6A1]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How CampusCare Works */}
      <section id="workflow" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#16A6A1]">
            Workflow
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#142B4A]">
            From issue report to verified fix in three steps
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Submit Request',
              desc: 'Select the campus building or lab, describe the issue, and log it directly into CampusCare.',
            },
            {
              step: '02',
              title: 'Assign & Dispatch',
              desc: 'Maintenance staff review open requests, prioritize urgent rooms, and mark work In Progress.',
            },
            {
              step: '03',
              title: 'Resolve & Report',
              desc: 'Once repaired, tickets move to Resolved—updating student trackers and facility analytics instantly.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
            >
              <span className="font-mono text-xs font-bold text-[#16A6A1]">STEP {item.step}</span>
              <h3 className="mt-2 text-lg font-bold text-[#142B4A]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#718096]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Campus Status Preview */}
      <section id="live-board" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
            <div>
              <h3 className="text-lg font-bold text-[#142B4A]">Live CampusCare Activity Feed</h3>
              <p className="text-xs text-[#718096]">
                Real-time snapshot of recent maintenance tickets synced with the backend
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenPortal('student')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5F6F4] px-4 py-2 text-xs font-bold text-[#142B4A] transition hover:bg-[#16A6A1] hover:text-white"
            >
              Sign In to View All
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {requests.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {requests.slice(0, 5).map((req) => (
                <div
                  key={req.request_id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-[#F5F7FA]/70"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#16A6A1]">
                        {formatRequestCode(req.request_id)}
                      </span>
                      <span className="text-sm font-bold text-[#142B4A]">{req.location}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[#718096]">{req.description}</p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-semibold text-[#142B4A]">
                {apiConnected
                  ? 'All campus facilities are running smoothly — no open maintenance requests yet.'
                  : 'Start the Flask backend server to stream live CampusCare facility tickets here.'}
              </p>
              <p className="mt-1 text-xs text-[#718096]">
                CampusCare connects to <code className="font-mono">http://127.0.0.1:5000</code> via{' '}
                <code className="font-mono">/api</code>.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#0B1930] text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 py-12 sm:px-6 md:flex-row lg:px-8">
          <div className="max-w-sm">
            <BrandLogo variant="full" theme="dark" size="md" showTagline />
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              CampusCare is a Smart Campus Maintenance & Facility Management Platform designed to
              keep academic spaces reliable, safe, and welcoming every day.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-3">
            <div>
              <p className="font-bold uppercase tracking-wider text-white">Platform</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="#features" className="hover:text-[#16A6A1]">
                    Capabilities
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="hover:text-[#16A6A1]">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#live-board" className="hover:text-[#16A6A1]">
                    Live Status
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-white">Portals</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link to="/login?role=student" className="hover:text-[#16A6A1]">
                    Student Portal
                  </Link>
                </li>
                <li>
                  <Link to="/login?role=staff" className="hover:text-[#16A6A1]">
                    Staff Operations
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-[#16A6A1]">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} CampusCare — Smarter Campus. Better Living. All rights
          reserved.
        </div>
      </footer>
    </div>
  );
};
