"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { cx } from "@/lib/cx";

/** A plain search field in the top bar. Enter opens the search results page. */
export default function InlineSearch({ className }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  return (
    <form
      role="search"
      className={cx("flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-primary/60", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = query.trim();
        if (!trimmed) return;
        router.push(`/search?q=${encodeURIComponent(trimmed)}`);
        setQuery("");
      }}
    >
      <Search className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
      <input
        type="search"
        data-ui="input"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search"
        aria-label="Search"
        autoComplete="off"
        className="!h-full !min-h-0 min-w-0 flex-1 !border-0 !bg-transparent !p-0 text-sm text-ink-strong !shadow-none !outline-none placeholder:text-ink-subtle [&::-webkit-search-cancel-button]:hidden"
      />
    </form>
  );
}
