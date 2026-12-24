'use client';

import { useRef, useState, type FormEvent } from 'react';
import { HeadingType } from '@/components/animations/SplitHeading';
import { LoadingButton } from '@/components/LoadingButton';
import {
  validateFullName,
  validateIndianMobile,
} from '@/lib/auth/validation';
import type { StudentProfileRecord } from '@/lib/student/profile';
import { useStudentPortal } from '@/components/student/StudentPortalProvider';
import { ProfileShell } from './ProfileShell';

interface ProfileSettingsClientProps {
  initialProfile: StudentProfileRecord;
}

interface SettingsFieldErrors {
  fullName?: string;
  phone?: string;
  city?: string;
  state?: string;
}

export function ProfileSettingsClient({
  initialProfile,
}: ProfileSettingsClientProps) {
  const { refreshProfile, showToast } = useStudentPortal();

  const [fullName, setFullName] = useState(initialProfile.full_name ?? '');
  const [phone, setPhone] = useState(initialProfile.phone ?? '');
  const [city, setCity] = useState(initialProfile.city ?? '');
  const [state, setState] = useState(initialProfile.state ?? '');

  const [fieldErrors, setFieldErrors] = useState<SettingsFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const nextErrors: SettingsFieldErrors = {
      fullName: validateFullName(fullName),
      phone: phone.trim() ? validateIndianMobile(phone) : undefined,
      city:
        city.trim().length > 80
          ? 'City name must be 80 characters or fewer.'
          : undefined,
      state:
        state.trim().length > 80
          ? 'State name must be 80 characters or fewer.'
          : undefined,
    };

    setFieldErrors(nextErrors);

    if (nextErrors.fullName) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.phone) {
      phoneRef.current?.focus();
      return;
    }
    if (nextErrors.city) {
      cityRef.current?.focus();
      return;
    }
    if (nextErrors.state) {
      stateRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: phone.trim(),
          city: city.trim(),
          state: state.trim(),
        }),
      });

      const data = (await res.json()) as {
        profile?: StudentProfileRecord;
        error?: string;
      };

      if (!res.ok) {
        setErrorMessage(data.error || 'Unable to save settings.');
        return;
      }

      setSuccessMessage('Your account settings have been updated.');
      showToast('success', 'Profile settings saved.');
      await refreshProfile();
    } catch {
      setErrorMessage('Network error while saving profile settings.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasErr?: string) =>
    `mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm text-mmt-black focus:outline-none focus:ring-2 ${
      hasErr
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
        : 'border-slate-300 focus:border-mmt-green focus:ring-mmt-green/20'
    }`;

  return (
    <ProfileShell
      activeTab="settings"
      title="Account Settings"
      subtitle="Update your name, contact number, and preferred location."
      studentName={fullName || initialProfile.full_name}
      studentEmail={initialProfile.email}
    >
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <HeadingType
          as="h2"
          text="Personal Details"
          className="text-lg font-bold text-mmt-black"
        />
        <p className="mt-1 text-center text-xs text-slate-500">
          Keep your profile details accurate so our counsellors can assist you smoothly.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-mmt-gold/50 bg-mmt-tint/70 px-4 py-3 text-sm font-semibold text-mmt-green"
          >
            {successMessage}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-full-name"
                className="block text-xs font-bold uppercase tracking-wide text-mmt-black"
              >
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                ref={nameRef}
                id="settings-full-name"
                type="text"
                required
                aria-invalid={Boolean(fieldErrors.fullName)}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) {
                    setFieldErrors((p) => ({ ...p, fullName: undefined }));
                  }
                }}
                placeholder="Enter your full name"
                className={inputClass(fieldErrors.fullName)}
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-email"
                className="block text-xs font-bold uppercase tracking-wide text-mmt-black"
              >
                Registered Email
              </label>
              <input
                id="settings-email"
                type="email"
                value={initialProfile.email}
                readOnly
                disabled
                className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-600"
              />
            </div>

            <div>
              <label
                htmlFor="settings-phone"
                className="block text-xs font-bold uppercase tracking-wide text-mmt-black"
              >
                Mobile Number
              </label>
              <input
                ref={phoneRef}
                id="settings-phone"
                type="tel"
                inputMode="numeric"
                aria-invalid={Boolean(fieldErrors.phone)}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (fieldErrors.phone) {
                    setFieldErrors((p) => ({ ...p, phone: undefined }));
                  }
                }}
                placeholder="10-digit mobile number"
                className={inputClass(fieldErrors.phone)}
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-city"
                className="block text-xs font-bold uppercase tracking-wide text-mmt-black"
              >
                City
              </label>
              <input
                ref={cityRef}
                id="settings-city"
                type="text"
                aria-invalid={Boolean(fieldErrors.city)}
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (fieldErrors.city) {
                    setFieldErrors((p) => ({ ...p, city: undefined }));
                  }
                }}
                placeholder="e.g., Noida"
                className={inputClass(fieldErrors.city)}
              />
              {fieldErrors.city && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.city}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="settings-state"
                className="block text-xs font-bold uppercase tracking-wide text-mmt-black"
              >
                State
              </label>
              <input
                ref={stateRef}
                id="settings-state"
                type="text"
                aria-invalid={Boolean(fieldErrors.state)}
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  if (fieldErrors.state) {
                    setFieldErrors((p) => ({ ...p, state: undefined }));
                  }
                }}
                placeholder="e.g., Uttar Pradesh"
                className={inputClass(fieldErrors.state)}
              />
              {fieldErrors.state && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.state}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <LoadingButton
              type="submit"
              variant="primary"
              size="md"
              rounded="full"
              isLoading={submitting}
              loadingText="Saving..."
              successText="Saved"
            >
              Save Changes
            </LoadingButton>
          </div>
        </form>
      </div>
    </ProfileShell>
  );
}
