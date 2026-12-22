'use client';

import { useEffect, useState } from 'react';

export interface SectionNavItem {
  id: string;
  label: string;
}

export function CollegeSectionNav({ sections }: { sections: SectionNavItem[] }) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');

  useEffect(() => {
    if (sections.length === 0) return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  if (sections.length === 0) return null;

  return (
    <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <nav
        aria-label="College sections"
        className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8"
      >
        {sections.map((s) => {
          const isActive = activeId === s.id;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={isActive ? 'true' : undefined}
              onClick={() => setActiveId(s.id)}
              className={`relative shrink-0 whitespace-nowrap border-b-[3px] px-3.5 py-3.5 text-xs font-bold transition sm:text-sm ${
                isActive
                  ? 'border-mmt-green text-mmt-green'
                  : 'border-transparent text-slate-600 hover:text-mmt-black'
              }`}
            >
              {s.label}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
