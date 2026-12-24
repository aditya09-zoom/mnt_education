"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseBrowserConfigured } from "@/lib/supabase/client";
import { trackEvent } from "@/lib/seo/analytics";
import { HeadingType, SplitHeading } from "@/components/animations/SplitHeading";
import { LoadingButton } from "@/components/LoadingButton";

export interface CounsellingCollegeOption {
  id: string;
  name: string;
  slug: string;
}

export interface CounsellingEnquiryItem {
  id: string;
  student_name: string;
  interested_course_name: string | null;
  preferred_college_name: string | null;
  preferred_location: string | null;
  lead_status: string;
  created_at: string;
}

interface FreeCounsellingClientProps {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string;
    emailVerified: boolean;
  };
  colleges: CounsellingCollegeOption[];
  streams: string[];
  initialCollegeSlug?: string;
  initialStream?: string;
  initialCity?: string;
  initialEnquiries: CounsellingEnquiryItem[];
}

const PHONE_REGEX = /^[6-9]\d{9}$/;

function normalizeMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

const roadmapSteps = [
  {
    step: "01",
    title: "Profile & Stream Assessment",
    description:
      "We evaluate your academic background, entrance exam scores, and career goals to match you with the right stream and institutions.",
  },
  {
    step: "02",
    title: "Admission & Document Readiness",
    description:
      "Get clear guidance on cutoffs, eligibility criteria, verification documents, and application forms across shortlisted colleges.",
  },
  {
    step: "03",
    title: "Deadlines & Fee Finalization",
    description:
      "Stay ahead of counselling rounds, fee schedules, and scholarship criteria so you never miss an important admission milestone.",
  },
];

