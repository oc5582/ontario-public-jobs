"use client";

import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { installAnalyticsQueue } from "@/lib/analytics-queue";
import { trackMeta } from "@/lib/meta-pixel";
import type { PaywallPlace } from "@/lib/paywall";
import { paywallPage } from "@/lib/paywall-page";

export function trackEvent(name: string, properties?: Record<string, string>): void {
  installAnalyticsQueue(window);
  track(name, properties);
}

/** Mounted only when the membership card is on the page, once per page view. */
export function PaywallView() {
  const pathname = usePathname() || "/";
  const sent = useRef<string | null>(null);
  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    // /start is an ad quiz. It has its own plans screen and must not count as a paywall view.
    if (path === "/start") return;
    if (sent.current === pathname) return;
    sent.current = pathname;
    trackEvent("paywall_view", { page: paywallPage(pathname) });
  }, [pathname]);
  return null;
}

/**
 * Membership-card link. The click event records the card (`page`) and the href (`destination`),
 * so a pricing click and a quiz click stay distinct. Same queue as the other custom events.
 * It does not block navigation.
 */
export function MembershipCtaLink({
  href,
  page,
  className,
  children,
}: {
  href: "/pricing/" | "/start/";
  page: PaywallPlace;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a className={className} href={href} onClick={() => trackEvent("membership_cta_click", { page, destination: href })}>
      {children}
    </a>
  );
}

export function PricingView() {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackEvent("pricing_view");
    trackMeta("track", "ViewContent", { content_name: "pricing" });
  }, []);
  return null;
}
