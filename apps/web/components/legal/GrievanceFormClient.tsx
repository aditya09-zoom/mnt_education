'use client';

import React, { useRef, useState } from 'react';
import {
  validateEmail,
  validateFullName,
  validateIndianMobile,
} from '@/lib/auth/validation';
import { LoadingButton } from '@/components/LoadingButton';

const GRIEVANCE_CATEGORIES = [
  'Inaccurate College / Fee / Course Information',
  'Privacy or Account Data Deletion Request',
  'Counselling Service or Communication Issue',
  'Technical Bug or Broken Website Page',
  'Content Copyright or Trademark Notice',
  'Other Grievance',
];

export function GrievanceFormClient() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [description, setDescription] = useState('');

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  const validate = () => {
    const next: Record<string, string | undefined> = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validateIndianMobile(phone),
      category: category ? undefined : 'Please select a grievance category.',
      description:
        description.trim().length >= 15
          ? undefined
          : 'Please describe your concern in at least 15 characters.',
    };
    setErrors(next);
    if (next.fullName) nameRef.current?.focus();
    else if (next.phone) phoneRef.current?.focus();
    else if (next.email) emailRef.current?.focus();
    else if (next.category) categoryRef.current?.focus();
    else if (next.description) descRef.current?.focus();
    return !Object.values(next).some(Boolean);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    setSubmitSuccess(null);
    setJustSubmitted(false);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/grievance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          category,
          reference_url: referenceUrl.trim(),
          description: description.trim(),
        }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        message?: string;
      };
      if (!res.ok || !json.success) {
        setSubmitError(json.error || 'Unable to submit grievance right now.');
        return;
      }
      setSubmitSuccess(
        json.message ||
          'Your grievance has been recorded cleanly. Thank you for bringing this to our attention.'
      );
      setJustSubmitted(true);
      setTimeout(() => setJustSubmitted(false), 3000);
      setCategory('');
      setReferenceUrl('');
      setDescription('');
      setErrors({});
    } catch {
      setSubmitError('Network error while submitting your grievance. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasErr?: string) =>
    `min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:ring-2 ${
      hasErr
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
        : 'border-slate-300 focus:border-mmt-green focus:ring-mmt-green/15'
    }`;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-5 space-y-4 rounded-2xl border border-slate-200 bg-mmt-neutral/40 p-5 sm:p-7"
    >
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {submitError}
        </div>
      )}

      {submitSuccess && (
        <div
          role="status"
          className="rounded-xl border border-mmt-green/25 bg-mmt-tint/60 px-4 py-3 text-sm font-medium text-mmt-forest"
        >
          ✓ {submitSuccess}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gr-name" className="mb-1.5 block text-sm font-semibold text-mmt-black">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            ref={nameRef}
            id="gr-name"
            type="text"
            value={fullName}
            aria-invalid={Boolean(errors.fullName)}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
            }}
            placeholder="Your full name"
            className={inputClass(errors.fullName)}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="gr-phone" className="mb-1.5 block text-sm font-semibold text-mmt-black">
            Mobile Number <span className="text-red-600">*</span>
          </label>
          <input
            ref={phoneRef}
            id="gr-phone"
            type="tel"
            inputMode="numeric"
            value={phone}
            aria-invalid={Boolean(errors.phone)}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
            }}
            placeholder="10-digit mobile number"
            className={inputClass(errors.phone)}
          />
          {errors.phone && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.phone}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gr-email" className="mb-1.5 block text-sm font-semibold text-mmt-black">
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            ref={emailRef}
            id="gr-email"
            type="email"
            value={email}
            aria-invalid={Boolean(errors.email)}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="you@example.com"
            className={inputClass(errors.email)}
          />
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="gr-category" className="mb-1.5 block text-sm font-semibold text-mmt-black">
            Complaint Category <span className="text-red-600">*</span>
          </label>
          <select
            ref={categoryRef}
            id="gr-category"
            value={category}
            aria-invalid={Boolean(errors.category)}
            onChange={(e) => {
              setCategory(e.target.value);
              if (errors.category) setErrors((p) => ({ ...p, category: undefined }));
            }}
            className={inputClass(errors.category)}
          >
            <option value="">Select category</option>
            {GRIEVANCE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.category}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="gr-url" className="mb-1.5 block text-sm font-semibold text-mmt-black">
          Affected Page URL or College Name (Optional)
        </label>
        <input
          id="gr-url"
          type="text"
          value={referenceUrl}
          onChange={(e) => setReferenceUrl(e.target.value)}
          placeholder="e.g., /colleges/... or institution name"
          className={inputClass()}
        />
      </div>

      <div>
        <label htmlFor="gr-desc" className="mb-1.5 block text-sm font-semibold text-mmt-black">
          Description of Grievance <span className="text-red-600">*</span>
        </label>
        <textarea
          ref={descRef}
          id="gr-desc"
          rows={4}
          value={description}
          aria-invalid={Boolean(errors.description)}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
          }}
          placeholder="Share specific details, supporting context, or requested correction..."
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:ring-2 ${
            errors.description
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-mmt-green focus:ring-mmt-green/15'
          }`}
        />
        {errors.description && (
          <p className="mt-1 text-xs font-medium text-red-600">{errors.description}</p>
        )}
      </div>

      <LoadingButton
        type="submit"
        isLoading={submitting}
        isSuccess={justSubmitted}
        loadingText="Submitting Grievance..."
        successText="Grievance Submitted"
        rounded="full"
        size="md"
      >
        <span>Submit Grievance</span>
        <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
      </LoadingButton>
    </form>
  );
}
