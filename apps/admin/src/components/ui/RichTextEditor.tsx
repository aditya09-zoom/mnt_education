'use client';

import React, { useRef } from 'react';
import { Bold, Italic, List, Heading2, Link as LinkIcon } from 'lucide-react';

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write detailed content...',
  rows = 6,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertWrap = (prefix: string, suffix = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const next =
      value.slice(0, start) + prefix + (selected || 'text') + suffix + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + (selected || 'text').length);
    }, 0);
  };

  return (
    <div className="rounded-lg border border-brand-border bg-white overflow-hidden focus-within:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/15">
      <div className="flex items-center gap-1 border-b border-brand-border bg-brand-bg/60 px-2.5 py-1.5">
        <button
          type="button"
          onClick={() => insertWrap('**', '**')}
          title="Bold"
          className="rounded p-1.5 text-brand-secondary hover:bg-white hover:text-brand-navy"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => insertWrap('*', '*')}
          title="Italic"
          className="rounded p-1.5 text-brand-secondary hover:bg-white hover:text-brand-navy"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => insertWrap('\n## ', '')}
          title="Heading"
          className="rounded p-1.5 text-brand-secondary hover:bg-white hover:text-brand-navy"
        >
          <Heading2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => insertWrap('\n- ', '')}
          title="List item"
          className="rounded p-1.5 text-brand-secondary hover:bg-white hover:text-brand-navy"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => insertWrap('[', '](https://)')}
          title="Link"
          className="rounded p-1.5 text-brand-secondary hover:bg-white hover:text-brand-navy"
        >
          <LinkIcon className="h-3.5 w-3.5" />
        </button>
      </div>
      <textarea
        ref={textareaRef}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full resize-y p-3 text-sm text-brand-navy placeholder:text-brand-secondary focus:outline-none"
      />
    </div>
  );
}
