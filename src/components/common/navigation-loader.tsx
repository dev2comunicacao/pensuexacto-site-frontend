"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { NAVIGATION_START_EVENT } from "@/lib/navigation-loader";
import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef } from "react";

export default function NavigationLoader() {
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const previousPathnameRef = useRef(pathname);
  const loaderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const showLoader = () => {
      if (overlayRef.current) overlayRef.current.hidden = false;
      if (loaderTimerRef.current) clearTimeout(loaderTimerRef.current);
      loaderTimerRef.current = setTimeout(() => {
        if (overlayRef.current) overlayRef.current.hidden = true;
        loaderTimerRef.current = null;
      }, 5_000);
    };

    window.addEventListener(NAVIGATION_START_EVENT, showLoader);
    return () => {
      window.removeEventListener(NAVIGATION_START_EVENT, showLoader);
      if (loaderTimerRef.current) clearTimeout(loaderTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (previousPathnameRef.current === pathname) return;
    previousPathnameRef.current = pathname;
    if (overlayRef.current) overlayRef.current.hidden = false;
    if (loaderTimerRef.current) clearTimeout(loaderTimerRef.current);
    loaderTimerRef.current = setTimeout(() => {
      if (overlayRef.current) overlayRef.current.hidden = true;
      loaderTimerRef.current = null;
    }, 350);
  }, [pathname]);

  return (
    <div ref={overlayRef} hidden>
      <FullPageLoader />
    </div>
  );
}
