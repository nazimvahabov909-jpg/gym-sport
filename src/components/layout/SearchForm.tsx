"use client";

import { useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useRouter } from "@/i18n/navigation";

export function SearchForm({
  placeholder,
  label,
  autoFocus = false,
  onDone,
}: {
  placeholder: string;
  label: string;
  autoFocus?: boolean;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement>(null);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        if (q.length < 2) {
          input.current?.focus();
          return;
        }
        onDone?.();
        router.push(`/search?q=${encodeURIComponent(q)}`);
      }}
      className="relative flex w-full items-center"
    >
      <label htmlFor="site-search" className="sr-only">
        {label}
      </label>
            <input
        id="site-search"
        ref={input}
        type="search"
        name="q"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        enterKeyHint="search"
        className="h-10 w-full rounded-none border border-ink-300 bg-white pl-3 pr-[4.5rem] text-sm outline-none transition placeholder:text-ink-400 focus:border-brand-600 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            setValue("");
            input.current?.focus();
          }}
          className="absolute right-11 grid size-6 place-items-center rounded-full text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
          aria-label={label}
        >
          <X className="size-4" aria-hidden />
        </button>
      ) : null}
      {/* Core's search box ends in a framed magnifier button. */}
      <button
        type="submit"
        aria-label={label}
        className="absolute inset-y-0 right-0 grid w-10 place-items-center border-l border-ink-300 text-ink-900 transition hover:bg-brand-600 hover:text-white"
      >
        <Search className="size-[18px]" strokeWidth={2.25} aria-hidden />
      </button>
    </form>
  );
}
