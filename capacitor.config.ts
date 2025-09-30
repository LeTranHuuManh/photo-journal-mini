import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.photojournal.mini",
  appName: "Photo Journal Mini",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
  plugins: {
    Camera: {
      permissions: ["camera", "photos"],
    },
    Filesystem: {
      permissions: ["write-external-storage", "read-external-storage"],
    },
  },
};

export default config;
