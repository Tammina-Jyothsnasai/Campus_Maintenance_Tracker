import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home, Wrench } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

export const NotFoundPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Page Not Found — CampusCare';
  }, []);

  return (
    <div className="campus-grid-bg flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 text-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-elevated">
        <div className="flex justify-center">
          <BrandLogo variant="full" size="md" />
        </div>
        <div className="mx-auto mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F6F4] text-[#142B4A]">
          <Wrench className="h-7 w-7 text-[#16A6A1]" />
        </div>
        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-[#16A6A1]">
          Error 404
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#142B4A]">Page not found</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#718096]">
          The CampusCare page you requested could not be located. Return to the main campus portal
          or open your maintenance dashboard.
        </p>
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#142B4A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B1930]"
          >
            <Home className="h-4 w-4 text-[#16A6A1]" />
            CampusCare Home
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#142B4A] transition hover:border-[#16A6A1]"
          >
            <ArrowLeft className="h-4 w-4" />
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
