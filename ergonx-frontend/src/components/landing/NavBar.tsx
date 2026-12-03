"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { AdaptiveLogo } from "@/components/brand/Logo";
import { cx } from "@/lib/cx";
import { DemoRequestButton } from "./DemoRequest";
import { NAV } from "./nav";

/*
 * Landing navigation in BambooHR's shape: a white bar pinned to the top with
 * the logo and section links on the left, and an outline Sign in button next
 * to a filled Request demo button on the right. Below lg the links fold into
 * a menu.
 */

const outline = "h-10 items-center whitespace-nowrap justify-center rounded-full border-2 border-primary px-6 text-sm font-bold text-primary-ink transition-colors hover:bg-primary-soft";
const solid = "inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-primary px-4 sm:px-6 text-sm font-bold text-white transition-colors hover:bg-primary/90";

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = (href: string) => href === pathname;

  return (
    <header className="sticky top-0 z-50 border-b border-white/40 bg-surface/85 shadow-[0_1px_0_rgb(15_23_42/0.04),0_10px_30px_-20px_rgb(15_23_42/0.25)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/10">
      <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center gap-4 px-5 sm:px-8 lg:gap-8">
        <Link href="/" aria-label="ErgonX home" className="shrink-0">
          <AdaptiveLogo height={32} priority />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current(item.href) ? "page" : undefined}
                  className={cx(
                    "relative rounded-lg px-3 py-2 text-[0.9375rem] font-semibold transition-colors hover:text-ink-strong",
                    current(item.href) ? "text-ink-strong after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[linear-gradient(90deg,#22d3ee,#2563eb)]" : "text-ink-muted",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link href="/login" className={cx(outline, "hidden sm:inline-flex")}>Sign in</Link>
          <DemoRequestButton className={solid}>Request demo</DemoRequestButton>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="landing-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="-mr-2 rounded-lg p-2 text-ink-strong hover:bg-surface-hover lg:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="landing-menu" aria-label="Main" className="border-t border-line/60 bg-surface/80 px-5 pb-5 pt-2 backdrop-blur-xl lg:hidden">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} aria-current={current(item.href) ? "page" : undefined} className={cx("block border-b border-line-soft py-3.5 text-base font-semibold", current(item.href) ? "text-primary-ink" : "text-ink-strong")}>{item.label}</Link>
              </li>
            ))}
          </ul>
          <Link href="/login" className={cx(outline, "mt-4 flex w-full sm:hidden")}>Sign in</Link>
        </nav>
      )}
    </header>
  );
}
