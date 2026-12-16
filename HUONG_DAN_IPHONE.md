# Hướng dẫn cài Hình nền Lịch Âm Đông Hồ trên iPhone 12 Pro Max

- **Ảnh thẻ kính mờ trong suốt (`1284×2778`, không chứa ảnh cá nhân):**
  `https://lich-am-gps.hoangminh-kmt.workers.dev/overlay.png`
  *(Nguồn gốc GitHub: `https://raw.githubusercontent.com/Extremer2903/lich-am-wallpaper/main/out/overlay.png`)*
- **Chi phí:** 0 đồng/tháng. Ảnh vợ anh nằm **100% cục bộ trên iPhone**, không tải lên mạng.

---

## Bước 1 — Chuẩn bị 2 album trong ứng dụng Ảnh (Photos) trên iPhone
1. Tạo album **`AnhVo`** (hoặc dùng album ảnh vợ sẵn có của anh).
2. Tạo 1 album trống tên **`LockScreen-HomNay`**.

---

## Bước 2 — Tạo Phím tắt (Shortcuts) ghép thẻ Lịch Âm tự động
Mở app **Phím tắt (Shortcuts)** → bấm **`+`** → đặt tên **`Cap Nhat Lich Am`** → thêm đúng các bước theo thứ tự sau:

### Chế độ A — Chạy ngay lập tức (TP.HCM tự cập nhật mỗi đêm 00:01)
1. **Tìm ảnh (Find Photos):**
   - Bộ lọc: **Album là `LockScreen-HomNay`**
2. **Xóa ảnh (Delete Photos):** xóa toàn bộ ảnh cũ của hôm qua trong `LockScreen-HomNay`.
3. **URL:** dán `https://lich-am-gps.hoangminh-kmt.workers.dev/overlay.png` *(tạo bước `URL` riêng để không bị dính biến `Ảnh` từ bước Xóa ảnh ở trên)*.
4. **Lấy nội dung của URL (Get Contents of URL):** tự lấy từ bước `URL` ngay phía trên.
5. **Đặt biến (Set Variable):** đặt tên biến là **`TheLich`**.
6. **Tìm ảnh (Find Photos):**
   - Bộ lọc: **Album là `AnhVo`**
   - Sắp xếp theo: **Ngẫu nhiên (Random)**
   - Bật **Giới hạn (Limit)** → chọn **`15` ảnh**.
7. **Lặp lại với từng mục (Repeat with Each)** trong kết quả bước 6:
   - **Thay đổi kích cỡ hình ảnh (Resize Image):** `Repeat Item` → để trống **Chiều rộng (Tự động)**, chỉ điền **Chiều cao = `2778`** *(giữ nguyên tỷ lệ ảnh gốc, tránh bị crop zoom cận)*.
   - **Cắt xén hình ảnh (Crop Image):** cắt kết quả bước trên về Rộng **`1284`**, Cao **`2778`**, vị trí **Giữa (Center)**.
   - **Lớp phủ hình ảnh (Overlay Image):** phủ **`TheLich`** lên ảnh vừa cắt (tắt *Hiển thị trình chỉnh sửa ảnh / Show Image Editor*, vị trí **Giữa / Center**, độ mờ **100%**).
   - **Lưu vào Album ảnh (Save to Photo Album):** lưu vào **`LockScreen-HomNay`**.
8. Kết thúc **Lặp lại (End Repeat)**.

### Chế độ B — Thời tiết đổi theo đúng vị trí GPS của iPhone (khi đi tỉnh / du lịch)
Chỉ cần chèn thêm 3 bước vào **đầu** Phím tắt ở trên (sau khi gắn 2 secret `GH_PAT` và `API_KEY` trên Cloudflare Worker `lich-am-gps`):
1. **Lấy vị trí hiện tại (Get Current Location)**.
2. **Lấy nội dung của URL:**
   `https://lich-am-gps.hoangminh-kmt.workers.dev/refresh?lat=<Latitude>&lon=<Longitude>&city=<City>&k=<API_KEY>`
3. **Đợi (Wait):** `25` giây (để GitHub Actions render xong ảnh mới đúng thời tiết tại tọa độ GPS đó), rồi chạy tiếp từ Bước 1 của Chế độ A.

---

## Bước 3 — Hẹn giờ tự chạy mỗi đêm 00:05
1. Trong app **Phím tắt**, chuyển sang tab **Tự động hóa (Automation)** → bấm **`+`**.
2. Chọn **Thời gian trong ngày (Time of Day)** → đặt **`00:05`** → lặp lại **Hằng ngày (Daily)**.
3. Chọn **Chạy ngay lập tức (Run Immediately)** (tắt *Thông báo khi chạy*).
4. Chọn chạy Phím tắt **`Cap Nhat Lich Am`**.

---

## Bước 4 — Cài Màn hình khóa Xáo trộn ảnh (Photo Shuffle)
1. Nhấn giữ Màn hình khóa → **`+`** → chọn **Xáo trộn ảnh (Photo Shuffle)**.
2. Chọn **Album** → chọn **`LockScreen-HomNay`**.
3. Tần suất xáo trộn (Shuffle Frequency): chọn **Khi khóa (On Lock)** hoặc **Khi chạm (On Tap)**.
4. Bấm **Thêm (Add)** → **Đặt làm cặp hình nền** (hoặc chỉ Màn hình khóa).

> **Mẹo nhỏ:** Chạy thử Phím tắt `Cap Nhat Lich Am` bằng tay 1 lần trước khi làm Bước 4 để album `LockScreen-HomNay` có sẵn 15 ảnh đầu tiên.
