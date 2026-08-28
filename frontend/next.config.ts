import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets phones/other devices on the LAN load the dev server (e.g. testing
  // the camera/PWA on an actual phone). Add your machine's LAN IP here if
  // it differs or changes — shown in the dev server's "Network:" URL.
  allowedDevOrigins: ["192.168.100.67"],
};

export default nextConfig;
