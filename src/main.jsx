import React from "react";
import ReactDOM from "react-dom/client";
import { Capacitor } from "@capacitor/core";
import App from "./App.jsx";
import "./index.css";

// Capacitor platform initialization
const initializeCapacitor = async () => {
  if (Capacitor.isNativePlatform()) {
    try {
      console.log("📱 Initializing Capacitor platform...");

      // Platform-specific initialization
      const platform = Capacitor.getPlatform();
      console.log(`🎯 Platform: ${platform}`);

      // Add any required native plugin initializations here
      // For example: StatusBar, SplashScreen, etc.
    } catch (error) {
      console.error("❌ Capacitor initialization error:", error);
    }
  }
};

// Service Worker registration for PWA features
const registerServiceWorker = async () => {
  if ("serviceWorker" in navigator && !Capacitor.isNativePlatform()) {
    try {
      // Note: You would need to create a service worker file for this to work
      // const registration = await navigator.serviceWorker.register('/sw.js');
      // console.log('✅ Service Worker registered:', registration);
    } catch (error) {
      console.log("ℹ️  Service Worker not available:", error.message);
    }
  }
};

// Initialize app performance monitoring
const initializePerformance = () => {
  // Basic performance monitoring
  if (typeof window !== "undefined" && window.performance) {
    window.addEventListener("load", () => {
      const loadTime = performance.now();
      console.log(`⚡ App loaded in ${loadTime.toFixed(2)}ms`);
    });
  }
};

// Main initialization function
const initializeApp = async () => {
  try {
    // Initialize Capacitor
    await initializeCapacitor();

    // Register service worker for PWA
    await registerServiceWorker();

    // Setup performance monitoring
    initializePerformance();

    // Create React root and render app
    const root = ReactDOM.createRoot(document.getElementById("root"));

    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );

    console.log("✅ Photo Journal Mini started successfully");
  } catch (error) {
    console.error("❌ App initialization failed:", error);

    // Fallback error UI
    const root = ReactDOM.createRoot(document.getElementById("root"));
    root.render(
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
          textAlign: "center",
          padding: "20px",
        }}
      >
        <div
          style={{
            background: "rgba(255, 255, 255, 0.15)",
            backdropFilter: "blur(20px)",
            borderRadius: "20px",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            padding: "40px",
            maxWidth: "400px",
          }}
        >
          <div style={{ fontSize: "48px", marginBottom: "20px" }}>⚠️</div>
          <h1 style={{ fontSize: "24px", marginBottom: "16px", margin: 0 }}>
            Lỗi khởi tạo ứng dụng
          </h1>
          <p style={{ marginBottom: "20px", opacity: 0.9, margin: "16px 0" }}>
            Không thể khởi tạo Photo Journal. Vui lòng thử lại.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              background: "rgba(255, 255, 255, 0.2)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              color: "white",
              padding: "12px 24px",
              borderRadius: "12px",
              cursor: "pointer",
              fontSize: "16px",
              fontFamily: "inherit",
            }}
          >
            🔄 Tải lại
          </button>

          {/* Show error details in development */}
          {process.env.NODE_ENV === "development" && (
            <details style={{ marginTop: "20px", textAlign: "left" }}>
              <summary style={{ cursor: "pointer", marginBottom: "10px" }}>
                Chi tiết lỗi
              </summary>
              <pre
                style={{
                  background: "rgba(0, 0, 0, 0.3)",
                  padding: "10px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  overflow: "auto",
                  maxHeight: "150px",
                  margin: 0,
                }}
              >
                {error.toString()}
              </pre>
            </details>
          )}
        </div>
      </div>
    );
  }
};

// Device ready event for Capacitor
if (Capacitor.isNativePlatform()) {
  document.addEventListener("deviceready", initializeApp, false);
} else {
  // Web platform - start immediately
  initializeApp();
}

// Handle app state changes on mobile
if (Capacitor.isNativePlatform()) {
  document.addEventListener(
    "pause",
    () => {
      console.log("📱 App paused");
    },
    false
  );

  document.addEventListener(
    "resume",
    () => {
      console.log("📱 App resumed");
    },
    false
  );
}

// Handle visibility changes for web
if (!Capacitor.isNativePlatform()) {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      console.log("🌐 App hidden");
    } else {
      console.log("🌐 App visible");
    }
  });
}

// Global error handler
window.addEventListener("error", (event) => {
  console.error("🚨 Global error:", event.error);
});

window.addEventListener("unhandledrejection", (event) => {
  console.error("🚨 Unhandled promise rejection:", event.reason);
});
