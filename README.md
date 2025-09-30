# 📷 Photo Journal Mini

Ứng dụng nhật ký ảnh nhỏ gọn được xây dựng với React + Vite + Capacitor, cho phép chụp ảnh, lưu trữ cục bộ và quản lý album ảnh cá nhân.

## ✨ Tính năng chính

- 📸 **Chụp ảnh**: Sử dụng camera thiết bị hoặc chọn từ thư viện
- 📝 **Thêm tiêu đề**: Gán tên mô tả cho mỗi ảnh
- 💾 **Lưu trữ cục bộ**: Ảnh và metadata được lưu trực tiếp trên thiết bị
- 🖼️ **Gallery**: Hiển thị album với chế độ lưới và danh sách
- 🔍 **Tìm kiếm**: Tìm ảnh theo tiêu đề
- ✏️ **Chỉnh sửa**: Sửa tiêu đề ảnh, xóa ảnh
- 📤 **Chia sẻ**: Chia sẻ ảnh qua các ứng dụng khác
- 📊 **Thống kê**: Xem số lượng ảnh theo thời gian
- 🌐 **Cross-platform**: Chạy trên web, Android và iOS

## 🛠️ Công nghệ sử dụng

### Frontend

- **React 18.2.0** - UI framework
- **Vite 5.0.0** - Build tool và dev server
- **React Router DOM 6.20.0** - Routing
- **Lucide React 0.446.0** - Icons

### Mobile Framework

- **Capacitor 6.0.0** - Cross-platform mobile development

### Capacitor Plugins

- `@capacitor/camera` - Camera và photo library access
- `@capacitor/filesystem` - File storage management
- `@capacitor/preferences` - Metadata storage
- `@capacitor/share` - Photo sharing functionality

## 📁 Cấu trúc project

```
photo-journal-mini/
├── public/
│   └── index.html
├── src/
│   ├── assets/                    # Icons, placeholder images
│   ├── components/
│   │   ├── CameraButton.jsx       # Nút chụp ảnh với menu
│   │   ├── PhotoCard.jsx          # Card hiển thị ảnh trong gallery
│   │   └── PhotoDetail.jsx        # Modal xem chi tiết ảnh
│   ├── hooks/
│   │   ├── useCamera.js           # Hook quản lý camera
│   │   ├── useStorage.js          # Hook quản lý file storage
│   │   └── usePreferences.js      # Hook quản lý metadata
│   ├── pages/
│   │   ├── Gallery.jsx            # Trang gallery chính
│   │   └── AddPhoto.jsx           # Trang thêm ảnh mới
│   ├── utils/
│   │   └── helpers.js             # Utility functions
│   ├── App.jsx                    # Main app với routing
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles
├── capacitor.config.ts            # Capacitor configuration
├── vite.config.js                # Vite configuration
└── package.json
```

## 🚀 Cài đặt và chạy

### Prerequisites

- Node.js 18+
- npm hoặc yarn
- Android Studio (cho Android)
- Xcode (cho iOS - chỉ trên macOS)

### 1. Clone và cài đặt dependencies

```bash
cd photo-journal-mini
npm install
```

### 2. Chạy trên web (development)

```bash
npm run dev
```

Ứng dụng sẽ chạy tại `http://localhost:3000`

### 3. Build cho production

```bash
npm run build
npm run preview
```

### 4. Chạy trên Android

```bash

# Hoặc thủ công
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

### 5. Chạy trên iOS

```bash
# Build và setup iOS (một lần duy nhất)
npm run ios

# Hoặc thủ công
npm run build
npx cap add ios
npx cap sync ios
npx cap open ios
```

Trong Xcode:

1. Connect iOS device hoặc start simulator
2. Setup signing certificate
3. Click "Run" để build và install app

## 📱 Hướng dẫn sử dụng

### Trên Web Browser

1. Mở ứng dụng tại `http://localhost:3000`
2. Click nút "+" ở góc dưới phải
3. Chọn "📷 Chụp ảnh" hoặc "🖼️ Chọn từ thư viện"
4. Nhập tiêu đề cho ảnh và click "Lưu ảnh"
5. Xem ảnh trong gallery, click để xem chi tiết

### Trên Mobile (Android/iOS)

1. npm run dev -- --host
2. Cấp quyền truy cập camera và storage khi được yêu cầu
3. Sử dụng tương tự như web với đầy đủ tính năng native

### Các tính năng chính

#### 📸 Chụp ảnh

