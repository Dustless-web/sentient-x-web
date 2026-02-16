import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
});

const nextConfig: NextConfig = {
  // NEXT 16 FIX: Setting an empty turbopack object silences the build error
  turbopack: {},
  /* other config options here */
};

export default withPWA(nextConfig);