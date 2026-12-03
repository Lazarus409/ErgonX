"use client";

import { usePathname } from "next/navigation";

import BackNavigation from "@/components/ui/BackNavigation";
import { navigation, selfServiceNavigation } from "@/components/navigation/navigation";

/** Landing pages of the app, where there is nowhere to go back to. */
const HOME_ROUTES = new Set(["/", "/dashboard", "/me"]);

const KNOWN_ROUTES = [...navigation, ...selfServiceNavigation]
  .flatMap((item) => [item.href, ...(item.children?.map((child) => child.href) ?? [])]);

/** The nearest known page above this one, used when there is no history to go back through. */
function parentOf(pathname: string): string {
  const parent = KNOWN_ROUTES
    .filter((href) => href !== pathname && pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
  return parent ?? "/dashboard";
}

/**
 * The back button every app page shows above its content. Pages that render
 * their own, more specific back button (such as "Back to employees") hide
 * this one through CSS, so a page never shows two.
 */
export default function ShellBack() {
  const pathname = usePathname() ?? "/";
  if (HOME_ROUTES.has(pathname)) return null;
  return (
    <div data-shell-back className="mb-3 -ml-1.5">
      <BackNavigation fallback={parentOf(pathname)} />
    </div>
  );
}