- **Web**: Sử dụng getUserMedia API để access camera trực tiếp
- **Mobile**: Native camera với quality cao và auto-correction
- **Fallback**: File input nếu camera không khả dụng

#### 🖼️ Gallery

- **Chế độ xem**: Grid (lưới) hoặc List (danh sách)
- **Tìm kiếm**: Gõ trong search box để tìm theo tiêu đề
- **Sắp xếp**: Theo ngày (mới/cũ) hoặc tên (A-Z/Z-A)
- **Thống kê**: Xem số ảnh hôm nay, tuần này, tháng này

#### ✏️ Quản lý ảnh

- **Xem chi tiết**: Click vào ảnh để xem full size
- **Sửa tiêu đề**: Click icon Edit trong chi tiết ảnh
- **Xóa ảnh**: Click nút Xóa (xóa cả file và metadata)
- **Chia sẻ**: Native share trên mobile, download trên web

## 🔧 Cấu hình

### Camera Settings

Tùy chỉnh trong `src/hooks/useCamera.js`:

```javascript
const cameraOptions = {
  quality: 90, // Chất lượng ảnh (0-100)
  allowEditing: false, // Cho phép edit cơ bản
  width: 1200, // Chiều rộng tối đa
  height: 1200, // Chiều cao tối đa
  correctOrientation: true, // Tự động xoay ảnh
};
```

### Storage Configuration

File được lưu tại:

- **Android**: `{AppData}/photos/`
- **iOS**: `{Documents}/photos/`
- **Web**: `localStorage` với prefix `photo_`

### Theme Customization

Thay đổi màu sắc trong `src/index.css`:

```css
:root {
  --primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --card-background: rgba(255, 255, 255, 0.15);
  --glass-border: rgba(255, 255, 255, 0.2);
}
```

## 🐛 Troubleshooting

### Camera không hoạt động

- **Web**: Kiểm tra quyền camera trong browser
- **Mobile**: Cấp quyền camera trong Settings > Apps > Photo Journal

### Ảnh không tải được

- Restart app để reload storage
- Kiểm tra dung lượng thiết bị
- Xóa cache browser (web)

### Build errors

```bash
# Clear cache và reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Android deployment issues

- Đảm bảo Android SDK và tools được cài đặt
- Enable USB Debugging trên device
- Check USB connection và driver

### iOS deployment issues

- Đảm bảo có Apple Developer account
- Setup code signing trong Xcode
- Update iOS deployment target nếu cần

## 📖 API Reference

### Custom Hooks

#### `useCamera()`

```javascript
const {
  takePhoto, // Chụp ảnh từ camera
  pickFromGallery, // Chọn từ thư viện
  isLoading, // Trạng thái loading
  error, // Lỗi nếu có
  clearError, // Xóa lỗi
} = useCamera();
```

#### `useStorage()`

```javascript
const {
  savePhoto, // Lưu ảnh: (base64, fileName) => Promise<path>
  readPhoto, // Đọc ảnh: (filePath) => Promise<dataUrl>
  deletePhoto, // Xóa ảnh: (filePath) => Promise<void>
  fileExists, // Kiểm tra file: (filePath) => Promise<boolean>
  isLoading,
  error,
} = useStorage();
```

#### `usePreferences()`

```javascript
const {
  photos, // Danh sách ảnh
  addPhoto, // Thêm ảnh mới
  updatePhoto, // Cập nhật ảnh
  deletePhoto, // Xóa ảnh
  searchPhotos, // Tìm kiếm
  getPhotoStats, // Thống kê
  isLoading,
  error,
} = usePreferences();
```

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch: `git checkout -b feature/AmazingFeature`
3. Commit changes: `git commit -m 'Add some AmazingFeature'`
4. Push to branch: `git push origin feature/AmazingFeature`
5. Tạo Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🙋‍♂️ Support

- 📧 Email: support@photojournal.com
- 🐛 Issues: [GitHub Issues](https://github.com/username/photo-journal-mini/issues)
- 📖 Docs: [Documentation](https://github.com/username/photo-journal-mini/wiki)

## 🎯 Roadmap

- [ ] 🌙 Dark/Light theme toggle
- [ ] 📱 PWA features (offline support)
- [ ] ☁️ Cloud backup integration
- [ ] 🏷️ Tags và categories
- [ ] 📊 Advanced analytics
- [ ] 🔄 Import/Export functionality
- [ ] 🎨 Photo filters và editing
- [ ] 📍 Location metadata
- [ ] 🔐 Password protection

---

**Made with ❤️ using React + Vite + Capacitor**
