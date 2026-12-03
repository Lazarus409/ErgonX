import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Logo from "@/components/brand/Logo";
import { cx } from "@/lib/cx";
import { DemoRequestButton, DemoRequestProvider } from "./DemoRequest";
import NavBar from "./NavBar";
import { NAV } from "./nav";
import { Eyebrow } from "./shared";

/*
 * The frame every public page shares: the landing navigation, a closing call
 * to action and the footer, with the demo form available anywhere inside.
 */

export function PublicPage({ children }: { children: ReactNode }) {
  return (
    <DemoRequestProvider>
      <div className="min-h-screen bg-canvas">
        <NavBar />
        <main>{children}</main>
        <FinalCta />
        <Footer />
      </div>
    </DemoRequestProvider>
  );
}

/** Navy opening band for the detail pages, in the hero's colours. */
export function PageHero({ eyebrow, title, lead, children }: { eyebrow: string; title: ReactNode; lead: string; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(165deg,#060d1a_0%,#0b192c_45%,#0d2456_100%)] px-5 pb-20 pt-16 text-white sm:pt-20">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-14rem] h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(34_211_238/0.2),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(70%_60%_at_50%_30%,black,transparent)]" />
        <div className="absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-accent-aqua/20 blur-[100px]" />
        <div className="absolute -right-16 top-24 h-96 w-96 rounded-full bg-[#7c5cff]/25 blur-[110px]" />
      </div>
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl motion-safe:animate-[hero-rise_800ms_cubic-bezier(0.2,0.8,0.2,1)_both]">
          <Eyebrow onDark>{eyebrow}</Eyebrow>
          <h1 className="mt-5 text-[2.6rem] font-bold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-7xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">{lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <DemoRequestButton className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[linear-gradient(95deg,#22d3ee,#2563eb)] px-7 text-[0.9375rem] font-bold text-white shadow-[0_14px_34px_-14px_rgb(34_211_238/0.7)] transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110">
              Get my free demo<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </DemoRequestButton>
            <Link href="/get-started" className="inline-flex h-12 items-center justify-center rounded-full px-7 text-[0.9375rem] font-semibold text-white ring-1 ring-inset ring-white/30 transition-colors hover:bg-white/10">
              Request an invitation
            </Link>
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

/** "Read more" link that sits under a landing section and opens its detail page. */
export function MoreLink({ href, children, onDark, className }: { href: string; children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      className={cx(
        "group inline-flex items-center gap-2 text-sm font-bold underline-offset-4 hover:underline",
        onDark ? "text-accent-aqua" : "text-primary-ink",
        className,
      )}
    >
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta">
      <div className="relative isolate overflow-hidden bg-[linear-gradient(140deg,#0a6cf0,#2563eb_45%,#06b6d4)] px-6 py-9 text-center text-white sm:px-12 lg:py-10 lg:text-left">
        <div className="mx-auto max-w-6xl lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.12)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(60%_70%_at_50%_50%,black,transparent)]" />
          <h2 id="final-cta" className="text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl">See ErgonX with your own questions.</h2>
          <div className="mt-6 flex shrink-0 flex-col items-center justify-center gap-3 sm:flex-row lg:mt-0">
            <DemoRequestButton className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-[0.9375rem] font-bold text-brand-navy shadow-[0_14px_40px_-14px_rgb(0_0_0/0.5)] hover:bg-white/90">
              Get my free demo<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </DemoRequestButton>
            <Link href="/get-started" className="inline-flex h-11 items-center justify-center rounded-full bg-white/10 px-6 text-[0.9375rem] font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] ring-1 ring-inset ring-white/40 backdrop-blur-md hover:bg-white/20">
              Request an invitation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="relative isolate overflow-hidden bg-brand-navy px-6 pt-10 text-white sm:px-12">
        <div className="mx-auto grid max-w-6xl gap-12 sm:grid-cols-[1fr_auto_auto] lg:gap-24">
          <div>
            <Logo variant="reversed" height={34} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">Work, accounted for. People and money in one system, made for all institutions.</p>
          </div>
          <nav aria-label="Product" className="text-sm">
            <p className="font-semibold">Product</p>
            <ul className="mt-4 space-y-2.5 text-white/60">
              {NAV.map((item) => <li key={item.href}><Link href={item.href} className="hover:text-white">{item.label}</Link></li>)}
            </ul>
          </nav>
          <nav aria-label="Account" className="text-sm">
            <p className="font-semibold">Account</p>
            <ul className="mt-4 space-y-2.5 text-white/60">
              <li><Link href="/login" className="hover:text-white">Sign in</Link></li>
              <li><DemoRequestButton className="hover:text-white">Request a demo</DemoRequestButton></li>
              <li><Link href="/get-started" className="hover:text-white">Request an invitation</Link></li>
              <li><Link href="/forgot-password" className="hover:text-white">Reset password</Link></li>
            </ul>
          </nav>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/10 py-5 text-caption text-white/45">© {new Date().getFullYear()} ErgonX</p>
        {/* Oversized wordmark behind the bottom edge: the brand signs the page without adding height. */}
        <p aria-hidden="true" className="pointer-events-none absolute -bottom-[0.3em] right-6 -z-10 select-none bg-[linear-gradient(180deg,rgb(255_255_255/0.08),rgb(255_255_255/0))] bg-clip-text font-display text-[18vw] font-bold leading-[0.8] tracking-[-0.06em] text-transparent sm:right-12 lg:text-[11rem]">
          ErgonX
        </p>
      </div>
    </footer>
  );
}
