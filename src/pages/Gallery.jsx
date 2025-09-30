import React, { useState, useEffect } from "react";
import { Search, Grid, List, Camera, BarChart3, Settings } from "lucide-react";
import PhotoCard from "../components/PhotoCard";
import PhotoDetail from "../components/PhotoDetail";
import CameraButton from "../components/CameraButton";
import { usePreferences } from "../hooks/usePreferences";
import { debounce } from "../utils/helpers";
import { useNavigate } from "react-router-dom";

/**
 * Trang Gallery - hiển thị tất cả ảnh
 */
const Gallery = () => {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [sortBy, setSortBy] = useState("date"); // date | title
  const [sortOrder, setSortOrder] = useState("desc"); // asc | desc
  const [showStats, setShowStats] = useState(false);

  const { photos, searchPhotos, sortPhotos, getPhotoStats, isLoading, error } =
    usePreferences();

  const navigate = useNavigate();

  // Debounced search
  const debouncedSearch = debounce((term) => {
    setSearchTerm(term);
  }, 300);

  // Filtered and sorted photos
  const filteredPhotos = searchPhotos(searchTerm);
  const displayPhotos = sortPhotos(sortBy, sortOrder).filter((photo) =>
    searchTerm
      ? photo.title.toLowerCase().includes(searchTerm.toLowerCase())
      : true
  );

  const stats = getPhotoStats();

  const handlePhotoTaken = (photoData) => {
    // Navigate to AddPhoto with photo data
    navigate("/add-photo", {
      state: { photoData },
    });
  };

  const handlePhotoClick = (photo) => {
    setSelectedPhoto(photo);
  };

  const handlePhotoUpdate = (updatedPhoto) => {
    setSelectedPhoto(updatedPhoto);
  };

  const handlePhotoDelete = () => {
    setSelectedPhoto(null);
  };

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div className="spinner" style={{ marginBottom: "16px" }} />
          <p>Đang tải ảnh...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      {/* Header */}
      <header
        style={{
          background: "rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.2)",
          padding: "16px 24px",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          className="container"
          style={{ maxWidth: "1200px", margin: "0 auto" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <h1
              style={{
                color: "white",
                fontSize: "28px",
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <Camera size={32} />
              Photo Journal Mini
            </h1>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setShowStats(!showStats)}
                style={{
                  background: showStats
                    ? "rgba(255, 255, 255, 0.2)"
                    : "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  color: "white",
                  borderRadius: "8px",
                  padding: "8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                title="Thống kê"
              >
                <BarChart3 size={20} />
              </button>
            </div>
          </div>

          {/* Stats Panel */}
          {showStats && (
            <div
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                borderRadius: "12px",
                padding: "16px",
                marginBottom: "16px",
                color: "white",
              }}
            >
              <h3 style={{ marginBottom: "12px", fontSize: "16px" }}>
                📊 Thống kê
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                  gap: "12px",
                  fontSize: "14px",
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "20px", fontWeight: "600" }}>
                    {stats.total}
                  </div>
                  <div style={{ opacity: 0.8 }}>Tổng ảnh</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "20px", fontWeight: "600" }}>
                    {stats.today}
                  </div>
                  <div style={{ opacity: 0.8 }}>Hôm nay</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "20px", fontWeight: "600" }}>
                    {stats.thisWeek}
                  </div>
                  <div style={{ opacity: 0.8 }}>Tuần này</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "20px", fontWeight: "600" }}>
                    {stats.thisMonth}
                  </div>
                  <div style={{ opacity: 0.8 }}>Tháng này</div>
                </div>
              </div>
            </div>
          )}

          {/* Search and Filters */}
          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            {/* Search */}
            <div style={{ position: "relative", flex: "1", minWidth: "200px" }}>
              <Search
                size={18}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "rgba(255, 255, 255, 0.7)",
                }}
              />
              <input
                type="text"
                placeholder="Tìm kiếm ảnh..."
                onChange={(e) => debouncedSearch(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 40px",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  borderRadius: "12px",
                  background: "rgba(255, 255, 255, 0.1)",
                  color: "white",
                  fontSize: "14px",
                  backdropFilter: "blur(10px)",
                }}
              />
            </div>

            {/* Sort */}
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [newSortBy, newSortOrder] = e.target.value.split("-");
                setSortBy(newSortBy);
                setSortOrder(newSortOrder);
              }}
              style={{
                padding: "10px 12px",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: "12px",
                background: "rgba(255, 255, 255, 0.1)",
                color: "white",
                fontSize: "14px",
                backdropFilter: "blur(10px)",
                cursor: "pointer",
              }}
            >
              <option
                value="date-desc"
                style={{ background: "#333", color: "white" }}
              >
                Mới nhất
              </option>
              <option
                value="date-asc"
                style={{ background: "#333", color: "white" }}
              >
                Cũ nhất
              </option>
              <option
                value="title-asc"
                style={{ background: "#333", color: "white" }}
              >
                A → Z
              </option>
              <option
                value="title-desc"
                style={{ background: "#333", color: "white" }}
              >
                Z → A
              </option>
            </select>

            {/* View Mode */}
            <div
              style={{
                display: "flex",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: "12px",
                overflow: "hidden",
              }}
            >
              <button
                onClick={() => setViewMode("grid")}
                style={{
                  padding: "10px 12px",
                  background:
                    viewMode === "grid"
                      ? "rgba(255, 255, 255, 0.2)"
                      : "rgba(255, 255, 255, 0.1)",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                }}
                title="Xem dạng lưới"
              >
                <Grid size={18} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                style={{
                  padding: "10px 12px",
                  background:
                    viewMode === "list"
                      ? "rgba(255, 255, 255, 0.2)"
                      : "rgba(255, 255, 255, 0.1)",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                }}
                title="Xem dạng danh sách"
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ padding: "24px" }}>
        <div
          className="container"
          style={{ maxWidth: "1200px", margin: "0 auto" }}
        >
          {error && (
            <div
              style={{
                background: "rgba(255, 107, 107, 0.2)",
                border: "1px solid rgba(255, 107, 107, 0.3)",
                color: "white",
                padding: "16px",
                borderRadius: "12px",
                marginBottom: "24px",
              }}
            >
              ⚠️ Lỗi: {error}
            </div>
          )}

          {displayPhotos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📷</div>
              <h2 style={{ fontSize: "24px", marginBottom: "8px" }}>
                {searchTerm ? "Không tìm thấy ảnh nào" : "Chưa có ảnh nào"}
              </h2>
              <p style={{ fontSize: "16px", marginBottom: "24px" }}>
                {searchTerm
                  ? `Không có ảnh nào khớp với "${searchTerm}"`
                  : "Chụp ảnh đầu tiên để bắt đầu tạo nhật ký!"}
              </p>
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    document.querySelector(
                      'input[placeholder="Tìm kiếm ảnh..."]'
                    ).value = "";
                  }}
                  className="btn btn-secondary"
                >
                  Xem tất cả ảnh
                </button>
              )}
            </div>
          ) : (
            <div
              className={viewMode === "grid" ? "photo-grid" : ""}
              style={
                viewMode === "list"
                  ? {
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                    }
                  : {
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fill, minmax(250px, 1fr))",
                      gap: "20px",
                    }
              }
            >
              {displayPhotos.map((photo) => (
                <PhotoCard
                  key={photo.id}
                  photo={photo}
                  onClick={handlePhotoClick}
                  className={viewMode === "list" ? "list-view" : ""}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Camera Button */}
      <CameraButton onPhotoTaken={handlePhotoTaken} />

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <PhotoDetail
          photo={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          onUpdate={handlePhotoUpdate}
          onDelete={handlePhotoDelete}
        />
      )}

      {/* Custom styles for list view */}
      <style jsx>{`
        .photo-grid .photo-card.list-view {
          display: flex;
          height: 120px;
        }

        .photo-grid .photo-card.list-view img {
          width: 120px;
          height: 120px;
          object-fit: cover;
          border-radius: 12px 0 0 12px;
        }

        .photo-grid .photo-card.list-view .photo-info {
          flex: 1;
          padding: 16px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
      `}</style>
    </div>
  );
};

export default Gallery;
