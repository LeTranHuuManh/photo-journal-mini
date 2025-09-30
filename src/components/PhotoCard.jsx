import React, { useState, useEffect } from "react";
import { Calendar, Clock, AlertCircle } from "lucide-react";
import { formatDate } from "../utils/helpers";
import { useStorage } from "../hooks/useStorage";

/**
 * Component hiển thị ảnh trong gallery
 */
const PhotoCard = ({ photo, onClick, className = "" }) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { readPhoto } = useStorage();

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

    if (photo.filePath) {
      loadImage();
    }

    return () => {
      isMounted = false;
      // Cleanup object URL if it was created
      if (imageUrl && imageUrl.startsWith("blob:")) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [photo.filePath, readPhoto]);

  const handleClick = () => {
    if (onClick && !isLoading && !imageError) {
      onClick(photo);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      className={`photo-card fade-in ${className}`}
      onClick={handleClick}
      onKeyPress={handleKeyPress}
      tabIndex={0}
      role="button"
      aria-label={`Xem ảnh ${photo.title}`}
      style={{
        background: "rgba(255, 255, 255, 0.1)",
        borderRadius: "16px",
        overflow: "hidden",
        transition: "all 0.3s ease",
        cursor: isLoading || imageError ? "default" : "pointer",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        position: "relative",
      }}
    >
      {/* Image Container */}
      <div
        style={{
          width: "100%",
          height: "200px",
          position: "relative",
          overflow: "hidden",
          background: "rgba(255, 255, 255, 0.05)",
        }}
      >
        {isLoading && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255, 255, 255, 0.1)",
            }}
          >
            <div
              className="spinner"
              style={{ width: "24px", height: "24px" }}
            />
          </div>
        )}

        {imageError && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "rgba(255, 255, 255, 0.7)",
              background: "rgba(255, 255, 255, 0.05)",
            }}
          >
            <AlertCircle size={32} style={{ marginBottom: "8px" }} />
            <span style={{ fontSize: "12px", textAlign: "center" }}>
              Không thể tải ảnh
            </span>
          </div>
        )}

        {imageUrl && !imageError && (
          <img
            src={imageUrl}
            alt={photo.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.3s ease",
            }}
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setImageError(true);
              setIsLoading(false);
            }}
            onMouseEnter={(e) => {
              if (!isLoading && !imageError) {
                e.target.style.transform = "scale(1.05)";
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "scale(1)";
            }}
          />
        )}
      </div>

      {/* Photo Info */}
      <div
        style={{
          padding: "16px",
          background: "rgba(255, 255, 255, 0.05)",
        }}
      >
        <h3
          style={{
            color: "white",
            fontSize: "16px",
            fontWeight: "600",
            marginBottom: "8px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          title={photo.title}
        >
          {photo.title}
        </h3>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            color: "rgba(255, 255, 255, 0.8)",
            fontSize: "14px",
          }}
        >
          <Calendar size={14} />
          <span>{formatDate(photo.createdAt)}</span>
        </div>

        {photo.updatedAt !== photo.createdAt && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              color: "rgba(255, 255, 255, 0.6)",
              fontSize: "12px",
              marginTop: "4px",
            }}
          >
            <Clock size={12} />
            <span>Cập nhật {formatDate(photo.updatedAt)}</span>
          </div>
        )}
      </div>

      {/* Hover Effect Overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(102, 126, 234, 0.1)",
          opacity: 0,
          transition: "opacity 0.3s ease",
          pointerEvents: "none",
        }}
        className="hover-overlay"
      />

      <style jsx>{`
        .photo-card:hover .hover-overlay {
          opacity: 1;
        }

        .photo-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
          background: rgba(255, 255, 255, 0.15) !important;
        }

        .photo-card:focus {
          outline: 2px solid rgba(102, 126, 234, 0.5);
          outline-offset: 2px;
        }

        .photo-card:active {
          transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
};

export default PhotoCard;
