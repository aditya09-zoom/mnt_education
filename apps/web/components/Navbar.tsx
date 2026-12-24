"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "../lib/data";
import { useStudentPortal } from "./student/StudentPortalProvider";

interface StreamCategory {
  id: string;
  label: string;
  shortLabel: string;
  streamParam?: string;
  description: string;
}

interface CityItem {
  name: string;
  state: string;
  badge?: string;
}

interface FeaturedCollegeLink {
  label: string;
  city: string;
  stateLabel: string;
  stream: string;
  href: string;
}

const topCollegeStreams: StreamCategory[] = [
  {
    id: "law",
    label: "Top Law Colleges",
    shortLabel: "Law",
    streamParam: "Law",
    description:
      "BA LL.B, BBA LL.B, 3-Year LL.B & LL.M colleges with CLAT & fee insights",
  },
  {
    id: "engineering",
    label: "Top Engineering Colleges",
    shortLabel: "Engineering",
    streamParam: "Engineering",
    description: "B.Tech, B.E & M.Tech institutes across UP & Delhi NCR",
  },
  {
    id: "medical",
    label: "Top Medical Colleges",
    shortLabel: "Medical",
    streamParam: "Medical",
    description: "MBBS, BDS & allied health science colleges with admission details",
  },
  {
    id: "management",
    label: "Top Management Colleges",
    shortLabel: "Management",
    streamParam: "Management",
    description:
      "Pan-India MBA/PGDM, BBA/BMS/IPM & Executive MBA business schools by fees, exams & placements",
  },
  {
    id: "commerce",
    label: "Top Commerce Colleges",
    shortLabel: "Commerce",
    streamParam: "Commerce",
    description: "B.Com, M.Com & finance degree colleges by city and fees",
  },
  {
    id: "it-computer",
    label: "Top IT & Computer Colleges",
    shortLabel: "IT & Computer",
    streamParam: "IT & Computer",
    description: "BCA, MCA & computer application institutes across top cities",
  },
  {
    id: "all-up",
    label: "All Top Colleges in UP",
    shortLabel: "All UP Colleges",
    description: "Explore all published colleges across Noida, Greater Noida & Uttar Pradesh",
  },
];

const collegeCities: CityItem[] = [
  { name: "Greater Noida", state: "Uttar Pradesh", badge: "UP Hub" },
  { name: "Noida", state: "Uttar Pradesh", badge: "UP Hub" },
  { name: "Ghaziabad", state: "Uttar Pradesh" },
  { name: "Lucknow", state: "Uttar Pradesh" },
  { name: "Varanasi", state: "Uttar Pradesh" },
  { name: "Kanpur", state: "Uttar Pradesh" },
  { name: "Prayagraj", state: "Uttar Pradesh" },
  { name: "Meerut", state: "Uttar Pradesh" },
  { name: "Agra", state: "Uttar Pradesh" },
  { name: "Delhi", state: "Delhi", badge: "NCR" },
  { name: "New Delhi", state: "Delhi", badge: "NCR" },
  { name: "Gurugram", state: "Haryana", badge: "NCR" },
  { name: "Faridabad", state: "Haryana", badge: "NCR" },
  { name: "Sonipat", state: "Haryana", badge: "NCR" },
];

const popularStreamFilterCities: CityItem[] = [
  { name: "Greater Noida", state: "Uttar Pradesh" },
  { name: "Noida", state: "Uttar Pradesh" },
  { name: "Ghaziabad", state: "Uttar Pradesh" },
  { name: "Lucknow", state: "Uttar Pradesh" },
  { name: "Varanasi", state: "Uttar Pradesh" },
  { name: "Kanpur", state: "Uttar Pradesh" },
  { name: "Delhi", state: "Delhi" },
];

const featuredCollegeLinks: FeaturedCollegeLink[] = [
  {
    label: "School of Law, Galgotias University",
    city: "Greater Noida",
    stateLabel: "Greater Noida, UP",
    stream: "Law",
    href: "/colleges/school-of-law-galgotias-university-greater-noida",
  },
  {
    label: "Lloyd Law College",
    city: "Greater Noida",
    stateLabel: "Greater Noida, UP",
    stream: "Law",
    href: "/colleges/lloyd-law-college-greater-noida",
  },
  {
    label: "School of Law, Bennett University",
    city: "Greater Noida",
    stateLabel: "Greater Noida, UP",
    stream: "Law",
    href: "/colleges/school-of-law-bennett-university-greater-noida",
  },
  {
    label: "Amity Law School, Amity University",
    city: "Noida",
    stateLabel: "Noida, UP",
    stream: "Law",
    href: "/colleges/amity-law-school-amity-university-noida",
  },
  {
    label: "School of Law & Legal Affairs, NIU",
    city: "Greater Noida",
    stateLabel: "Greater Noida, UP",
    stream: "Law",
    href: "/colleges/school-of-law-and-legal-affairs-noida-international-university-greater-noida",
  },
  {
    label: "AIIMS New Delhi",
    city: "New Delhi",
    stateLabel: "New Delhi, Delhi",
    stream: "Medical",
    href: "/colleges/aiims-new-delhi",
  },
  {
    label: "King George's Medical University (KGMU)",
    city: "Lucknow",
    stateLabel: "Lucknow, UP",
    stream: "Medical",
    href: "/colleges/king-georges-medical-university-lucknow",
  },
  {
    label: "GIMS Greater Noida",
    city: "Greater Noida",
    stateLabel: "Greater Noida, UP",
    stream: "Medical",
    href: "/colleges/government-institute-of-medical-sciences-greater-noida",
  },
  {
    label: "Maulana Azad Medical College (MAMC)",
    city: "New Delhi",
    stateLabel: "New Delhi, Delhi",
    stream: "Medical",
    href: "/colleges/maulana-azad-medical-college-new-delhi",
  },
];

