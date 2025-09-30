import { useState, useCallback } from "react";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { isCapacitor, createPhotoFileName } from "../utils/helpers";

/**
 * Custom hook để xử lý file storage
 */
export const useStorage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Lưu ảnh vào filesystem
   * @param {string} base64Data - Base64 image data
   * @param {string} fileName - File name
   * @returns {Promise<string>} File path
   */
  const savePhoto = useCallback(async (base64Data, fileName) => {
    setIsLoading(true);
    setError(null);

    try {
      if (isCapacitor()) {
        // Native filesystem
        const result = await Filesystem.writeFile({
          path: `photos/${fileName}`,
          data: base64Data,
          directory: Directory.Data,
          encoding: Encoding.UTF8,
        });

        return result.uri;
      } else {
        // Web fallback - localStorage with base64
        const photoKey = `photo_${fileName}`;
        localStorage.setItem(photoKey, base64Data);
        return photoKey;
      }
    } catch (err) {
      const errorMessage = "Không thể lưu ảnh: " + err.message;
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Đọc ảnh từ filesystem
   * @param {string} filePath - File path or key
   * @returns {Promise<string>} Base64 data URL
   */
  const readPhoto = useCallback(async (filePath) => {
    setIsLoading(true);
    setError(null);

    try {
      if (isCapacitor()) {
        if (filePath.startsWith("file://")) {
          // Direct file path
          const result = await Filesystem.readFile({
            path: filePath,
            encoding: Encoding.UTF8,
          });
          return `data:image/jpeg;base64,${result.data}`;
        } else {
          // Relative path
          const result = await Filesystem.readFile({
            path: filePath,
            directory: Directory.Data,
            encoding: Encoding.UTF8,
          });
          return `data:image/jpeg;base64,${result.data}`;
        }
      } else {
        // Web fallback
        const base64Data = localStorage.getItem(filePath);
        if (!base64Data) {
          throw new Error("Không tìm thấy ảnh");
        }
        return `data:image/jpeg;base64,${base64Data}`;
      }
    } catch (err) {
      const errorMessage = "Không thể đọc ảnh: " + err.message;
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Xóa ảnh từ filesystem
   * @param {string} filePath - File path or key
   * @returns {Promise<void>}
   */
  const deletePhoto = useCallback(async (filePath) => {
    setIsLoading(true);
    setError(null);

    try {
      if (isCapacitor()) {
        if (filePath.startsWith("file://")) {
          // Direct file path - extract relative path
          const relativePath = filePath.split("/").slice(-2).join("/");
          await Filesystem.deleteFile({
            path: relativePath,
            directory: Directory.Data,
          });
        } else {
          // Relative path
          await Filesystem.deleteFile({
            path: filePath,
            directory: Directory.Data,
          });
        }
      } else {
        // Web fallback
        localStorage.removeItem(filePath);
      }
    } catch (err) {
      const errorMessage = "Không thể xóa ảnh: " + err.message;
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Kiểm tra file có tồn tại không
   * @param {string} filePath - File path or key
   * @returns {Promise<boolean>} File exists
   */
  const fileExists = useCallback(async (filePath) => {
    try {
      if (isCapacitor()) {
        const stat = await Filesystem.stat({
          path: filePath,
          directory: Directory.Data,
        });
        return stat.type === "file";
      } else {
        return localStorage.getItem(filePath) !== null;
      }
    } catch {
      return false;
    }
  }, []);

  /**
   * Tạo thư mục photos nếu chưa tồn tại
   * @returns {Promise<void>}
   */
  const ensurePhotosDirectory = useCallback(async () => {
    if (isCapacitor()) {
      try {
        await Filesystem.mkdir({
          path: "photos",
          directory: Directory.Data,
          recursive: true,
        });
      } catch (err) {
        // Directory might already exist, ignore error
        console.log("Photos directory already exists or created");
      }
    }
  }, []);

  /**
   * Lấy thông tin về storage
   * @returns {Promise<object>} Storage info
   */
  const getStorageInfo = useCallback(async () => {
    try {
      if (isCapacitor()) {
        // Native storage info would require additional plugins
        return {
          type: "native",
          available: true,
        };
      } else {
        // Web storage info
        const used = new Blob(Object.values(localStorage)).size;
        return {
          type: "web",
          available: true,
          used: used,
          quota: 5 * 1024 * 1024, // Approximate 5MB for localStorage
        };
      }
    } catch (err) {
      return {
        type: "unknown",
        available: false,
        error: err.message,
      };
    }
  }, []);

  /**
   * Dọn dẹp storage (xóa ảnh cũ không còn metadata)
   * @param {Array} validFileNames - Danh sách file names hợp lệ
   * @returns {Promise<number>} Số file đã xóa
   */
  const cleanupOrphanedFiles = useCallback(
    async (validFileNames = []) => {
      let deletedCount = 0;

      try {
        if (isCapacitor()) {
          // List all files in photos directory
          const dirContents = await Filesystem.readdir({
            path: "photos",
            directory: Directory.Data,
          });

          for (const file of dirContents.files) {
            if (!validFileNames.includes(file.name)) {
              await deletePhoto(`photos/${file.name}`);
              deletedCount++;
            }
          }
        } else {
          // Web cleanup
          const keys = Object.keys(localStorage);
          for (const key of keys) {
            if (
              key.startsWith("photo_") &&
              !validFileNames.some((name) => key.includes(name))
            ) {
              localStorage.removeItem(key);
              deletedCount++;
            }
          }
        }
      } catch (err) {
        console.error("Cleanup error:", err);
      }

      return deletedCount;
    },
    [deletePhoto]
  );

  /**
   * Clear error state
   */
  const clearError = () => {
    setError(null);
  };

  return {
    savePhoto,
    readPhoto,
    deletePhoto,
    fileExists,
    ensurePhotosDirectory,
    getStorageInfo,
    cleanupOrphanedFiles,
    clearError,
    isLoading,
    error,
  };
};
