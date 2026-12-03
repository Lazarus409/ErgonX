import Image from "next/image";

import { cx } from "@/lib/cx";

/**
 * Real ErgonX screens from the demo organisation, fanned over the hero's
 * curved edge: HR Dashboard in front, Employee Home and Accounting behind.
 */
export function HeroScreens() {
  const frame = "overflow-hidden rounded-xl bg-white shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55)] ring-1 ring-black/5 sm:rounded-2xl";
  return (
    <figure className="relative mx-auto mt-14 w-full max-w-6xl px-4 sm:px-8">
      <figcaption className="sr-only">Real ErgonX screens with sample data: the HR Dashboard, an employee&apos;s home page and the Accounting Dashboard.</figcaption>
      <div aria-hidden="true" className={cx(frame, "absolute left-0 top-[14%] hidden w-[34%] opacity-90 md:block")}>
        <Image src="/landing/roles/employee.jpg" alt="" width={1440} height={900} sizes="34vw" className="h-auto w-full" />
      </div>
      <div aria-hidden="true" className={cx(frame, "absolute right-0 top-[14%] hidden w-[34%] opacity-90 md:block")}>
        <Image src="/landing/roles/finance.jpg" alt="" width={1440} height={900} sizes="34vw" className="h-auto w-full" />
      </div>
      <div className={cx(frame, "relative z-10 mx-auto md:w-[66%]")}>
        <Image src="/landing/roles/hr.jpg" alt="" width={1440} height={900} sizes="(min-width: 768px) 66vw, 100vw" priority className="h-auto w-full" />
      </div>
    </figure>
  );
}
