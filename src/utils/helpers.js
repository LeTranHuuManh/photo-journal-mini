import { Capacitor } from "@capacitor/core";

/**
 * Tạo ID duy nhất cho ảnh
 * @returns {string} Unique ID
 */
export const generatePhotoId = () => {
  return `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Format ngày tháng hiển thị
 * @param {Date|string} date - Ngày cần format
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
  const d = new Date(date);
  const now = new Date();
  const diffTime = Math.abs(now - d);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return "Hôm nay";
  } else if (diffDays === 2) {
    return "Hôm qua";
  } else if (diffDays <= 7) {
    return `${diffDays - 1} ngày trước`;
  } else {
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
};

/**
 * Format thời gian chi tiết
 * @param {Date|string} date - Ngày cần format
 * @returns {string} Detailed time string
 */
export const formatDateTime = (date) => {
  const d = new Date(date);
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Validate title input
 * @param {string} title - Tiêu đề cần validate
 * @returns {object} Validation result
 */
export const validateTitle = (title) => {
  if (!title || title.trim().length === 0) {
    return {
      isValid: false,
      error: "Tiêu đề không được để trống",
    };
  }

  if (title.trim().length > 100) {
    return {
      isValid: false,
      error: "Tiêu đề không được quá 100 ký tự",
    };
  }

  return {
    isValid: true,
    error: null,
  };
};

/**
 * Tạo tên file cho ảnh
 * @param {string} id - Photo ID
 * @param {string} extension - File extension (jpg, png, etc.)
 * @returns {string} Filename
 */
export const createPhotoFileName = (id, extension = "jpg") => {
  return `${id}.${extension}`;
};

/**
 * Get file extension from base64 data
 * @param {string} base64 - Base64 string
 * @returns {string} File extension
 */
export const getFileExtensionFromBase64 = (base64) => {
  if (base64.startsWith("data:image/")) {
    const match = base64.match(/data:image\/([^;]+)/);
    return match ? match[1] : "jpg";
  }
  return "jpg";
};

/**
 * Convert base64 to blob
 * @param {string} base64 - Base64 string
 * @param {string} contentType - MIME type
 * @returns {Blob} Blob object
 */
export const base64ToBlob = (base64, contentType = "image/jpeg") => {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: contentType });
};

/**
 * Kiểm tra xem có chạy trong Capacitor không
 * @returns {boolean} True if running in Capacitor
 */
export const isCapacitor = () => {
  return Capacitor.isNativePlatform();
};

/**
 * Kiểm tra xem có chạy trên mobile không
 * @returns {boolean} True if mobile device
 */
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

/**
 * Tạo URL tạm thời cho ảnh
 * @param {string} base64 - Base64 image data
 * @param {string} type - MIME type
 * @returns {string} Object URL
 */
export const createImageUrl = (base64, type = "image/jpeg") => {
  const blob = base64ToBlob(base64, type);
  return URL.createObjectURL(blob);
};

/**
 * Cleanup object URL
 * @param {string} url - Object URL to cleanup
 */
export const cleanupImageUrl = (url) => {
  if (url && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
};

/**
 * Compress image quality
 * @param {string} base64 - Original base64
 * @param {number} quality - Quality (0-1)
 * @returns {Promise<string>} Compressed base64
 */
export const compressImage = (base64, quality = 0.8) => {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions (max 1200px)
      const maxSize = 1200;
      let { width, height } = img;

      if (width > height && width > maxSize) {
        height = (height * maxSize) / width;
        width = maxSize;
      } else if (height > maxSize) {
        width = (width * maxSize) / height;
        height = maxSize;
      }

      canvas.width = width;
      canvas.height = height;

      ctx.drawImage(img, 0, 0, width, height);
      const compressedBase64 = canvas.toDataURL("image/jpeg", quality);
      resolve(compressedBase64.split(",")[1]); // Remove data:image/jpeg;base64, prefix
    };

    img.src = `data:image/jpeg;base64,${base64}`;
  });
};

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
