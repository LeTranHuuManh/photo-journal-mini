import { useState } from "react";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { isCapacitor } from "../utils/helpers";

/**
 * Custom hook để xử lý camera functionality
 */
export const useCamera = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fallback file input khi camera native không hoạt động
   */
  const fallbackFileInput = () => {
    return new Promise((resolve, reject) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.capture = "environment"; // Ưu tiên camera sau

      input.onchange = (event) => {
        const file = event.target.files[0];
        if (!file) {
          reject(new Error("Không có file nào được chọn"));
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result;
          const base64String = base64.split(",")[1];
          resolve({
            base64String,
            format: file.type.split("/")[1] || "jpeg",
            webPath: base64,
          });
        };
        reader.onerror = () => reject(new Error("Không thể đọc file"));
        reader.readAsDataURL(file);
      };

      // Trigger file picker
      input.click();
    });
  };

  /**
   * Chụp ảnh từ camera
   * @returns {Promise<object>} Photo data
   */
  const takePhoto = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (isCapacitor()) {
        // Native camera với xử lý lỗi tốt hơn
        try {
          console.log("Requesting camera permissions...");
          const permissions = await Camera.requestPermissions();
          console.log("Camera permissions:", permissions);

          if (permissions.camera === "denied") {
            throw new Error(
              "Bạn đã từ chối quyền camera. Vui lòng vào Settings để bật camera cho ứng dụng."
            );
          }

          if (permissions.camera !== "granted") {
            throw new Error("Cần cấp quyền camera để chụp ảnh");
          }

          console.log("Taking photo with Capacitor Camera...");
          const image = await Camera.getPhoto({
            quality: 90,
            allowEditing: false,
            resultType: CameraResultType.Base64,
            source: CameraSource.Camera,
            saveToGallery: false,
            correctOrientation: true,
            width: 1200,
            height: 1200,
          });

          console.log("Photo taken successfully:", !!image);
          if (!image || !image.base64String) {
            throw new Error("Không thể chụp ảnh. Vui lòng thử lại.");
          }

          return {
            base64String: image.base64String,
            format: image.format || "jpeg",
            webPath: image.webPath,
          };
        } catch (capacitorError) {
          console.error("Capacitor camera error:", capacitorError);
          // Fallback to file input nếu camera native lỗi
          console.log("Falling back to file input...");
          return await fallbackFileInput();
        }
      } else {
        // Web fallback - getUserMedia
        console.log("Using web camera fallback...");
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          return new Promise((resolve, reject) => {
            navigator.mediaDevices
              .getUserMedia({
                video: {
                  facingMode: "environment",
                  width: { ideal: 1200 },
                  height: { ideal: 1200 },
                },
              })
              .then((stream) => {
                // Create video element
                const video = document.createElement("video");
                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                // Create UI
                const overlay = document.createElement("div");
                overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                background: rgba(0,0,0,0.9);
                z-index: 10000;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
              `;

                video.style.cssText = `
                max-width: 90vw;
                max-height: 70vh;
                border-radius: 12px;
              `;

                const buttonContainer = document.createElement("div");
                buttonContainer.style.cssText = `
                margin-top: 20px;
                display: flex;
                gap: 20px;
              `;

                const captureBtn = document.createElement("button");
                captureBtn.textContent = "📷 Chụp ảnh";
                captureBtn.style.cssText = `
                padding: 12px 24px;
                background: #667eea;
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 16px;
                cursor: pointer;
              `;

                const cancelBtn = document.createElement("button");
                cancelBtn.textContent = "❌ Hủy";
                cancelBtn.style.cssText = `
                padding: 12px 24px;
                background: #666;
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 16px;
                cursor: pointer;
              `;

                buttonContainer.appendChild(captureBtn);
                buttonContainer.appendChild(cancelBtn);
                overlay.appendChild(video);
                overlay.appendChild(buttonContainer);
                document.body.appendChild(overlay);

                video.srcObject = stream;
                video.autoplay = true;
                video.playsInline = true;

                const cleanup = () => {
                  stream.getTracks().forEach((track) => track.stop());
                  document.body.removeChild(overlay);
                };

                captureBtn.onclick = () => {
                  canvas.width = video.videoWidth;
                  canvas.height = video.videoHeight;
                  context.drawImage(video, 0, 0);

                  const base64 = canvas.toDataURL("image/jpeg", 0.9);
                  const base64String = base64.split(",")[1];

                  cleanup();
                  resolve({
                    base64String,
                    format: "jpeg",
                    webPath: base64,
                  });
                };

                cancelBtn.onclick = () => {
                  cleanup();
                  reject(new Error("Đã hủy chụp ảnh"));
                };
              })
              .catch(() => {
                // Fallback to file input nếu getUserMedia failed
                console.log("getUserMedia failed, using file input...");
                fallbackFileInput().then(resolve).catch(reject);
              });
          });
        } else {
          // Không hỗ trợ getUserMedia, dùng file input
          console.log("getUserMedia not supported, using file input...");
          return await fallbackFileInput();
        }
      }
    } catch (err) {
      console.error("Camera error:", err);
      const errorMessage = err.message || "Có lỗi xảy ra khi chụp ảnh";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Chọn ảnh từ thư viện
   * @returns {Promise<object>} Photo data
   */
  const pickFromGallery = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (isCapacitor()) {
        // Native gallery
        try {
          console.log("Requesting gallery permissions...");
          const permissions = await Camera.requestPermissions();
          console.log("Gallery permissions:", permissions);

          if (permissions.photos === "denied") {
            throw new Error(
              "Bạn đã từ chối quyền truy cập thư viện ảnh. Vui lòng vào Settings để bật quyền."
            );
          }

          console.log("Opening gallery with Capacitor...");
          const image = await Camera.getPhoto({
            quality: 90,
            allowEditing: false,
            resultType: CameraResultType.Base64,
            source: CameraSource.Photos,
            correctOrientation: true,
            width: 1200,
            height: 1200,
          });

          console.log("Gallery photo selected:", !!image);
          if (!image || !image.base64String) {
            throw new Error("Không thể chọn ảnh từ thư viện");
          }

          return {
            base64String: image.base64String,
            format: image.format || "jpeg",
            webPath: image.webPath,
          };
        } catch (capacitorError) {
          console.error("Capacitor gallery error:", capacitorError);
          // Fallback to file input
          console.log("Falling back to file input for gallery...");
          return await fallbackFileInput();
        }
      } else {
        // Web fallback - file input
        console.log("Using web file input for gallery...");
        return await fallbackFileInput();
      }
    } catch (err) {
      console.error("Gallery error:", err);
      const errorMessage = err.message || "Có lỗi xảy ra khi chọn ảnh";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Kiểm tra quyền camera
   * @returns {Promise<object>} Permission status
   */
  const checkPermissions = async () => {
    try {
      if (isCapacitor()) {
        return await Camera.checkPermissions();
      } else {
        // Web - kiểm tra getUserMedia
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          return { camera: "granted", photos: "granted" };
        } else {
          return { camera: "denied", photos: "granted" };
        }
      }
    } catch (err) {
      console.error("Check permissions error:", err);
      return { camera: "denied", photos: "denied" };
    }
  };

  /**
   * Yêu cầu quyền camera
   * @returns {Promise<object>} Permission status
   */
  const requestPermissions = async () => {
    try {
      if (isCapacitor()) {
        return await Camera.requestPermissions();
      } else {
        // Web - thử getUserMedia để trigger permission
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
          });
          stream.getTracks().forEach((track) => track.stop());
          return { camera: "granted", photos: "granted" };
        } catch {
          return { camera: "denied", photos: "granted" };
        }
      }
    } catch (err) {
      console.error("Request permissions error:", err);
      return { camera: "denied", photos: "denied" };
    }
  };

  return {
    takePhoto,
    pickFromGallery,
    checkPermissions,
    requestPermissions,
    isLoading,
    error,
    clearError: () => setError(null),
  };
};
