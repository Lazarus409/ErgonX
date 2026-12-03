"use client";

import { useState } from "react";
import Image from "next/image";

import { cx } from "@/lib/cx";

/*
 * "See ErgonX as…": real screenshots of the app, one per role, taken from the
 * APEX-DEMO organisation (sample data) at 1440×900, 2× scale. Each shows the
 * screen that person works from, with the sidebar their role actually gets.
 * To refresh them, sign in as each persona in docs/demo/demo_credentials.md
 * and capture the page listed in `path`.
 */

type Role = { id: string; tab: string; person: string; path: string; screen: string };

const ROLES: Role[] = [
  { id: "employee", tab: "Employee", person: "Nana Nyarko", path: "/me", screen: "Employee Home" },
  { id: "head", tab: "Department head", person: "Efua Agyeman", path: "/", screen: "Home, with her team today" },
  { id: "hr", tab: "HR", person: "Ama Owusu", path: "/hr/dashboard", screen: "HR Dashboard" },
  { id: "finance", tab: "Finance", person: "Yaw Osei", path: "/accounting/dashboard", screen: "Accounting Dashboard" },
  { id: "director", tab: "Director", person: "Evelyn Darko", path: "/dashboard", screen: "Executive Dashboard" },
];

export default function RolePreview() {
  const [active, setActive] = useState(2);
  const role = ROLES[active];

  const onKey = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (active + (event.key === "ArrowRight" ? 1 : ROLES.length - 1)) % ROLES.length;
    setActive(next);
    document.getElementById(`role-tab-${ROLES[next].id}`)?.focus();
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-col items-center gap-3">
        <p className="text-caption font-medium text-ink-muted">See ErgonX as</p>
        <div role="tablist" aria-label="See ErgonX as" onKeyDown={onKey} className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface/80 p-1 shadow-elevation-1 backdrop-blur [scrollbar-width:none]">
          {ROLES.map((r, i) => (
            <button
              key={r.id}
              id={`role-tab-${r.id}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls="role-preview"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={cx(
                "shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-support font-semibold transition-colors duration-200",
                i === active ? "bg-cta-strong text-white shadow-elevation-1" : "text-ink-muted hover:text-ink-strong",
              )}
            >
              {r.tab}
            </button>
          ))}
        </div>
      </div>

      <figure id="role-preview" role="tabpanel" aria-labelledby={`role-tab-${role.id}`} className="relative mt-6">
        <div className="absolute inset-x-10 -top-4 h-10 rounded-t-[22px] border border-line/70 bg-surface/50" aria-hidden="true" />
        <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface shadow-[0_40px_80px_-30px_rgb(15_23_42/0.35)]">
          {/* Browser bar: shows which page of ErgonX this is. */}
          <div aria-hidden="true" className="flex items-center gap-3 border-b border-line-soft bg-surface-muted/70 px-4 py-2.5">
            <span className="flex gap-1.5">{[0, 1, 2].map((d) => <span key={d} className="h-2.5 w-2.5 rounded-full bg-line-strong" />)}</span>
            <span className="mx-auto max-w-xs flex-1 truncate rounded-md bg-surface px-3 py-1 text-center text-caption text-ink-subtle">ergonx{role.path === "/" ? "" : role.path}</span>
            <span className="w-[2.625rem]" />
          </div>
          <div className="relative aspect-[16/10] bg-canvas">
            {ROLES.map((r, i) => (
              <Image
                key={r.id}
                src={`/landing/roles/${r.id}.jpg`}
                alt={i === active ? `${r.person}'s ${r.screen} in ErgonX, with sample data` : ""}
                aria-hidden={i !== active}
                fill
                sizes="(min-width: 1024px) 64rem, 100vw"
                priority={i === 2}
                className={cx("object-cover object-top transition-opacity duration-500 ease-standard", i === active ? "opacity-100" : "opacity-0")}
              />
            ))}
          </div>
        </div>
        <figcaption className="mt-3 text-center text-caption text-ink-subtle">
          {role.person} · {role.screen} · sample data
        </figcaption>
      </figure>
    </div>
  );
}
