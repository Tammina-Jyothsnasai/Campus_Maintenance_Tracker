import React from 'react';
import { BrandLogo } from './BrandLogo';

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Syncing campus facility records...',
  fullScreen = false,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center bg-[#F5F7FA] px-6 text-center ${
        fullScreen ? 'min-h-screen' : 'min-h-[340px] rounded-2xl border border-slate-200/80 bg-white'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div className="absolute h-16 w-16 animate-ping rounded-2xl bg-[#16A6A1]/15" />
        <div className="relative rounded-2xl bg-white p-3 shadow-card ring-1 ring-slate-200/80">
          <BrandLogo variant="icon" size="lg" />
        </div>
      </div>
      <h2 className="mt-5 text-base font-bold tracking-tight text-[#142B4A]">
        CampusCare
      </h2>
      <p className="mt-1 text-xs font-medium text-[#718096]">{message}</p>
      <div className="mt-4 h-1.5 w-36 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-[#16A6A1]" />
      </div>
    </div>
  );
};