type PrimaryCategory = "top-colleges" | "by-city" | "featured";

const navHrefMap: Record<string, string> = {
  Exams: "/#home-exams",
  Courses: "/#streams",
  Resources: "/#home-updates",
  Counselling: "/free-counselling",
};

function buildCollegeHref(params: Record<string, string | undefined>) {
  const sp = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val) sp.set(key, val);
  }
  const qs = sp.toString();
  return qs ? `/colleges?${qs}` : "/colleges";
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="MMT Education Home"
      className={`inline-flex shrink-0 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mmt-green ${
        light ? "rounded-xl bg-white px-3 py-1.5 shadow-sm" : ""
      }`}
    >
      <Image
        src="/images/logo/mmt-logo.png"
        alt="MMT Education"
        width={176}
        height={53}
        priority
        className="h-9 w-auto object-contain sm:h-11"
      />
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollegesOpen, setDesktopCollegesOpen] = useState(false);
  const [primaryCategory, setPrimaryCategory] =
    useState<PrimaryCategory>("top-colleges");
  const [selectedStreamId, setSelectedStreamId] = useState<string>("law");
  const [selectedCityName, setSelectedCityName] =
    useState<string>("Greater Noida");

  // Mobile nested accordion state
  const [mobileCollegesOpen, setMobileCollegesOpen] = useState(false);
  const [mobileTopCollegesOpen, setMobileTopCollegesOpen] = useState(true);
  const [mobileByCityOpen, setMobileByCityOpen] = useState(false);
  const [mobileExpandedCity, setMobileExpandedCity] = useState<string | null>(
    "Greater Noida"
  );

  const dropdownWrapperRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const mobileSheetRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const [mobileEntered, setMobileEntered] = useState(false);
  const hoverPinnedRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { user, profile, authLoading, wishlistIds, compareIds, logout } =
    useStudentPortal();
  const displayName =
    profile?.full_name?.trim() ||
    (user?.user_metadata?.full_name ? String(user.user_metadata.full_name).trim() : "") ||
    user?.email?.split("@")[0] ||
    "Account";
  const shortName = displayName.split(/\s+/)[0] || "Account";
  const userInitials = displayName.slice(0, 2).toUpperCase();

  const isCollegesRoute = pathname?.startsWith("/colleges");

  const closeMobileDrawer = () => {
    setMobileEntered(false);
    setMobileOpen(false);
  };

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;

    if (mobileOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const rafId = requestAnimationFrame(() => setMobileEntered(true));
      return () => {
        cancelAnimationFrame(rafId);
        document.body.style.overflow = prevOverflow;
      };
    } else {
      setMobileEntered(false);
      if (dialog.open) {
        dialog.close();
        mobileTriggerRef.current?.focus();
      }
    }
  }, [mobileOpen]);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    clearCloseTimer();
    setDesktopCollegesOpen(false);
    setProfileMenuOpen(false);
    setMobileOpen(false);
    hoverPinnedRef.current = false;
  }, [pathname]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (!desktopCollegesOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (
        dropdownWrapperRef.current &&
        !dropdownWrapperRef.current.contains(e.target as Node)
      ) {
        clearCloseTimer();
        setDesktopCollegesOpen(false);
        hoverPinnedRef.current = false;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearCloseTimer();
        setDesktopCollegesOpen(false);
        hoverPinnedRef.current = false;
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [desktopCollegesOpen]);

  const closeDesktopDropdown = () => {
    clearCloseTimer();
    setDesktopCollegesOpen(false);
    hoverPinnedRef.current = false;
  };

  const activeStream =
    topCollegeStreams.find((s) => s.id === selectedStreamId) ??
    topCollegeStreams[0];
  const activeCity =
    collegeCities.find((c) => c.name === selectedCityName) ?? collegeCities[0];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="h-[2px] w-full bg-gradient-to-r from-mmt-green via-mmt-gold to-mmt-green" aria-hidden="true" />
      <nav
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main"
      >
        <Logo />

        {/* Desktop Navigation */}
        <ul className="hidden h-full items-center gap-8 text-sm font-medium lg:flex">
          {navLinks.map((l) => {
            if (l === "Colleges") {
              return (
                <li
                  key={l}
                  ref={dropdownWrapperRef}
                  className="flex h-full items-center lg:static"
                  onPointerEnter={(e) => {
                    clearCloseTimer();
                    if (
                      e.pointerType !== "touch" &&
                      window.matchMedia("(hover: hover)").matches
                    ) {
                      setDesktopCollegesOpen(true);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (
                      e.pointerType !== "touch" &&
                      !hoverPinnedRef.current
                    ) {
                      clearCloseTimer();
                      closeTimerRef.current = setTimeout(() => {
                        setDesktopCollegesOpen(false);
                      }, 160);
                    }
                  }}
                  onBlur={(e) => {
                    const nextTarget = e.relatedTarget as Node | null;
                    if (
                      nextTarget &&
                      dropdownWrapperRef.current &&
                      !dropdownWrapperRef.current.contains(nextTarget)
                    ) {
                      closeDesktopDropdown();
                    }
                  }}
                >
                  <button
                    ref={triggerRef}
                    type="button"
                    aria-expanded={desktopCollegesOpen}
                    aria-controls="desktop-colleges-dropdown"
                    onClick={() => {
                      clearCloseTimer();
                      if (!desktopCollegesOpen) {
                        hoverPinnedRef.current = true;
                        setDesktopCollegesOpen(true);
                      } else if (!hoverPinnedRef.current) {
                        // Opened via hover: clicking pins it open instead of snapping shut
                        hoverPinnedRef.current = true;
                      } else {
                        hoverPinnedRef.current = false;
                        setDesktopCollegesOpen(false);
                      }
                    }}
                    className={`flex h-full items-center gap-1 px-1 transition hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
                      isCollegesRoute || desktopCollegesOpen
                        ? "font-semibold text-brand"
                        : "text-navy"
                    }`}
                  >
                    <span>Colleges</span>
                    <span
                      aria-hidden="true"
                      className={`text-xs transition-transform duration-150 ${
                        desktopCollegesOpen ? "rotate-180" : ""
                      }`}
                    >
                      ▾
                    </span>
                  </button>

                  {desktopCollegesOpen && (
                    <div
                      id="desktop-colleges-dropdown"
                      className="absolute left-1/2 top-full z-50 w-[min(68rem,calc(100vw-2rem))] -translate-x-1/2 pt-1.5"
                    >
                      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                        <div className="grid grid-cols-12">
                          {/* Column 1: Primary Categories (Top Colleges / By City / Featured) */}
                          <div className="col-span-3 flex flex-col justify-between border-r border-slate-100 bg-slate-50/80 p-4">
                            <div>
                              <p className="mb-2.5 px-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                                Browse Colleges
                              </p>
                              <ul className="space-y-1">
                                <li>
                                  <button
                                    type="button"
                                    onMouseEnter={() =>
                                      setPrimaryCategory("top-colleges")
                                    }
                                    onClick={() =>
                                      setPrimaryCategory("top-colleges")
                                    }
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                                      primaryCategory === "top-colleges"
                                        ? "bg-white text-brand shadow-sm ring-1 ring-slate-200/80"
                                        : "text-navy hover:bg-white/80 hover:text-brand"
                                    }`}
                                  >
                                    <span>Top Colleges</span>
                                    <span
                                      className={
                                        primaryCategory === "top-colleges"
                                          ? "text-brand"
                                          : "text-slate-400"
                                      }
                                      aria-hidden="true"
                                    >
                                      ›
                                    </span>
                                  </button>
                                </li>

                                <li>
                                  <button
                                    type="button"
                                    onMouseEnter={() =>
                                      setPrimaryCategory("by-city")
                                    }
                                    onClick={() =>
                                      setPrimaryCategory("by-city")
                                    }
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                                      primaryCategory === "by-city"
                                        ? "bg-white text-brand shadow-sm ring-1 ring-slate-200/80"
                                        : "text-navy hover:bg-white/80 hover:text-brand"
                                    }`}
                                  >
                                    <span>By City</span>
                                    <span
                                      className={
                                        primaryCategory === "by-city"
                                          ? "text-brand"
                                          : "text-slate-400"
                                      }
                                      aria-hidden="true"
                                    >
                                      ›
                                    </span>
                                  </button>
                                </li>

                                <li>
                                  <button
                                    type="button"
                                    onMouseEnter={() =>
                                      setPrimaryCategory("featured")
                                    }
                                    onClick={() =>
                                      setPrimaryCategory("featured")
                                    }
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                                      primaryCategory === "featured"
                                        ? "bg-white text-brand shadow-sm ring-1 ring-slate-200/80"
                                        : "text-navy hover:bg-white/80 hover:text-brand"
                                    }`}
                                  >
                                    <span>Featured &amp; Filters</span>
                                    <span
                                      className={
                                        primaryCategory === "featured"
                                          ? "text-brand"
                                          : "text-slate-400"
                                      }
                                      aria-hidden="true"
                                    >
                                      ›
                                    </span>
                                  </button>
                                </li>
                              </ul>
                            </div>

                            <div className="mt-6 space-y-2 border-t border-slate-200/80 pt-3">
                              <Link
                                href="/colleges"
                                onClick={closeDesktopDropdown}
                                className="flex items-center justify-between rounded-xl bg-mmt-green px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-mmt-forest"
                              >
                                <span>Colleges Discovery Hub</span>
                                <span aria-hidden="true">→</span>
                              </Link>
                              <Link
                                href="/colleges?state=Uttar%20Pradesh&view=all"
                                onClick={closeDesktopDropdown}
                                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy transition hover:border-brand hover:text-brand"
                              >
                                <span>All Colleges in UP</span>
                                <span aria-hidden="true">→</span>
                              </Link>
                            </div>
                          </div>

                          {/* Column 2: Sub-Dropdown List (Streams OR Cities OR Filters) */}
                          <div className="col-span-4 border-r border-slate-100 p-4">
                            {primaryCategory === "top-colleges" && (
                              <div>
                                <p className="mb-2.5 px-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                                  Top Colleges by Stream
                                </p>
                                <ul className="space-y-1">
                                  {topCollegeStreams.map((stream) => {
                                    const isActive =
                                      selectedStreamId === stream.id;
                                    return (
                                      <li key={stream.id}>
                                        <Link
                                          href={
                                            stream.id === "management"
                                              ? "/management-colleges"
                                              : buildCollegeHref({
                                                  state: "Uttar Pradesh",
                                                  stream: stream.streamParam,
                                                  view: stream.streamParam
                                                    ? undefined
                                                    : "all",
                                                })
                                          }
                                          onMouseEnter={() =>
                                            setSelectedStreamId(stream.id)
                                          }
                                          onFocus={() =>
                                            setSelectedStreamId(stream.id)
                                          }
                                          onClick={closeDesktopDropdown}
                                          className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                            isActive
                                              ? "bg-tint text-brand"
                                              : "text-navy hover:bg-slate-50 hover:text-brand"
                                          }`}
                                        >
                                          <span>{stream.label}</span>
                                          <span
                                            aria-hidden="true"
                                            className={
                                              isActive
                                                ? "text-brand"
                                                : "text-slate-400"
                                            }
                                          >
                                            ›
                                          </span>
                                        </Link>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            )}

                            {primaryCategory === "by-city" && (
                              <div>
                                <p className="mb-2.5 px-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                                  Select City (UP &amp; NCR)
                                </p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {collegeCities.map((city) => {
                                    const isActive =
                                      selectedCityName === city.name;
                                    return (
                                      <Link
                                        key={city.name}
                                        href={buildCollegeHref({
                                          state: city.state,
                                          city: city.name,
                                        })}
                                        onMouseEnter={() =>
                                          setSelectedCityName(city.name)
                                        }
                                        onFocus={() =>
                                          setSelectedCityName(city.name)
                                        }
                                        onClick={closeDesktopDropdown}
                                        className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                                          isActive
                                            ? "bg-tint text-brand"
                                            : "text-navy hover:bg-slate-50 hover:text-brand"
                                        }`}
                                      >
                                        <span className="truncate">
                                          {city.name}
                                        </span>
                                        <span
                                          aria-hidden="true"
                                          className="shrink-0 text-slate-400"
                                        >
                                          ›
                                        </span>
                                      </Link>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {primaryCategory === "featured" && (
                              <div>
                                <p className="mb-2.5 px-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                                  Quick Discovery Filters
                                </p>
                                <ul className="space-y-1">
                                  {[
                                    {
                                      label: "All Delhi NCR Colleges",
                                      href: "/colleges?region=delhi-ncr",
                                    },
                                    {
                                      label: "Featured Colleges in UP",
                                      href: "/colleges?state=Uttar%20Pradesh&featured=true",
                                    },
                                    {
                                      label: "Private Colleges in UP",
                                      href: "/colleges?state=Uttar%20Pradesh&type=PRIVATE",
                                    },
                                    {
                                      label: "Universities in UP",
                                      href: "/colleges?state=Uttar%20Pradesh&type=UNIVERSITY",
                                    },
                                    {
                                      label: "Lowest Annual Fees First",
                                      href: "/colleges?state=Uttar%20Pradesh&sort=fee_asc",
                                    },
                                    {
                                      label: "Highest Placement Packages",
                                      href: "/colleges?state=Uttar%20Pradesh&sort=package_desc",
                                    },
                                    {
                                      label: "Colleges with Placement Data",
                                      href: "/colleges?state=Uttar%20Pradesh&placement=available",
                                    },
                                  ].map((item) => (
                                    <li key={item.href}>
                                      <Link
                                        href={item.href}
                                        onClick={closeDesktopDropdown}
                                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-navy transition hover:bg-tint hover:text-brand"
                                      >
                                        <span>{item.label}</span>
                                        <span className="text-slate-400" aria-hidden="true">
                                          ›
                                        </span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          {/* Column 3: Nested Sub-Options for Selected Stream / City */}
                          <div className="col-span-5 flex flex-col justify-between p-5">
                            {primaryCategory === "top-colleges" && (
                              <div>
                                <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                                  <div>
                                    <span className="inline-block rounded-full bg-tint px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                                      Top Colleges • {activeStream.shortLabel}
                                    </span>
                                    <h3 className="mt-1 text-base font-extrabold text-navy">
                                      {activeStream.label}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                      {activeStream.description}
                                    </p>
                                  </div>
                                  <Link
                                    href={
                                      activeStream.id === "management"
                                        ? "/management-colleges"
                                        : buildCollegeHref({
                                            state: "Uttar Pradesh",
                                            stream: activeStream.streamParam,
                                            view: activeStream.streamParam
                                              ? undefined
                                              : "all",
                                          })
                                    }
                                    onClick={closeDesktopDropdown}
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-mmt-green px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-mmt-forest"
                                  >
                                    View All <span aria-hidden="true">→</span>
                                  </Link>
                                </div>

                                {activeStream.id === "management" && (
                                  <div className="mb-3 rounded-xl border border-slate-100 bg-mmt-neutral/60 p-2.5">
                                    <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-mmt-green">
                                      Management Programs (Pan-India)
                                    </p>
                                    <div className="grid grid-cols-2 gap-1.5">
                                      {[
                                        { label: "All Management Colleges", href: "/management-colleges" },
                                        { label: "MBA / PGDM Colleges", href: "/mba-colleges" },
                                        { label: "BBA / BMS / IPM Colleges", href: "/bba-colleges" },
                                        { label: "Executive MBA Colleges", href: "/executive-mba-colleges" },
                                        { label: "Maharashtra MBA & BBA", href: "/management-colleges/maharashtra" },
                                        { label: "Delhi Management Hub", href: "/management-colleges/delhi" },
                                      ].map((item) => (
                                        <Link
                                          key={item.href}
                                          href={item.href}
                                          onClick={closeDesktopDropdown}
                                          className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition hover:bg-tint hover:text-brand"
                                        >
                                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mmt-gold" aria-hidden="true" />
                                          <span className="truncate">{item.label}</span>
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                  {activeStream.streamParam
                                    ? `${activeStream.shortLabel} Colleges by City`
                                    : "Top Cities in UP & NCR"}
                                </p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {popularStreamFilterCities.map((city) => (
                                    <Link
                                      key={city.name}
                                      href={buildCollegeHref({
                                        state: city.state,
                                        city: city.name,
                                        stream: activeStream.streamParam,
                                      })}
                                      onClick={closeDesktopDropdown}
                                      className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-navy transition hover:bg-tint hover:text-brand"
                                    >
                                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mmt-gold" aria-hidden="true" />
                                      <span className="truncate">
                                        {activeStream.streamParam
                                          ? `${activeStream.shortLabel} in ${city.name}`
                                          : `Colleges in ${city.name}`}
                                      </span>
                                    </Link>
                                  ))}
                                </div>

                                {(activeStream.id === "law" ||
                                  activeStream.id === "medical" ||
                                  activeStream.id === "all-up") && (
                                  <div className="mt-4 border-t border-slate-100 pt-3">
                                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                      {activeStream.id === "medical"
                                        ? "Featured Medical Institutions"
                                        : "Featured Institutions in UP"}
                                    </p>
                                    <ul className="space-y-1">
                                      {(activeStream.id === "medical"
                                        ? featuredCollegeLinks.filter(
                                            (c) => c.stream === "Medical"
                                          )
                                        : featuredCollegeLinks.filter(
                                            (c) => c.stream !== "Medical"
                                          )
                                      )
                                        .slice(0, 3)
                                        .map((col) => (
                                          <li key={col.href}>
                                            <Link
                                              href={col.href}
                                              onClick={closeDesktopDropdown}
                                              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold text-navy transition hover:bg-tint hover:text-brand"
                                            >
                                              <span className="truncate">
                                                {col.label}
                                              </span>
                                              <span className="ml-2 shrink-0 text-[11px] font-normal text-slate-500">
                                                {col.city}
                                              </span>
                                            </Link>
                                          </li>
                                        ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            )}

                            {primaryCategory === "by-city" && (
                              <div>
                                <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                                  <div>
                                    <span className="inline-block rounded-full bg-tint px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                                      By City • {activeCity.state}
                                    </span>
                                    <h3 className="mt-1 text-base font-extrabold text-navy">
                                      Top Colleges in {activeCity.name}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                      Choose a stream or ownership filter inside{" "}
                                      {activeCity.name}
                                    </p>
                                  </div>
                                  <Link
                                    href={buildCollegeHref({
                                      state: activeCity.state,
                                      city: activeCity.name,
                                    })}
                                    onClick={closeDesktopDropdown}
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-mmt-green px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-mmt-forest"
                                  >
                                    All {activeCity.name} <span aria-hidden="true">→</span>
                                  </Link>
                                </div>

                                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                  Streams in {activeCity.name}
                                </p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {topCollegeStreams
                                    .filter((s) => Boolean(s.streamParam))
                                    .map((stream) => (
                                      <Link
                                        key={stream.id}
                                        href={buildCollegeHref({
                                          state: activeCity.state,
                                          city: activeCity.name,
                                          stream: stream.streamParam,
                                        })}
                                        onClick={closeDesktopDropdown}
                                        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-navy transition hover:bg-tint hover:text-brand"
                                      >
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mmt-gold" aria-hidden="true" />
                                        <span className="truncate">
                                          {stream.shortLabel} in{" "}
                                          {activeCity.name}
                                        </span>
                                      </Link>
                                    ))}
                                </div>

                                {featuredCollegeLinks.some(
                                  (c) => c.city === activeCity.name
                                ) && (
                                  <div className="mt-4 border-t border-slate-100 pt-3">
                                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                      Featured in {activeCity.name}
                                    </p>
                                    <ul className="space-y-1">
                                      {featuredCollegeLinks
                                        .filter((c) => c.city === activeCity.name)
                                        .slice(0, 3)
                                        .map((col) => (
                                          <li key={col.href}>
                                            <Link
                                              href={col.href}
                                              onClick={closeDesktopDropdown}
                                              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold text-navy transition hover:bg-tint hover:text-brand"
                                            >
                                              <span className="truncate">
                                                {col.label}
                                              </span>
                                              <span className="ml-2 shrink-0 text-[11px] font-normal text-slate-500">
                                                {col.stream}
                                              </span>
                                            </Link>
                                          </li>
                                        ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            )}

                            {primaryCategory === "featured" && (
                              <div>
                                <div className="mb-4 border-b border-slate-100 pb-3">
                                  <span className="inline-block rounded-full bg-tint px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                                    Published Campuses
                                  </span>
                                  <h3 className="mt-1 text-base font-extrabold text-navy">
                                    Featured Colleges in Uttar Pradesh
                                  </h3>
                                </div>
                                <ul className="space-y-1.5">
                                  {featuredCollegeLinks.map((col) => (
                                    <li key={col.href}>
                                      <Link
                                        href={col.href}
                                        onClick={closeDesktopDropdown}
                                        className="block rounded-xl px-3 py-2 transition hover:bg-tint"
                                      >
                                        <span className="block text-xs font-bold text-navy hover:text-brand">
                                          {col.label}
                                        </span>
                                        <span className="block text-[11px] text-slate-500">
                                          {col.stateLabel} • {col.stream}
                                        </span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Footer Quick Chips */}
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span className="font-bold text-navy">Popular:</span>
                                <Link
                                  href="/colleges?state=Uttar%20Pradesh&city=Greater%20Noida&stream=Law"
                                  onClick={closeDesktopDropdown}
                                  className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-navy hover:bg-tint hover:text-brand"
                                >
                                  Law in Greater Noida
                                </Link>
                                <Link
                                  href="/colleges?state=Uttar%20Pradesh&city=Noida"
                                  onClick={closeDesktopDropdown}
                                  className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-navy hover:bg-tint hover:text-brand"
                                >
                                  Noida Colleges
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            }

            return (
              <li key={l}>
                <Link
                  href={navHrefMap[l] ?? "/colleges"}
                  className="flex items-center gap-1 py-2 text-navy transition hover:text-brand"
                >
                  {l}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-2.5 lg:flex">
          {compareIds.length > 0 && (
            <Link
              href="/compare"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-mmt-gold/60 bg-mmt-tint/60 px-3.5 py-1.5 text-xs font-bold text-mmt-green transition hover:border-mmt-green hover:bg-mmt-tint"
            >
              <span>Compare</span>
              <span className="rounded-full bg-mmt-green px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                {compareIds.length}
              </span>
            </Link>
          )}

          {!authLoading && user ? (
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-slate-200 bg-white pl-1.5 pr-3 py-1 text-xs font-semibold text-mmt-black shadow-sm transition hover:border-mmt-green/50 hover:bg-mmt-neutral focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-mmt-green text-[11px] font-extrabold text-mmt-gold-soft">
                  {userInitials}
                </span>
                <span className="max-w-[96px] truncate">{shortName}</span>
                <span
                  aria-hidden="true"
                  className={`text-[10px] text-slate-500 transition-transform ${
                    profileMenuOpen ? "rotate-180" : ""
                  }`}
                >
                  ▾
                </span>
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-xs font-bold text-mmt-black">
                      {displayName}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-mmt-black transition hover:bg-mmt-tint/60 hover:text-mmt-green"
                    >
                      <span>Profile Overview</span>
                    </Link>
                    <Link
                      href="/profile/wishlist"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-mmt-black transition hover:bg-mmt-tint/60 hover:text-mmt-green"
                    >
                      <span>My Wishlist</span>
                      {wishlistIds.length > 0 && (
                        <span className="rounded-full bg-mmt-tint px-2 py-0.5 text-[10px] font-bold text-mmt-green">
                          {wishlistIds.length}
                        </span>
                      )}
                    </Link>
                    <Link
                      href="/compare"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-mmt-black transition hover:bg-mmt-tint/60 hover:text-mmt-green"
                    >
                      <span>Compare Colleges</span>
                      {compareIds.length > 0 && (
                        <span className="rounded-full bg-mmt-tint px-2 py-0.5 text-[10px] font-bold text-mmt-green">
                          {compareIds.length}/4
                        </span>
                      )}
                    </Link>
                    <Link
                      href="/profile/settings"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-mmt-black transition hover:bg-mmt-tint/60 hover:text-mmt-green"
                    >
                      <span>Account Settings</span>
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        void logout("/");
                      }}
                      className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-700 transition hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : !authLoading ? (
            <Link
              href="/login"
              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-mmt-green/35 bg-white px-4 py-2 text-xs font-bold text-mmt-green transition hover:border-mmt-green hover:bg-mmt-tint/50"
            >
              Log In
            </Link>
          ) : null}

          <Link
            href="/free-counselling"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-mmt-gold/70 hover:bg-mmt-forest hover:shadow-md"
          >
            <span>Get Free Counselling</span>
            <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
          </Link>
        </div>

        <button
          ref={mobileTriggerRef}
          type="button"
          className="group relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-mmt-green/25 bg-gradient-to-br from-white via-mmt-neutral to-mmt-tint/85 text-mmt-green shadow-sm transition-all duration-200 hover:border-mmt-gold hover:shadow active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => (mobileOpen ? closeMobileDrawer() : setMobileOpen(true))}
        >
          {(wishlistIds.length > 0 || compareIds.length > 0) && !mobileOpen && (
            <span
              className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-mmt-gold"
              aria-hidden="true"
            />
          )}
          <span className="flex w-5 flex-col items-center justify-center gap-[5px]" aria-hidden="true">
            <span
              className={`h-[2px] w-5 rounded-full bg-mmt-green transition-all duration-200 ${
                mobileOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[2px] w-5 rounded-full bg-gradient-to-r from-mmt-green via-mmt-gold to-mmt-green transition-all duration-200 ${
                mobileOpen ? "scale-x-0 opacity-0" : ""
              }`}
            />
            <span
              className={`h-[2px] w-5 rounded-full bg-mmt-green transition-all duration-200 ${
                mobileOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </nav>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        id="mobile-nav-drawer"
        aria-label="Mobile navigation"
        onCancel={(e) => {
          e.preventDefault();
          closeMobileDrawer();
        }}
        onClick={(e) => {
          if (
            mobileSheetRef.current &&
            !mobileSheetRef.current.contains(e.target as Node)
          ) {
            closeMobileDrawer();
          }
        }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-mmt-black/50 backdrop:backdrop-blur-[3px] lg:hidden"
      >
        <div className="flex h-[100svh] w-full justify-end">
          <div
            ref={mobileSheetRef}
            className={`flex h-full w-[min(22.5rem,88dvw)] flex-col overflow-hidden rounded-l-3xl border-l border-mmt-gold/30 bg-white shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
              mobileEntered ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div
              className="h-1 w-full shrink-0 bg-gradient-to-r from-mmt-green via-mmt-gold to-mmt-forest"
              aria-hidden="true"
            />
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-200/80 bg-gradient-to-r from-white via-white to-mmt-tint/50 px-4 py-3.5">
              <Logo />
              <button
                type="button"
                autoFocus
                aria-label="Close navigation menu"
                onClick={closeMobileDrawer}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-mmt-green/25 bg-white px-3 text-xs font-bold text-mmt-black shadow-sm transition hover:border-mmt-gold hover:bg-mmt-tint/60 hover:text-mmt-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
              >
                <span className="text-base leading-none text-mmt-green" aria-hidden="true">×</span>
                <span>Close</span>
              </button>
            </div>

            {/* Drawer Scrollable Links */}
            <nav aria-label="Mobile primary" className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-1.5">
                {navLinks.map((l) => {
                  if (l === "Colleges") {
                    return (
                      <li key={l} className="border-b border-slate-100 pb-2">
                        <button
                          type="button"
                          aria-expanded={mobileCollegesOpen}
                          aria-controls="mobile-colleges-submenu"
                          onClick={() => setMobileCollegesOpen((v) => !v)}
                          className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-base font-semibold transition ${
                            isCollegesRoute
                              ? "bg-mmt-tint text-mmt-green"
                              : "text-mmt-black hover:bg-mmt-neutral"
                          }`}
                        >
                          <span>Colleges</span>
                          <span
                            aria-hidden="true"
                            className={`text-sm transition-transform duration-200 ${
                              mobileCollegesOpen ? "rotate-180 text-mmt-green" : ""
                            }`}
                          >
                            ▾
                          </span>
                        </button>
                        {mobileCollegesOpen && (
                          <div
                            id="mobile-colleges-submenu"
                            className="mt-2 space-y-2 rounded-2xl bg-mmt-neutral p-2.5"
                          >
                            <Link
                              href="/colleges?region=delhi-ncr"
                              onClick={closeMobileDrawer}
                              className="flex min-h-[44px] items-center justify-between rounded-xl bg-white px-3 py-2 text-xs font-bold text-mmt-green shadow-sm transition hover:text-mmt-forest"
                            >
                              <span>Delhi NCR Colleges</span>
                              <span className="text-mmt-gold" aria-hidden="true">→</span>
                            </Link>
                            <Link
                              href="/colleges"
                              aria-current={pathname === "/colleges" ? "page" : undefined}
                              onClick={closeMobileDrawer}
                              className="flex min-h-[44px] items-center justify-between rounded-xl bg-white px-3 py-2 text-xs font-bold text-mmt-black shadow-sm transition hover:text-mmt-green"
                            >
                              <span>Colleges Discovery Hub</span>
                              <span className="text-mmt-gold" aria-hidden="true">→</span>
                            </Link>

                            {/* Mobile Nested Dropdown: Top Colleges */}
                            <div className="rounded-xl bg-white p-2">
                              <button
                                type="button"
                                aria-expanded={mobileTopCollegesOpen}
                                aria-controls="mobile-top-colleges-list"
                                onClick={() => setMobileTopCollegesOpen((v) => !v)}
                                className="flex min-h-[40px] w-full items-center justify-between px-2 py-1 text-xs font-extrabold uppercase tracking-wider text-mmt-green"
                              >
                                <span>Top Colleges</span>
                                <span
                                  aria-hidden="true"
                                  className={`text-xs transition-transform ${
                                    mobileTopCollegesOpen ? "rotate-180 text-mmt-green" : ""
                                  }`}
                                >
                                  ▾
                                </span>
                              </button>
                              {mobileTopCollegesOpen && (
                                <ul
                                  id="mobile-top-colleges-list"
                                  className="mt-1 space-y-0.5"
                                >
                                  {topCollegeStreams.map((stream) => (
                                    <li key={stream.id}>
                                      <Link
                                        href={
                                          stream.id === "management"
                                            ? "/management-colleges"
                                            : buildCollegeHref({
                                                state: "Uttar Pradesh",
                                                stream: stream.streamParam,
                                              })
                                        }
                                        onClick={closeMobileDrawer}
                                        className="flex min-h-[40px] items-center rounded-lg px-2.5 py-1.5 text-sm font-medium text-mmt-black transition hover:bg-mmt-tint hover:text-mmt-green"
                                      >
                                        {stream.label}
                                      </Link>
                                      {stream.id === "management" && (
                                        <div className="mb-1 ml-3 mt-0.5 flex flex-wrap gap-1.5 border-l-2 border-mmt-gold/50 pl-2.5">
                                          <Link
                                            href="/mba-colleges"
                                            onClick={closeMobileDrawer}
                                            className="rounded-full bg-mmt-neutral px-2.5 py-1 text-xs font-semibold text-mmt-green"
                                          >
                                            MBA / PGDM
                                          </Link>
                                          <Link
                                            href="/bba-colleges"
                                            onClick={closeMobileDrawer}
                                            className="rounded-full bg-mmt-neutral px-2.5 py-1 text-xs font-semibold text-mmt-green"
                                          >
                                            BBA / IPM
                                          </Link>
                                          <Link
                                            href="/executive-mba-colleges"
                                            onClick={closeMobileDrawer}
                                            className="rounded-full bg-mmt-neutral px-2.5 py-1 text-xs font-semibold text-mmt-green"
                                          >
                                            Executive MBA
                                          </Link>
                                        </div>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            {/* Mobile Nested Dropdown: By City */}
                            <div className="rounded-xl bg-white p-2">
                              <button
                                type="button"
                                aria-expanded={mobileByCityOpen}
                                aria-controls="mobile-by-city-list"
                                onClick={() => setMobileByCityOpen((v) => !v)}
                                className="flex min-h-[40px] w-full items-center justify-between px-2 py-1 text-xs font-extrabold uppercase tracking-wider text-mmt-green"
                              >
                                <span>By City</span>
                                <span
                                  aria-hidden="true"
                                  className={`text-xs transition-transform ${
                                    mobileByCityOpen ? "rotate-180 text-mmt-green" : ""
                                  }`}
                                >
                                  ▾
                                </span>
                              </button>
                              {mobileByCityOpen && (
                                <ul
                                  id="mobile-by-city-list"
                                  className="mt-1.5 space-y-1.5"
                                >
                                  {collegeCities.map((city) => {
                                    const expanded = mobileExpandedCity === city.name;
                                    return (
                                      <li
                                        key={city.name}
                                        className="rounded-lg border border-slate-100"
                                      >
                                        <button
                                          type="button"
                                          aria-expanded={expanded}
                                          onClick={() =>
                                            setMobileExpandedCity(
                                              expanded ? null : city.name
                                            )
                                          }
                                          className="flex min-h-[40px] w-full items-center justify-between px-2.5 py-2 text-left text-xs font-semibold text-mmt-black"
                                        >
                                          <span>
                                            {city.name}{" "}
                                            <span className="font-normal text-slate-400">
                                              ({city.state})
                                            </span>
                                          </span>
                                          <span
                                            aria-hidden="true"
                                            className={`text-xs transition-transform ${
                                              expanded ? "rotate-180 text-mmt-green" : ""
                                            }`}
                                          >
                                            ▾
                                          </span>
                                        </button>
                                        {expanded && (
                                          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-mmt-neutral px-2.5 py-2">
                                            <Link
                                              href={buildCollegeHref({
                                                state: city.state,
                                                city: city.name,
                                              })}
                                              onClick={closeMobileDrawer}
                                              className="inline-flex min-h-[34px] items-center rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-mmt-green shadow-sm"
                                            >
                                              All Colleges
                                            </Link>
                                            {[
                                              "Law",
                                              "Engineering",
                                              "Medical",
                                              "Management",
                                            ].map((s) => (
                                              <Link
                                                key={s}
                                                href={buildCollegeHref({
                                                  state: city.state,
                                                  city: city.name,
                                                  stream: s,
                                                })}
                                                onClick={closeMobileDrawer}
                                                className="inline-flex min-h-[34px] items-center rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-mmt-black shadow-sm"
                                              >
                                                {s}
                                              </Link>
                                            ))}
                                          </div>
                                        )}
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  }

                  const href = navHrefMap[l] ?? "/colleges";
                  const isActive = pathname === href;
                  return (
                    <li key={l}>
                      <Link
                        href={href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={closeMobileDrawer}
                        className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-base font-medium transition ${
                          isActive
                            ? "border-l-4 border-mmt-gold bg-mmt-tint font-bold text-mmt-green"
                            : "text-mmt-black hover:bg-mmt-neutral hover:text-mmt-green"
                        }`}
                      >
                        <span>{l}</span>
                        {isActive && (
                          <span className="h-2 w-2 rounded-full bg-mmt-gold" aria-hidden="true" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Drawer Sticky Footer CTA & Account Links */}
            <div className="space-y-2.5 border-t border-slate-200/80 bg-mmt-neutral/60 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]">
              {!authLoading && user ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/profile"
                      onClick={closeMobileDrawer}
                      className="flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                    >
                      Profile ({shortName})
                    </Link>
                    <Link
                      href="/profile/wishlist"
                      onClick={closeMobileDrawer}
                      className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                    >
                      <span>Wishlist</span>
                      {wishlistIds.length > 0 && (
                        <span className="rounded-full bg-mmt-tint px-1.5 py-0.5 text-[10px] text-mmt-green">
                          {wishlistIds.length}
                        </span>
                      )}
                    </Link>
                    <Link
                      href="/compare"
                      onClick={closeMobileDrawer}
                      className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                    >
                      <span>Compare</span>
                      {compareIds.length > 0 && (
                        <span className="rounded-full bg-mmt-tint px-1.5 py-0.5 text-[10px] text-mmt-green">
                          {compareIds.length}/4
                        </span>
                      )}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        closeMobileDrawer();
                        void logout("/");
                      }}
                      className="flex min-h-[40px] items-center justify-center rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={closeMobileDrawer}
                    className="flex min-h-[40px] items-center justify-center rounded-xl border border-mmt-green/40 bg-white px-3 text-xs font-bold text-mmt-green"
                  >
                    Log In
                  </Link>
                  <Link
                    href={compareIds.length > 0 ? "/compare" : "/signup"}
                    onClick={closeMobileDrawer}
                    className="flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-mmt-black"
                  >
                    {compareIds.length > 0 ? `Compare (${compareIds.length}/4)` : "Sign Up"}
                  </Link>
                </div>
              )}

              <Link
                href="/free-counselling"
                onClick={closeMobileDrawer}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-mmt-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green"
              >
                <span>Get Free Counselling</span>
                <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
