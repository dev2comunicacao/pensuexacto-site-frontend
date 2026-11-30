declare module "next-pwa" {
  import type { NextConfig } from "next";

  type RuntimeCachingRule = {
    urlPattern: RegExp | ((options: { url: URL; request: Request }) => boolean);
    handler: "CacheFirst" | "NetworkFirst" | "NetworkOnly" | "StaleWhileRevalidate";
    options?: Record<string, unknown>;
  };

  type PWAOptions = {
    dest?: string;
    disable?: boolean;
    register?: boolean;
    skipWaiting?: boolean;
    cacheStartUrl?: boolean;
    runtimeCaching?: RuntimeCachingRule[];
  };

  export default function withPWA(options?: PWAOptions): (config: NextConfig) => NextConfig;
}
