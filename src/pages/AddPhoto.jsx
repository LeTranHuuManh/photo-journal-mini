import React, { useState, useEffect } from "react";
import { ArrowLeft, Save, Camera, AlertCircle } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useStorage } from "../hooks/useStorage";
import { usePreferences } from "../hooks/usePreferences";
import {
  generatePhotoId,
  createPhotoFileName,
  validateTitle,
  compressImage,
} from "../utils/helpers";

/**
 * Trang thêm ảnh mới với tiêu đề
 */
const AddPhoto = () => {
  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoData, setPhotoData] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { savePhoto, ensurePhotosDirectory } = useStorage();
  const { addPhoto } = usePreferences();

  // Get photo data from navigation state
  useEffect(() => {
    const statePhotoData = location.state?.photoData;
    if (statePhotoData) {
      setPhotoData(statePhotoData);
      // Create preview URL
      if (statePhotoData.base64String) {
        const previewUrl = `data:image/${
          statePhotoData.format || "jpeg"
        };base64,${statePhotoData.base64String}`;
        setPhotoPreview(previewUrl);
      } else if (statePhotoData.webPath) {
        setPhotoPreview(statePhotoData.webPath);
      }
    } else {
      // No photo data, redirect back to gallery
      navigate("/");
    }
  }, [location.state, navigate]);

  const handleSave = async () => {
    // Validate title
    const validation = validateTitle(title);
    if (!validation.isValid) {
      setTitleError(validation.error);
      return;
    }

    if (!photoData) {
      setTitleError("Không có dữ liệu ảnh");
      return;
    }

    setIsLoading(true);
    setTitleError("");

    try {
      // Ensure photos directory exists
      await ensurePhotosDirectory();

      // Generate unique ID and filename
      const photoId = generatePhotoId();
      const fileName = createPhotoFileName(photoId, photoData.format || "jpeg");

      // Compress image if needed
      let base64ToSave = photoData.base64String;
      if (base64ToSave.length > 500000) {
        // If larger than ~375KB
        try {
          base64ToSave = await compressImage(base64ToSave, 0.8);
        } catch (compressionError) {
          console.warn(
            "Image compression failed, using original:",
            compressionError
          );
        }
      }

      // Save photo file
      const filePath = await savePhoto(base64ToSave, fileName);

      // Save metadata
      const photoMetadata = {
        id: photoId,
        title: title.trim(),
        filePath: filePath,
        createdAt: new Date().toISOString(),
        format: photoData.format || "jpeg",
        size: base64ToSave.length,
      };

      await addPhoto(photoMetadata);

      // Navigate back to gallery
      navigate("/", {
        state: {
          message: `Đã lưu ảnh "${title.trim()}" thành công!`,
          newPhotoId: photoId,
        },
      });
    } catch (error) {
      console.error("Save photo error:", error);
      setTitleError("Không thể lưu ảnh: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm("Bạn có chắc chắn muốn hủy? Ảnh sẽ không được lưu.")) {
      navigate("/");
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter" && !isLoading) {
      handleSave();
    } else if (event.key === "Escape") {
      handleCancel();
    }
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [title, isLoading]);

  if (!photoData) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <AlertCircle size={48} style={{ marginBottom: "16px" }} />
          <p>Không có dữ liệu ảnh</p>
          <button
            onClick={() => navigate("/")}
            className="btn btn-primary"
            style={{ marginTop: "16px" }}
          >
            Quay về Gallery
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: "24px",
      }}
    >
      <div
        className="container"
        style={{ maxWidth: "800px", margin: "0 auto" }}
      >
        {/* Header */}
        <header style={{ marginBottom: "32px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "16px",
            }}
          >
            <button
              onClick={handleCancel}
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                color: "white",
                borderRadius: "12px",
                padding: "12px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Quay lại (Esc)"
            >
              <ArrowLeft size={20} />
            </button>

            <h1
              style={{
                color: "white",
                fontSize: "28px",
                fontWeight: "700",
                flex: 1,
              }}
            >
              Thêm ảnh mới
            </h1>
          </div>
        </header>

        {/* Main Content */}
        <main>
          <div
            className="card"
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(20px)",
              borderRadius: "20px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              padding: "32px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
            }}
          >
            {/* Photo Preview */}
            <div style={{ marginBottom: "32px" }}>
              <h3
                style={{
                  color: "white",
                  marginBottom: "16px",
                  fontSize: "18px",
                }}
              >
                📷 Ảnh đã chụp
              </h3>

              <div
                style={{
                  width: "100%",
                  maxWidth: "400px",
                  margin: "0 auto",
                  borderRadius: "16px",
                  overflow: "hidden",
                  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
                  background: "rgba(255, 255, 255, 0.1)",
                }}
              >
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Ảnh vừa chụp"
                    style={{
                      width: "100%",
                      height: "auto",
                      maxHeight: "400px",
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      height: "200px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "rgba(255, 255, 255, 0.7)",
                    }}
                  >
                    <Camera size={48} />
                  </div>
                )}
              </div>
            </div>

            {/* Title Input */}
            <div style={{ marginBottom: "32px" }}>
              <label
                htmlFor="photo-title"
                style={{
                  display: "block",
                  color: "white",
                  marginBottom: "8px",
                  fontSize: "16px",
                  fontWeight: "500",
                }}
              >
                ✏️ Tiêu đề ảnh *
              </label>

              <input
                id="photo-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setTitleError("");
                }}
                placeholder="Nhập tiêu đề cho ảnh của bạn..."
                maxLength={100}
                autoFocus
                style={{
                  width: "100%",
                  padding: "16px",
                  border: titleError
                    ? "2px solid #ff6b6b"
                    : "1px solid rgba(255, 255, 255, 0.3)",
                  borderRadius: "12px",
                  background: "rgba(255, 255, 255, 0.1)",
                  color: "white",
                  fontSize: "16px",
                  backdropFilter: "blur(10px)",
                  transition: "all 0.2s ease",
                }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "8px",
                }}
              >
                <div style={{ fontSize: "14px" }}>
                  {titleError ? (
                    <span style={{ color: "#ff6b6b" }}>❌ {titleError}</span>
                  ) : title.length > 0 ? (
                    <span style={{ color: "#4ade80" }}>✅ Tiêu đề hợp lệ</span>
                  ) : (
                    <span style={{ color: "rgba(255, 255, 255, 0.7)" }}>
                      Nhập tiêu đề để mô tả ảnh
                    </span>
                  )}
                </div>

                <span
                  style={{
                    fontSize: "14px",
                    color:
                      title.length > 80
                        ? "#ff6b6b"
                        : "rgba(255, 255, 255, 0.7)",
                  }}
                >
                  {title.length}/100
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div
              style={{
                display: "flex",
                gap: "16px",
                justifyContent: "flex-end",
              }}
            >
              <button
                onClick={handleCancel}
                disabled={isLoading}
                className="btn btn-secondary"
                style={{ minWidth: "120px" }}
              >
                Hủy
              </button>

              <button
                onClick={handleSave}
                disabled={isLoading || !title.trim()}
                className="btn btn-primary"
                style={{
                  minWidth: "120px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {isLoading ? (
                  <>
                    <div
                      className="spinner"
                      style={{
                        width: "16px",
                        height: "16px",
                        borderWidth: "2px",
                      }}
                    />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Lưu ảnh
                  </>
                )}
              </button>
            </div>

            {/* Hints */}
            <div
              style={{
                marginTop: "24px",
                padding: "16px",
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: "12px",
                fontSize: "14px",
                color: "rgba(255, 255, 255, 0.8)",
              }}
            >
              <p style={{ margin: "0 0 8px 0" }}>
                💡 <strong>Gợi ý:</strong>
              </p>
              <ul style={{ margin: 0, paddingLeft: "20px" }}>
                <li>Nhấn Enter để lưu nhanh</li>
                <li>Nhấn Esc để hủy</li>
                <li>Tiêu đề nên ngắn gọn và mô tả nội dung ảnh</li>
                <li>Ảnh sẽ được tự động nén để tiết kiệm dung lượng</li>
              </ul>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AddPhoto;
