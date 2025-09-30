import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import Gallery from "./pages/Gallery";
import AddPhoto from "./pages/AddPhoto";

/**
 * Component để handle notification messages
 */
const MessageHandler = () => {
  const location = useLocation();

  useEffect(() => {
    const message = location.state?.message;
    if (message) {
      // Show success message
      const notification = document.createElement("div");
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(74, 222, 128, 0.9);
        color: white;
        padding: 16px 20px;
        border-radius: 12px;
        font-size: 14px;
        z-index: 10000;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        animation: slideInRight 0.3s ease-out;
      `;

      notification.textContent = `✅ ${message}`;
      document.body.appendChild(notification);

      // Auto remove after 4 seconds
      setTimeout(() => {
        if (document.body.contains(notification)) {
          notification.style.animation = "slideOutRight 0.3s ease-in";
          setTimeout(() => {
            if (document.body.contains(notification)) {
              document.body.removeChild(notification);
            }
          }, 300);
        }
      }, 4000);

      // Add animation styles
      if (!document.querySelector("#notification-styles")) {
        const styles = document.createElement("style");
        styles.id = "notification-styles";
        styles.textContent = `
          @keyframes slideInRight {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
          
          @keyframes slideOutRight {
            from {
              transform: translateX(0);
              opacity: 1;
            }
            to {
              transform: translateX(100%);
              opacity: 0;
            }
          }
        `;
        document.head.appendChild(styles);
      }
    }
  }, [location.state]);

  return null;
};

/**
 * Main App component
 */
const App = () => {
  useEffect(() => {
    // Initialize app
    const initializeApp = async () => {
      try {
        // Check if running in Capacitor
        if (Capacitor.isNativePlatform()) {
          console.log(
            "📱 Running on native platform:",
            Capacitor.getPlatform()
          );

          // Add any platform-specific initialization here
          if (Capacitor.getPlatform() === "android") {
            console.log("🤖 Android platform detected");
          } else if (Capacitor.getPlatform() === "ios") {
            console.log("🍎 iOS platform detected");
          }
        } else {
          console.log("🌐 Running on web platform");
        }

        // Set up app title
        document.title = "Photo Journal Mini";

        // Set up viewport meta tag for mobile
        let viewport = document.querySelector('meta[name="viewport"]');
        if (!viewport) {
          viewport = document.createElement("meta");
          viewport.name = "viewport";
          document.head.appendChild(viewport);
        }
        viewport.content =
          "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no";

        // Add theme color meta tag
        let themeColor = document.querySelector('meta[name="theme-color"]');
        if (!themeColor) {
          themeColor = document.createElement("meta");
          themeColor.name = "theme-color";
          document.head.appendChild(themeColor);
        }
        themeColor.content = "#667eea";

        console.log("✅ Photo Journal Mini initialized successfully");
      } catch (error) {
        console.error("❌ App initialization failed:", error);
      }
    };

    initializeApp();
  }, []);

  // Handle back button on mobile
  useEffect(() => {
    const handleBackButton = () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        // If no history, exit app on native platforms
        if (Capacitor.isNativePlatform()) {
          // Note: App.exitApp() requires @capacitor/app plugin
          console.log("Back button pressed - no history to go back to");
        }
      }
    };

    // Listen for hardware back button (Android)
    document.addEventListener("backbutton", handleBackButton, false);

    return () => {
      document.removeEventListener("backbutton", handleBackButton, false);
    };
  }, []);

  return (
    <Router>
      <div className="app" style={{ minHeight: "100vh" }}>
        {/* Global Error Boundary */}
        <ErrorBoundary>
          {/* Message Handler */}
          <MessageHandler />

          {/* Routes */}
          <Routes>
            <Route path="/" element={<Gallery />} />
            <Route path="/add-photo" element={<AddPhoto />} />

            {/* Fallback route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </div>
    </Router>
  );
};

/**
 * Error Boundary Component
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo,
    });

    console.error("App Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            padding: "20px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(20px)",
              borderRadius: "20px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              padding: "40px",
              maxWidth: "500px",
            }}
          >
            <h1 style={{ fontSize: "24px", marginBottom: "16px" }}>
              ⚠️ Có lỗi xảy ra
            </h1>
            <p style={{ marginBottom: "20px", opacity: 0.9 }}>
              Ứng dụng đã gặp lỗi không mong muốn. Vui lòng thử lại.
            </p>
            <button
              onClick={() => {
                this.setState({
                  hasError: false,
                  error: null,
                  errorInfo: null,
                });
                window.location.reload();
              }}
              style={{
                background: "rgba(255, 255, 255, 0.2)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                color: "white",
                padding: "12px 24px",
                borderRadius: "12px",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              🔄 Tải lại ứng dụng
            </button>

            {/* Show error details in development */}
            {process.env.NODE_ENV === "development" && this.state.error && (
              <details style={{ marginTop: "20px", textAlign: "left" }}>
                <summary style={{ cursor: "pointer", marginBottom: "10px" }}>
                  Chi tiết lỗi (Development)
                </summary>
                <pre
                  style={{
                    background: "rgba(0, 0, 0, 0.3)",
                    padding: "10px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    overflow: "auto",
                    maxHeight: "200px",
                  }}
                >
                  {this.state.error && this.state.error.toString()}
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * 404 Not Found Component
 */
const NotFound = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        textAlign: "center",
        padding: "20px",
      }}
    >
      <div>
        <div style={{ fontSize: "72px", marginBottom: "20px" }}>🔍</div>
        <h1 style={{ fontSize: "32px", marginBottom: "16px" }}>
          Trang không tìm thấy
        </h1>
        <p style={{ fontSize: "18px", marginBottom: "24px", opacity: 0.9 }}>
          Đường dẫn bạn đang tìm không tồn tại.
        </p>
        <a
          href="/"
          style={{
            display: "inline-block",
            background: "rgba(255, 255, 255, 0.2)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "white",
            padding: "12px 24px",
            borderRadius: "12px",
            textDecoration: "none",
            fontSize: "16px",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.target.style.background = "rgba(255, 255, 255, 0.3)";
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "rgba(255, 255, 255, 0.2)";
          }}
        >
          🏠 Về trang chủ
        </a>
      </div>
    </div>
  );
};

export default App;