export default function FreeCounsellingClient({
  user,
  colleges,
  streams,
  initialCollegeSlug = "",
  initialStream = "",
  initialCity = "",
  initialEnquiries,
}: FreeCounsellingClientProps) {
  const router = useRouter();

  const initialCollege = useMemo(() => {
    if (!initialCollegeSlug) return null;
    return colleges.find((c) => c.slug === initialCollegeSlug) ?? null;
  }, [colleges, initialCollegeSlug]);

  const [studentName, setStudentName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [selectedCollegeId, setSelectedCollegeId] = useState(initialCollege?.id ?? "");
  const [stream, setStream] = useState(initialStream);
  const [location, setLocation] = useState(initialCity);
  const [message, setMessage] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [enquiries, setEnquiries] = useState<CounsellingEnquiryItem[]>(initialEnquiries);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const selectedCollege = useMemo(
    () => colleges.find((c) => c.id === selectedCollegeId) ?? null,
    [colleges, selectedCollegeId]
  );

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      if (isSupabaseBrowserConfigured()) {
        const supabase = createClient();
        await supabase.auth.signOut();
      }
    } finally {
      router.replace("/login?redirect=%2Ffree-counselling");
      router.refresh();
    }
  }

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (studentName.trim().length < 2) {
      errors.studentName = "Please enter your full name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    const normalized = normalizeMobile(phone);
    if (!PHONE_REGEX.test(normalized)) {
      errors.phone = "Please enter a valid 10-digit Indian mobile number.";
    }
    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError("");
    setSubmitSuccess("");
    setJustConfirmed(false);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      if (errors.studentName) nameRef.current?.focus();
      else if (errors.phone) phoneRef.current?.focus();
      else if (errors.email) emailRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/counselling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: studentName.trim(),
          email: email.trim().toLowerCase(),
          phone: normalizeMobile(phone),
          preferred_college_id: selectedCollege?.id ?? null,
          preferred_college_name: selectedCollege?.name ?? null,
          interested_course_name: stream.trim() || null,
          preferred_location: location.trim() || null,
          message: message.trim() || null,
        }),
      });

      const payload = (await res.json()) as {
        success?: boolean;
        error?: string;
        data?: CounsellingEnquiryItem;
      };

      if (res.status === 401) {
        router.replace("/login?redirect=%2Ffree-counselling");
        return;
      }

      if (!res.ok || !payload.success || !payload.data) {
        setSubmitError(payload.error || "Unable to submit your counselling request.");
        return;
      }

      setEnquiries((prev) => [payload.data!, ...prev]);
      trackEvent("counselling_request_submitted", {
        stream: stream.trim() || "unspecified",
        college_selected: Boolean(selectedCollege?.id),
      });
      setMessage("");
      setJustConfirmed(true);
      setSubmitSuccess(
        "Your free counselling request has been submitted! An education advisor will reach out shortly."
      );
      setTimeout(() => setJustConfirmed(false), 3000);
    } catch {
      setSubmitError("Network error while submitting your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Top Breadcrumb + Authenticated User Bar */}
        <div className="mb-8 flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="transition hover:text-mmt-green">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-mmt-green">Free Counselling</span>
            </nav>
            <div className="inline-flex items-center gap-2 rounded-full border border-mmt-gold/40 bg-amber-50/70 px-3 py-1 text-xs font-semibold text-mmt-black">
              <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
              1-on-1 Guided Admission Support
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-mmt-neutral px-3.5 py-2 text-xs text-slate-700">
              <span className="h-2 w-2 shrink-0 rounded-full bg-mmt-green" aria-hidden="true" />
              <span className="max-w-[210px] truncate font-medium">
                {user.fullName || user.email}
              </span>
            </div>
            <LoadingButton
              type="button"
              onClick={handleLogout}
              isLoading={isLoggingOut}
              loadingText="Logging out..."
              variant="secondary"
              rounded="full"
              size="sm"
            >
              Log Out
            </LoadingButton>
          </div>
        </div>

        {/* Hero Heading */}
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <SplitHeading
            as="h1"
            greenText="Book Your Free"
            blackText="Admission Counselling"
            align="center"
            immediate
            showGoldLine
            className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-[42px] lg:leading-[1.15]"
          />
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Share your preferred course, location, or shortlisted college. Our MMT Education
            counsellors provide transparent guidance on eligibility, fees, scholarships, and
            admission timelines at zero cost.
          </p>
        </div>

        {/* Main Two-Column Content */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Form Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_36px_-14px_rgba(6,75,53,0.12)] sm:p-8 lg:col-span-7">
            <div className="mb-6 text-center">
              <HeadingType
                as="h2"
                text="Counselling Request Form"
                className="text-xl font-bold text-mmt-black"
              />
              <p className="mt-1 text-sm text-slate-500">
                Signed in as <span className="font-medium text-slate-700">{user.email}</span>
              </p>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <span>{submitError}</span>
              </div>
            )}

            {submitSuccess && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-mmt-green/25 bg-mmt-tint/50 px-4 py-3 text-sm font-medium text-mmt-forest"
              >
                <span aria-hidden="true" className="font-bold text-mmt-green">✓</span>
                <span>{submitSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="counselling-name" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    ref={nameRef}
                    id="counselling-name"
                    type="text"
                    autoComplete="name"
                    value={studentName}
                    aria-invalid={Boolean(fieldErrors.studentName)}
                    onChange={(e) => {
                      setStudentName(e.target.value);
                      if (fieldErrors.studentName) setFieldErrors((p) => ({ ...p, studentName: "" }));
                    }}
                    placeholder="Enter your full name"
                    className={`min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:ring-2 ${
                      fieldErrors.studentName
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:border-mmt-green focus:ring-mmt-green/15"
                    }`}
                  />
                  {fieldErrors.studentName && (
                    <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.studentName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="counselling-phone" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                    Mobile Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    ref={phoneRef}
                    id="counselling-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={phone}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: "" }));
                    }}
                    placeholder="10-digit mobile number"
                    className={`min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:ring-2 ${
                      fieldErrors.phone
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:border-mmt-green focus:ring-mmt-green/15"
                    }`}
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="counselling-email" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input
                  ref={emailRef}
                  id="counselling-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                  }}
                  placeholder="you@example.com"
                  className={`min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:ring-2 ${
                    fieldErrors.email
                      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                      : "border-slate-300 focus:border-mmt-green focus:ring-mmt-green/15"
                  }`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="counselling-stream" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                    Interested Stream / Course
                  </label>
                  <select
                    id="counselling-stream"
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:border-mmt-green focus:ring-2 focus:ring-mmt-green/15"
                  >
                    <option value="">Select stream (optional)</option>
                    {streams.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="counselling-location" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                    Preferred City / State
                  </label>
                  <input
                    id="counselling-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Noida, Uttar Pradesh"
                    className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:border-mmt-green focus:ring-2 focus:ring-mmt-green/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="counselling-college" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                  Preferred College (Optional)
                </label>
                <select
                  id="counselling-college"
                  value={selectedCollegeId}
                  onChange={(e) => setSelectedCollegeId(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:border-mmt-green focus:ring-2 focus:ring-mmt-green/15"
                >
                  <option value="">Undecided — help me shortlist</option>
                  {colleges.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="counselling-message" className="mb-1.5 block text-sm font-semibold text-mmt-black">
                  Questions / Exam Scores (Optional)
                </label>
                <textarea
                  id="counselling-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share entrance exam ranks, budget preferences, or any questions..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-mmt-black outline-none transition focus:border-mmt-green focus:ring-2 focus:ring-mmt-green/15"
                />
              </div>

              <LoadingButton
                type="submit"
                isLoading={isSubmitting}
                isSuccess={justConfirmed}
                loadingText="Submitting Request..."
                successText="Session Confirmed"
                rounded="full"
                size="lg"
                fullWidth
              >
                <span>Confirm Free Counselling Session</span>
                <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
              </LoadingButton>
            </form>
          </div>

          {/* Sidebar: Counselling Process & Submitted Requests */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-mmt-neutral/70 p-6">
              <HeadingType
                as="h2"
                text="How Our Free Counselling Works"
                className="text-lg font-bold text-mmt-black"
              />
              <div className="mx-auto mt-2 h-0.5 w-12 rounded-full bg-mmt-gold" aria-hidden="true" />
              <div className="mt-5 space-y-4">
                {roadmapSteps.map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-3.5 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-mmt-tint text-xs font-extrabold text-mmt-green">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-mmt-black">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col items-center justify-center gap-2 text-center">
                <HeadingType
                  as="h2"
                  text="Your Counselling Requests"
                  className="text-lg font-bold text-mmt-black"
                />
                <span className="rounded-full bg-mmt-tint px-2.5 py-0.5 text-xs font-semibold text-mmt-green">
                  {enquiries.length}
                </span>
              </div>

              {enquiries.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  No counselling requests submitted yet. Complete the form to schedule your first
                  1-on-1 session.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {enquiries.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl border border-slate-200/90 bg-mmt-neutral/50 p-3.5 text-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-mmt-black">
                          {item.preferred_college_name || item.interested_course_name || "General Counselling"}
                        </span>
                        <span className="shrink-0 rounded-full border border-mmt-green/25 bg-mmt-tint px-2 py-0.5 text-[11px] font-semibold text-mmt-green">
                          {item.lead_status}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                        {item.interested_course_name && <span>Stream: {item.interested_course_name}</span>}
                        {item.preferred_location && <span>Location: {item.preferred_location}</span>}
                        <span>
                          {new Date(item.created_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
