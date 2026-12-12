import React, { useState } from 'react';
import { CheckCircle2, MapPin, Send, Sparkles, X } from 'lucide-react';
import type { CreateRequestPayload, MaintenanceRequest } from '../types/maintenance';
import { CATEGORY_CHIPS, PRESET_LOCATIONS } from '../utils/maintenanceHelpers';

interface SubmitRequestFormProps {
  onSubmit: (payload: CreateRequestPayload) => Promise<MaintenanceRequest>;
  onSuccess?: (created: MaintenanceRequest) => void;
  onCancel?: () => void;
  compact?: boolean;
}

export const SubmitRequestForm: React.FC<SubmitRequestFormProps> = ({
  onSubmit,
  onSuccess,
  onCancel,
}) => {
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleCategoryClick = (label: string, prefix: string) => {
    setSelectedCategory(label);
    if (!description.trim() && prefix) {
      setDescription(prefix);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedLoc = location.trim();
    const trimmedDesc = description.trim();

    if (!trimmedLoc) {
      setFormError('Please specify the campus location (e.g. Computer Lab, Library).');
      return;
    }
    if (trimmedLoc.length > 100) {
      setFormError('Location must be 100 characters or fewer.');
      return;
    }
    if (!trimmedDesc) {
      setFormError('Please describe the maintenance issue so staff can respond quickly.');
      return;
    }
    if (trimmedDesc.length > 255) {
      setFormError('Description must be 255 characters or fewer.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onSubmit({ location: trimmedLoc, description: trimmedDesc });
      setLocation('');
      setDescription('');
      setSelectedCategory('');
      onSuccess?.(created);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="cc-location" className="text-xs font-semibold uppercase tracking-wider text-[#142B4A]">
            Campus Location
          </label>
          <span className="font-mono text-[11px] text-[#718096]">{location.length}/100</span>
        </div>
        <div className="relative mt-1.5">
          <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#16A6A1]" />
          <input
            id="cc-location"
            type="text"
            maxLength={100}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Computer Lab, Classroom 101, College Library"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-[#172B4D] placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none focus:ring-2 focus:ring-[#16A6A1]/20"
          />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {PRESET_LOCATIONS.map((loc) => {
            const active = location === loc;
            return (
              <button
                key={loc}
                type="button"
                onClick={() => setLocation(loc)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-[#16A6A1] bg-[#E5F6F4] text-[#142B4A]'
                    : 'border-slate-200 bg-slate-50 text-[#718096] hover:border-slate-300 hover:text-[#172B4D]'
                }`}
              >
                {loc}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#142B4A]">
            Issue Category (Optional Helper)
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#16A6A1]">
            <Sparkles className="h-3 w-3" />
            Auto-routed to staff
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CATEGORY_CHIPS.map((chip) => {
            const active = selectedCategory === chip.label;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleCategoryClick(chip.label, chip.promptPrefix)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-[#142B4A] bg-[#142B4A] text-white'
                    : 'border-slate-200 bg-white text-[#718096] hover:border-[#16A6A1] hover:text-[#142B4A]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="cc-description" className="text-xs font-semibold uppercase tracking-wider text-[#142B4A]">
            Issue Description
          </label>
          <span
            className={`font-mono text-[11px] ${
              description.length > 230 ? 'font-semibold text-[#E5A33D]' : 'text-[#718096]'
            }`}
          >
            {description.length}/255
          </span>
        </div>
        <textarea
          id="cc-description"
          rows={3}
          maxLength={255}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what needs attention (e.g., Ceiling fan is making noise, Tube light flickering)..."
          className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#172B4D] placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none focus:ring-2 focus:ring-[#16A6A1]/20"
        />
      </div>

      {formError && (
        <div className="rounded-xl border border-[#D9534F]/30 bg-[#FDECEC] px-4 py-2.5 text-xs font-medium text-[#B93834]">
          {formError}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#718096] transition hover:bg-slate-50 hover:text-[#172B4D]"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#16A6A1] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#118581] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit Request
            </>
          )}
        </button>
      </div>
    </form>
  );
};

interface SubmitRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateRequestPayload) => Promise<MaintenanceRequest>;
}

export const SubmitRequestModal: React.FC<SubmitRequestModalProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0B1930]/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#142B4A] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16A6A1]/20 text-[#E5F6F4]">
              <CheckCircle2 className="h-4 w-4 text-[#16A6A1]" />
            </div>
            <div>
              <h3 className="text-base font-bold">Report a Campus Issue</h3>
              <p className="text-xs text-slate-300">
                CampusCare Facility Dispatch • Real-time tracking
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          <SubmitRequestForm
            onSubmit={onSubmit}
            onSuccess={() => onClose()}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
};
