import React, { useState } from "react";
import { Camera, Image, Loader, Plus } from "lucide-react";
import { useCamera } from "../hooks/useCamera";

/**
 * Component nút chụp ảnh với menu dropdown
 */
const CameraButton = ({ onPhotoTaken, className = "" }) => {
  const [showMenu, setShowMenu] = useState(false);
  const { takePhoto, pickFromGallery, isLoading, error, clearError } =
    useCamera();

  const handleTakePhoto = async () => {
    setShowMenu(false);
    clearError();

    try {
      const result = await takePhoto();
      if (result && onPhotoTaken) {
        onPhotoTaken(result);
      }
    } catch (err) {
      console.error("Take photo error:", err);
    }
  };

  const handlePickFromGallery = async () => {
    setShowMenu(false);
    clearError();

    try {
      const result = await pickFromGallery();
      if (result && onPhotoTaken) {
        onPhotoTaken(result);
      }
    } catch (err) {
      console.error("Pick photo error:", err);
    }
  };

  const toggleMenu = () => {
    setShowMenu(!showMenu);
    clearError();
  };

  return (
    <div
      className={`camera-button-container ${className}`}
      style={{ position: "relative" }}
    >
      {/* Main Camera Button */}
      <button
        onClick={toggleMenu}
        disabled={isLoading}
        className="fab"
        title="Thêm ảnh mới"
      >
        {isLoading ? (
          <Loader className="animate-spin" size={24} />
        ) : (
          <Plus size={24} />
        )}
      </button>

      {/* Menu Options */}
      {showMenu && (
        <>
          {/* Overlay để đóng menu */}
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "transparent",
              zIndex: 999,
            }}
            onClick={() => setShowMenu(false)}
          />

          {/* Menu Content */}
          <div
            style={{
              position: "absolute",
              bottom: "80px",
              right: 0,
              background: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(20px)",
              borderRadius: "16px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
              padding: "8px",
              minWidth: "200px",
              zIndex: 1000,
            }}
          >
            <button
              onClick={handleTakePhoto}
              disabled={isLoading}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 16px",
                border: "none",
                background: "transparent",
                color: "white",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                fontSize: "14px",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(255, 255, 255, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "transparent";
              }}
            >
              <Camera size={20} />
              <span>📷 Chụp ảnh</span>
            </button>

            <button
              onClick={handlePickFromGallery}
              disabled={isLoading}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 16px",
                border: "none",
                background: "transparent",
                color: "white",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                fontSize: "14px",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(255, 255, 255, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "transparent";
              }}
            >
              <Image size={20} />
              <span>🖼️ Chọn từ thư viện</span>
            </button>
          </div>
        </>
      )}

      {/* Error Message */}
      {error && (
        <div
          style={{
            position: "fixed",
            bottom: "120px",
            right: "20px",
            background: "rgba(255, 107, 107, 0.9)",
            color: "white",
            padding: "12px 16px",
            borderRadius: "12px",
            fontSize: "14px",
            zIndex: 1001,
            maxWidth: "300px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
          }}
        >
          <p style={{ margin: 0, marginBottom: "8px" }}>{error}</p>
          <button
            onClick={clearError}
            style={{
              background: "rgba(255, 255, 255, 0.2)",
              border: "none",
              color: "white",
              padding: "4px 8px",
              borderRadius: "6px",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            Đóng
          </button>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
            backdropFilter: "blur(5px)",
          }}
        >
          <div
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(20px)",
              borderRadius: "16px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "12px",
              color: "white",
            }}
          >
            <div className="spinner" />
            <p style={{ margin: 0, fontSize: "14px" }}>Đang xử lý ảnh...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CameraButton;
