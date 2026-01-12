# HRMS - Hệ thống Quản lý chấm công

Hệ thống quản lý chấm công được xây dựng bằng Angular 20, PrimeNG và Tailwind CSS.

**Tác giả:** Hoa Phạm

---

## 📋 Mục lục

1. [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
2. [Cài đặt Project](#cài-đặt-project)
3. [Cấu hình môi trường](#cấu-hình-môi-trường)
4. [Chạy Development Server](#chạy-development-server)
5. [Build Production](#build-production)
6. [Deploy lên IIS](#deploy-lên-iis)
7. [Cấu trúc Project](#cấu-trúc-project)
8. [Troubleshooting](#troubleshooting)

---

## 🖥️ Yêu cầu hệ thống

### Phần mềm cần cài đặt:

1. **Node.js** (phiên bản 18.x trở lên)
   - Tải về: https://nodejs.org/
   - Kiểm tra cài đặt: `node --version` và `npm --version`

2. **Git** (để clone project)
   - Tải về: https://git-scm.com/
   - Kiểm tra: `git --version`

3. **Visual Studio Code** (khuyến nghị) hoặc IDE khác
   - Tải về: https://code.visualstudio.com/

4. **IIS** (Internet Information Services) - chỉ cần khi deploy
   - Cài đặt qua Windows Features hoặc Windows Server Manager

---

## 📥 Cài đặt Project

### Bước 1: Clone project

Mở Terminal/Command Prompt và chạy:

```bash
git clone <url-repository-của-bạn>
cd sakai-ng-master
```

**Lưu ý:** Thay `<url-repository-của-bạn>` bằng URL thực tế của repository.

### Bước 2: Cài đặt dependencies

```bash
npm install
```

**Giải thích:** Lệnh này sẽ tải về tất cả các thư viện cần thiết (Angular, PrimeNG, Tailwind CSS, v.v.) vào thư mục `node_modules`.

**Thời gian:** Có thể mất 5-10 phút tùy tốc độ internet.

### Bước 3: Kiểm tra cài đặt

```bash
npm run start
```

Nếu không có lỗi, trình duyệt sẽ tự động mở tại `http://localhost:4200`.

**Nhấn `Ctrl + C` để dừng server.**

---

## ⚙️ Cấu hình môi trường

### File cấu hình API

Project có 2 file cấu hình môi trường:

1. **`src/environments/environment.ts`** - Dùng cho development
2. **`src/environments/environment.prod.ts`** - Dùng cho production

### Cấu hình API URL

Mở file `src/environments/environment.ts`:

```typescript
export const environment = {
    production: false,
    apiUrl: 'http://localhost:8080/api', // ⬅️ Thay đổi URL này theo backend của bạn
    apiTimeout: 30000,
    enableLogging: true
};
```

**Thay đổi `apiUrl`** thành URL backend thực tế của bạn.

**Ví dụ:**
- Backend local: `http://localhost:8080/api`
- Backend server: `http://192.168.1.100:8080/api`
- Backend production: `https://api.yourdomain.com/api`

### Cấu hình Production

Mở file `src/environments/environment.prod.ts`:

```typescript
export const environment = {
    production: true,
    apiUrl: 'https://your-production-api.com/api', // ⬅️ Thay đổi URL này
    apiTimeout: 30000,
    enableLogging: false
};
```

---

## 🚀 Chạy Development Server

### Khởi động server development

```bash
npm run start
```

Hoặc:

```bash
ng serve
```

**Kết quả:**
- Server chạy tại: `http://localhost:4200`
- Tự động mở trình duyệt
- Tự động reload khi code thay đổi (Hot Reload)

### Các tùy chọn khác:

**Chạy trên port khác:**
```bash
ng serve --port 4201
```

**Chạy với hostname:**
```bash
ng serve --host 0.0.0.0
```

**Chạy và mở trình duyệt tự động:**
```bash
ng serve --open
```

---

## 🏗️ Build Production

### Bước 1: Build project

```bash
npm run build
```

Hoặc:

```bash
ng build --configuration production
```

**Kết quả:**
- Tạo thư mục `dist/sakai-ng/browser/` chứa các file đã build
- Các file đã được tối ưu hóa (minify, uglify, tree-shaking)

### Bước 2: Kiểm tra kết quả

Sau khi build xong, kiểm tra thư mục:

```
dist/
└── sakai-ng/
    └── browser/
        ├── index.html
        ├── main-xxxxx.js
        ├── polyfills-xxxxx.js
        ├── styles-xxxxx.css
        └── assets/
```

**Lưu ý:** Các file có tên với hash (xxxxx) để cache busting.

---

## 🌐 Deploy lên IIS

### Bước 1: Chuẩn bị file build

1. Build project (đã hướng dẫn ở trên)
2. Copy toàn bộ nội dung trong thư mục `dist/sakai-ng/browser/` vào một thư mục mới (ví dụ: `C:\inetpub\wwwroot\hrms`)

### Bước 2: Cài đặt URL Rewrite Module cho IIS

**Quan trọng:** Angular là Single Page Application (SPA), cần URL Rewrite để xử lý routing.

1. Tải **IIS URL Rewrite Module 2.1**:
   - Link: https://www.iis.net/downloads/microsoft/url-rewrite
   - Hoặc tìm kiếm "IIS URL Rewrite Module 2.1 download"

2. Cài đặt file `.msi` đã tải về

### Bước 3: Tạo Website trên IIS

1. Mở **IIS Manager** (gõ `inetmgr` trong Run hoặc tìm trong Start Menu)

2. Click chuột phải vào **Sites** → **Add Website**

3. Điền thông tin:
   - **Site name:** `HRMS` (hoặc tên bạn muốn)
   - **Application pool:** Chọn hoặc tạo mới (khuyến nghị: .NET CLR Version = "No Managed Code")
   - **Physical path:** Chọn thư mục chứa file build (ví dụ: `C:\inetpub\wwwroot\hrms`)
   - **Binding:**
     - Type: `http`
     - IP address: `All Unassigned` hoặc IP cụ thể
     - Port: `80` (hoặc port khác, ví dụ: `8080`)
     - Host name: (để trống hoặc nhập domain)

4. Click **OK**

### Bước 4: Cấu hình URL Rewrite

1. Trong IIS Manager, chọn website vừa tạo

2. Double-click vào **URL Rewrite**

3. Click **Add Rule** ở panel bên phải

4. Chọn **Blank Rule**

5. Điền thông tin:
   - **Name:** `Angular Routes`
   - **Requested URL:** Matches the Pattern
   - **Using:** Regular Expressions
   - **Pattern:** `.*`
   - **Conditions:**
     - Click **Add**
     - Condition input: `{REQUEST_FILENAME}`
     - Check: `Is not a file`
     - Click **Add** lần nữa
     - Condition input: `{REQUEST_FILENAME}`
     - Check: `Is not a directory`
   - **Action:**
     - Action type: `Rewrite`
     - Rewrite URL: `/index.html`

6. Click **Apply** ở panel bên phải

**Hoặc tạo file `web.config` tự động:**

Tạo file `web.config` trong thư mục `dist/sakai-ng/browser/` với nội dung:

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="Angular Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>
    <staticContent>
      <mimeMap fileExtension=".json" mimeType="application/json" />
      <mimeMap fileExtension=".woff" mimeType="application/font-woff" />
      <mimeMap fileExtension=".woff2" mimeType="application/font-woff2" />
    </staticContent>
  </system.webServer>
</configuration>
```

### Bước 5: Cấu hình MIME Types (nếu cần)

Nếu gặp lỗi khi load fonts hoặc assets:

1. Chọn website trong IIS Manager
2. Double-click **MIME Types**
3. Thêm các MIME types sau (nếu chưa có):
   - Extension: `.woff`, MIME type: `application/font-woff`
   - Extension: `.woff2`, MIME type: `application/font-woff2`
   - Extension: `.json`, MIME type: `application/json`

### Bước 6: Kiểm tra quyền truy cập

1. Click chuột phải vào website → **Edit Permissions**
2. Tab **Security** → Click **Edit**
3. Thêm **IIS_IUSRS** với quyền **Read & Execute**
4. Click **OK**

### Bước 7: Test website

Mở trình duyệt và truy cập:
- `http://localhost` (nếu dùng port 80)
- `http://localhost:8080` (nếu dùng port 8080)
- `http://your-server-ip` (từ máy khác trong mạng)

---

## 📁 Cấu trúc Project

```
sakai-ng-master/
├── src/
│   ├── app/
│   │   ├── core/              # Core services, guards, interceptors
│   │   ├── layout/            # Layout components (menu, topbar, sidebar)
│   │   └── pages/             # Các trang chính
│   │       ├── auth/          # Đăng nhập, đăng xuất
│   │       ├── hrms/          # Module HRMS chính
│   │       │   ├── components/
│   │       │   │   ├── admin-dashboard/      # Dashboard admin
│   │       │   │   ├── employee-dashboard/   # Dashboard nhân viên
│   │       │   │   ├── timekeeping/           # Chấm công
│   │       │   │   ├── leave-request/         # Nghỉ phép
│   │       │   │   └── ...
│   │       │   └── services/  # API services
│   │       └── ...
│   ├── assets/                # Images, styles, fonts
│   ├── environments/          # Environment configs
│   └── index.html            # Entry point
├── angular.json              # Angular configuration
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript configuration
└── README.md                 # File này
```

---

## 🔧 Troubleshooting

### Lỗi: `npm install` bị lỗi

**Nguyên nhân:** Node.js version không đúng hoặc network issue.

**Giải pháp:**
1. Kiểm tra Node.js version: `node --version` (cần >= 18.x)
2. Xóa `node_modules` và `package-lock.json`:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```
3. Nếu dùng npm chậm, thử dùng yarn:
   ```bash
   npm install -g yarn
   yarn install
   ```

### Lỗi: `ng serve` không chạy được

**Nguyên nhân:** Angular CLI chưa được cài đặt global.

**Giải pháp:**
```bash
npm install -g @angular/cli
```

### Lỗi: CORS khi gọi API

**Nguyên nhân:** Backend chưa cấu hình CORS cho frontend domain.

**Giải pháp:** Cấu hình CORS ở backend để cho phép domain frontend.

### Lỗi: 404 khi refresh trang trên IIS

**Nguyên nhân:** URL Rewrite chưa được cấu hình đúng.

**Giải pháp:** Kiểm tra lại file `web.config` hoặc cấu hình URL Rewrite trong IIS Manager (xem Bước 4 ở phần Deploy).

### Lỗi: Fonts không load được trên IIS

**Nguyên nhân:** MIME types chưa được cấu hình.

**Giải pháp:** Thêm MIME types cho `.woff` và `.woff2` (xem Bước 5 ở phần Deploy).

### Lỗi: Build production bị lỗi

**Nguyên nhân:** Có thể do memory limit hoặc TypeScript errors.

**Giải pháp:**
1. Tăng memory cho Node.js:
   ```bash
   set NODE_OPTIONS=--max_old_space_size=4096
   npm run build
   ```
2. Kiểm tra lỗi TypeScript:
   ```bash
   ng build --configuration production --verbose
   ```

### Lỗi: Không kết nối được API

**Nguyên nhân:** URL API trong `environment.ts` sai hoặc backend chưa chạy.

**Giải pháp:**
1. Kiểm tra URL trong `src/environments/environment.ts`
2. Kiểm tra backend có đang chạy không
3. Kiểm tra firewall/network

---

## 📝 Scripts có sẵn

| Script | Mô tả |
|--------|-------|
| `npm run start` | Chạy development server |
| `npm run build` | Build production |
| `npm run watch` | Build và watch changes |
| `npm run format` | Format code với Prettier |
| `npm run test` | Chạy unit tests |

---

## 🔗 Tài liệu tham khảo

- **Angular:** https://angular.dev
- **PrimeNG:** https://primeng.org
- **Tailwind CSS:** https://tailwindcss.com
- **IIS URL Rewrite:** https://www.iis.net/downloads/microsoft/url-rewrite

---

## 📧 Liên hệ

Nếu gặp vấn đề, vui lòng liên hệ:
- **Tác giả:** Hoa Phạm
- **Email:** [email của bạn]

---

## 📄 License

[Thêm thông tin license nếu có]

---

**Chúc bạn thành công! 🎉**
