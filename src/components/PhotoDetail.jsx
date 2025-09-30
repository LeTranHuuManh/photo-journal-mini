import React, { useState, useEffect } from "react";
import {
  X,
  Edit2,
  Trash2,
  Share,
  Calendar,
  Download,
  AlertCircle,
} from "lucide-react";
import { formatDateTime, validateTitle } from "../utils/helpers";
import { useStorage } from "../hooks/useStorage";
import { usePreferences } from "../hooks/usePreferences";
import { Share as CapacitorShare } from "@capacitor/share";
import { isCapacitor } from "../utils/helpers";

/**
 * Component hiển thị chi tiết ảnh
 */
const PhotoDetail = ({ photo, onClose, onDelete, onUpdate }) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(photo.title);
  const [titleError, setTitleError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const { readPhoto, deletePhoto } = useStorage();
  const { updatePhoto, deletePhoto: deletePhotoMeta } = usePreferences();

  useEffect(() => {
    let isMounted = true;

    const loadImage = async () => {
      setIsLoading(true);
      setImageError(false);

      try {
        const url = await readPhoto(photo.filePath);
        if (isMounted) {
          setImageUrl(url);
        }
      } catch (err) {
        console.error("Error loading photo:", err);
        if (isMounted) {
          setImageError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadImage();

    return () => {
      isMounted = false;
      if (imageUrl && imageUrl.startsWith("blob:")) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [photo.filePath, readPhoto]);

  const handleSaveTitle = async () => {
    const validation = validateTitle(editTitle);
    if (!validation.isValid) {
      setTitleError(validation.error);
      return;
    }

    try {
      await updatePhoto(photo.id, { title: editTitle.trim() });
      setIsEditing(false);
      setTitleError("");
      if (onUpdate) {
        onUpdate({ ...photo, title: editTitle.trim() });
      }
    } catch (err) {
      setTitleError("Không thể cập nhật tiêu đề");
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(photo.title);
    setIsEditing(false);
    setTitleError("");
  };

  const handleDelete = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa ảnh này?")) {
      return;
    }

    setIsDeleting(true);

    try {
      // Delete file
      await deletePhoto(photo.filePath);
      // Delete metadata
      await deletePhotoMeta(photo.id);

      if (onDelete) {
        onDelete(photo.id);
      }
      onClose();
    } catch (err) {
      alert("Không thể xóa ảnh: " + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = async () => {
    if (!imageUrl) return;

    setIsSharing(true);

    try {
      if (isCapacitor()) {
        // Native share
        await CapacitorShare.share({
          title: photo.title,
          text: `Ảnh từ Photo Journal: ${photo.title}`,
          url: imageUrl,
          dialogTitle: "Chia sẻ ảnh",
        });
      } else {
        // Web share API
        if (navigator.share) {
          // Convert data URL to blob for sharing
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          const file = new File([blob], `${photo.title}.jpg`, {
            type: "image/jpeg",
          });

          await navigator.share({
            title: photo.title,
            text: `Ảnh từ Photo Journal: ${photo.title}`,
            files: [file],
          });
        } else {
          // Fallback: copy to clipboard or download
          const link = document.createElement("a");
          link.href = imageUrl;
          link.download = `${photo.title}.jpg`;
          link.click();
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Share error:", err);
        // Fallback to download
        try {
          const link = document.createElement("a");
          link.href = imageUrl;
          link.download = `${photo.title}.jpg`;
          link.click();
        } catch (downloadErr) {
          alert("Không thể chia sẻ ảnh");
        }
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleDownload = () => {
    if (!imageUrl) return;

    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `${photo.title}.jpg`;
    link.click();
  };

  const handleKeyPress = (event) => {
    if (event.key === "Escape") {
      if (isEditing) {
        handleCancelEdit();
      } else {
        onClose();
      }
    }
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [isEditing]);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isEditing) {
          onClose();
        }
      }}
    >
      <div
        className="modal-content"
        style={{
          maxWidth: "90vw",
          maxHeight: "90vh",
          width: "auto",
          height: "auto",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="modal-close"
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "rgba(0, 0, 0, 0.5)",
            color: "white",
            border: "none",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1001,
            backdropFilter: "blur(10px)",
          }}
          title="Đóng (Esc)"
        >
          <X size={20} />
        </button>

        {/* Image Container */}
        <div
          style={{
            width: "100%",
            maxHeight: "70vh",
            position: "relative",
            background: "rgba(0, 0, 0, 0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {isLoading && (
            <div
              style={{
                padding: "60px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div className="spinner" />
            </div>
          )}

          {imageError && (
            <div
              style={{
                padding: "60px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "rgba(255, 255, 255, 0.8)",
              }}
            >
              <AlertCircle size={48} style={{ marginBottom: "16px" }} />
              <p>Không thể tải ảnh</p>
            </div>
          )}

          {imageUrl && !imageError && (
            <img
              src={imageUrl}
              alt={photo.title}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
              }}
              onLoad={() => setIsLoading(false)}
              onError={() => {
                setImageError(true);
                setIsLoading(false);
              }}
            />
          )}
        </div>

        {/* Photo Info */}
        <div
          style={{
            padding: "24px",
            background: "rgba(255, 255, 255, 0.1)",
            color: "white",
          }}
        >
          {/* Title */}
          <div style={{ marginBottom: "16px" }}>
            {isEditing ? (
              <div>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="input"
                  placeholder="Nhập tiêu đề ảnh..."
                  style={{ marginBottom: "8px" }}
                  autoFocus
                />
                {titleError && (
                  <p
                    style={{
                      color: "#ff6b6b",
                      fontSize: "14px",
                      margin: "0 0 8px 0",
                    }}
                  >
                    {titleError}
                  </p>
                )}
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={handleSaveTitle}
                    className="btn btn-primary btn-sm"
                  >
                    Lưu
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="btn btn-secondary btn-sm"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            ) : (
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <h2 style={{ fontSize: "24px", fontWeight: "600", flex: 1 }}>
                  {photo.title}
                </h2>
                <button
                  onClick={() => setIsEditing(true)}
                  style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    color: "white",
                    borderRadius: "8px",
                    padding: "8px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  title="Sửa tiêu đề"
                >
                  <Edit2 size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Metadata */}
          <div style={{ marginBottom: "20px", fontSize: "14px", opacity: 0.8 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "4px",
              }}
            >
              <Calendar size={16} />
              <span>Chụp: {formatDateTime(photo.createdAt)}</span>
            </div>
            {photo.updatedAt !== photo.createdAt && (
              <div
                style={{ paddingLeft: "24px", fontSize: "12px", opacity: 0.6 }}
              >
                Cập nhật: {formatDateTime(photo.updatedAt)}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button
              onClick={handleShare}
              disabled={isSharing || !imageUrl}
              className="btn btn-secondary btn-sm"
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <Share size={16} />
              {isSharing ? "Đang chia sẻ..." : "Chia sẻ"}
            </button>

            <button
              onClick={handleDownload}
              disabled={!imageUrl}
              className="btn btn-secondary btn-sm"
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <Download size={16} />
              Tải xuống
            </button>

            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="btn btn-danger btn-sm"
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <Trash2 size={16} />
              {isDeleting ? "Đang xóa..." : "Xóa"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoDetail;
