import { useState, useEffect, useCallback } from "react";
import { Preferences } from "@capacitor/preferences";
import { isCapacitor } from "../utils/helpers";

const PHOTOS_KEY = "photo_journal_photos";

/**
 * Custom hook để quản lý photo metadata
 */
export const usePreferences = () => {
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Load photos từ storage
   */
  const loadPhotos = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (isCapacitor()) {
        const result = await Preferences.get({ key: PHOTOS_KEY });
        const photosData = result.value ? JSON.parse(result.value) : [];
        setPhotos(photosData);
      } else {
        const photosData = localStorage.getItem(PHOTOS_KEY);
        setPhotos(photosData ? JSON.parse(photosData) : []);
      }
    } catch (err) {
      const errorMessage = "Không thể tải danh sách ảnh: " + err.message;
      setError(errorMessage);
      console.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Save photos list to storage
   * @param {Array} photosList - Photos array
   */
  const savePhotos = useCallback(async (photosList) => {
    try {
      const photosJson = JSON.stringify(photosList);

      if (isCapacitor()) {
        await Preferences.set({
          key: PHOTOS_KEY,
          value: photosJson,
        });
      } else {
        localStorage.setItem(PHOTOS_KEY, photosJson);
      }
    } catch (err) {
      console.error("Error saving photos:", err);
      throw new Error("Không thể lưu danh sách ảnh");
    }
  }, []);

  /**
   * Thêm ảnh mới
   * @param {object} photoData - Photo metadata
   * @returns {Promise<void>}
   */
  const addPhoto = useCallback(
    async (photoData) => {
      setIsLoading(true);
      setError(null);

      try {
        const newPhoto = {
          id: photoData.id,
          title: photoData.title,
          filePath: photoData.filePath,
          createdAt: photoData.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          format: photoData.format || "jpeg",
          size: photoData.size || null,
        };

        const updatedPhotos = [newPhoto, ...photos];
        await savePhotos(updatedPhotos);
        setPhotos(updatedPhotos);
      } catch (err) {
        const errorMessage = "Không thể thêm ảnh: " + err.message;
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [photos, savePhotos]
  );

  /**
   * Cập nhật thông tin ảnh
   * @param {string} photoId - Photo ID
   * @param {object} updates - Updates object
   * @returns {Promise<void>}
   */
  const updatePhoto = useCallback(
    async (photoId, updates) => {
      setIsLoading(true);
      setError(null);

      try {
        const updatedPhotos = photos.map((photo) => {
          if (photo.id === photoId) {
            return {
              ...photo,
              ...updates,
              updatedAt: new Date().toISOString(),
            };
          }
          return photo;
        });

        await savePhotos(updatedPhotos);
        setPhotos(updatedPhotos);
      } catch (err) {
        const errorMessage = "Không thể cập nhật ảnh: " + err.message;
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [photos, savePhotos]
  );

  /**
   * Xóa ảnh
   * @param {string} photoId - Photo ID
   * @returns {Promise<void>}
   */
  const deletePhoto = useCallback(
    async (photoId) => {
      setIsLoading(true);
      setError(null);

      try {
        const updatedPhotos = photos.filter((photo) => photo.id !== photoId);
        await savePhotos(updatedPhotos);
        setPhotos(updatedPhotos);
      } catch (err) {
        const errorMessage = "Không thể xóa ảnh: " + err.message;
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [photos, savePhotos]
  );

  /**
   * Tìm ảnh theo ID
   * @param {string} photoId - Photo ID
   * @returns {object|null} Photo object
   */
  const getPhotoById = useCallback(
    (photoId) => {
      return photos.find((photo) => photo.id === photoId) || null;
    },
    [photos]
  );

  /**
   * Tìm kiếm ảnh theo title
   * @param {string} searchTerm - Search term
   * @returns {Array} Filtered photos
   */
  const searchPhotos = useCallback(
    (searchTerm) => {
      if (!searchTerm || searchTerm.trim() === "") {
        return photos;
      }

      const term = searchTerm.toLowerCase().trim();
      return photos.filter((photo) => photo.title.toLowerCase().includes(term));
    },
    [photos]
  );

  /**
   * Sắp xếp ảnh
   * @param {string} sortBy - Sort criteria (date, title)
   * @param {string} order - Sort order (asc, desc)
   * @returns {Array} Sorted photos
   */
  const sortPhotos = useCallback(
    (sortBy = "date", order = "desc") => {
      const sortedPhotos = [...photos];

      sortedPhotos.sort((a, b) => {
        let aValue, bValue;

        switch (sortBy) {
          case "title":
            aValue = a.title.toLowerCase();
            bValue = b.title.toLowerCase();
            break;
          case "date":
          default:
            aValue = new Date(a.createdAt);
            bValue = new Date(b.createdAt);
            break;
        }

        if (order === "asc") {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });

      return sortedPhotos;
    },
    [photos]
  );

  /**
   * Lấy thống kê ảnh
   * @returns {object} Statistics
   */
  const getPhotoStats = useCallback(() => {
    const total = photos.length;
    const today = new Date();
    const todayStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const todayCount = photos.filter(
      (photo) => new Date(photo.createdAt) >= todayStart
    ).length;

    const thisWeekStart = new Date(todayStart);
    thisWeekStart.setDate(todayStart.getDate() - todayStart.getDay());

    const thisWeekCount = photos.filter(
      (photo) => new Date(photo.createdAt) >= thisWeekStart
    ).length;

    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const thisMonthCount = photos.filter(
      (photo) => new Date(photo.createdAt) >= thisMonthStart
    ).length;

    return {
      total,
      today: todayCount,
      thisWeek: thisWeekCount,
      thisMonth: thisMonthCount,
      oldestPhoto:
        photos.length > 0
          ? photos.reduce((oldest, photo) =>
              new Date(photo.createdAt) < new Date(oldest.createdAt)
                ? photo
                : oldest
            )
          : null,
      newestPhoto:
        photos.length > 0
          ? photos.reduce((newest, photo) =>
              new Date(photo.createdAt) > new Date(newest.createdAt)
                ? photo
                : newest
            )
          : null,
    };
  }, [photos]);

  /**
   * Xóa tất cả ảnh (reset app)
   * @returns {Promise<void>}
   */
  const clearAllPhotos = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (isCapacitor()) {
        await Preferences.remove({ key: PHOTOS_KEY });
      } else {
        localStorage.removeItem(PHOTOS_KEY);
      }
      setPhotos([]);
    } catch (err) {
      const errorMessage = "Không thể xóa tất cả ảnh: " + err.message;
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Export photos metadata as JSON
   * @returns {string} JSON string
   */
  const exportPhotosData = useCallback(() => {
    return JSON.stringify(
      {
        photos,
        exportDate: new Date().toISOString(),
        version: "1.0",
      },
      null,
      2
    );
  }, [photos]);

  /**
   * Import photos metadata from JSON
   * @param {string} jsonData - JSON string
   * @returns {Promise<void>}
   */
  const importPhotosData = useCallback(
    async (jsonData) => {
      setIsLoading(true);
      setError(null);

      try {
        const data = JSON.parse(jsonData);
        if (data.photos && Array.isArray(data.photos)) {
          await savePhotos(data.photos);
          setPhotos(data.photos);
        } else {
          throw new Error("Dữ liệu import không hợp lệ");
        }
      } catch (err) {
        const errorMessage = "Không thể import dữ liệu: " + err.message;
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [savePhotos]
  );

  /**
   * Clear error state
   */
  const clearError = () => {
    setError(null);
  };

  // Load photos on mount
  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  return {
    photos,
    addPhoto,
    updatePhoto,
    deletePhoto,
    getPhotoById,
    searchPhotos,
    sortPhotos,
    getPhotoStats,
    clearAllPhotos,
    exportPhotosData,
    importPhotosData,
    loadPhotos,
    clearError,
    isLoading,
    error,
  };
};
