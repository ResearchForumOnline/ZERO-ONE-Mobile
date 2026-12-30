import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "org.talktoai.zeroone",
  appName: "ZERO ONE",
  webDir: "dist",
  server: {
    androidScheme: "https",
    iosScheme: "https",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: "#05070b",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#05070b",
    },
  },
  android: {
    allowMixedContent: false,
    adjustMarginsForEdgeToEdge: "auto",
    backgroundColor: "#05070b",
  },
  ios: {
    contentInset: "automatic",
    backgroundColor: "#05070b",
    preferredContentMode: "mobile",
  },
};

export default config;
