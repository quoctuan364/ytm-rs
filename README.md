# ytm-rs cho người dùng OBS trên Windows

Bản phát triển từ [ytm-rs v0.4.0 của grapedjuice](https://github.com/grapedjuice/ytm-rs/releases/tag/v0.4.0). Tiện ích OBS đọc tên bài và nghệ sĩ từ trình phát qua WebSocket trên máy. Khi đổi bài, tên bài trên livestream đổi theo. Khi tạm dừng, dòng chữ có thêm “Tạm dừng”. Khi trình phát ngắt kết nối, tiện ích xóa dòng chữ và chờ kết nối lại.

## Cài và chạy

1. Dùng Windows 10/11 x64 hoặc ARM64 và Node.js từ 22.4 trở lên.
2. Tại thư mục repo, chạy lệnh sau trong PowerShell.

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File .\obs\install.ps1
   ```

3. Mở **ytm-rs OBS** trong menu Start. Lần đầu, bật **Cài đặt → Kết nối → Stream Deck** trong trình phát. Giữ cửa sổ tiện ích mở trong lúc livestream.
4. Trong OBS Studio, thêm nguồn **Text (GDI+)**, bật **Read from file** và chọn tệp `now-playing.txt` theo đường dẫn hiện trong cửa sổ tiện ích. Phát nhạc, chuyển bài và nhấn tạm dừng để xem dòng chữ thay đổi.

Trình cài tải bản portable chính thức v0.4.0, kiểm tra SHA-256 và đặt vào `%LOCALAPPDATA%\ytm-rs-OBS\player`. Phần bổ sung của fork nằm trong `obs/` và chạy bằng Node.js. Tiện ích chỉ đọc trạng thái phát, ghi tiêu đề vào `%LOCALAPPDATA%\ytm-rs-OBS\overlay\now-playing.txt` và kết nối lại sau hai giây nếu trình phát đóng. Nhấn Ctrl+C trong cửa sổ tiện ích để kết thúc phiên.

## Phát triển

Chạy `node --test obs/bridge.test.mjs` để kiểm tra nội dung hiển thị, Unicode và việc cập nhật tệp. Với trình phát đang mở, dùng `node obs/bridge.mjs` để chạy trực tiếp phiên bản đang sửa.

Xem [README của dự án gốc](README.upstream.md) để biết tính năng của trình phát và cách biên dịch phần Rust. Mã nguồn được phân phối theo [GPL-3.0](LICENSE).
