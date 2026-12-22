AN NHIÊN — CHỢ ĐÊM v0.5.4 | PHỐI ĐỒ TỰ DO 2D (48 MÓN)
==========================================
Cách chạy: Giải nén và mở index.html trong Chrome, Edge hoặc Firefox.
Game chạy offline; giữ CSS, JS và Assets cùng thư mục index.html.
Trên điện thoại có thể host thư mục game trên web.

Phòng thử đồ:
- Chọn riêng một áo, một quần/chân váy, và áo khoác tùy ý.
- Chọn lại áo khoác hoặc bấm Cởi áo khoác để bỏ lớp ngoài.
- Đầm liền thay phần áo + quần/váy; vẫn có thể thêm áo khoác.
  Cởi đầm sẽ trả lại áo và quần/váy đã chọn trước đó.
- Hoodie kéo khóa che áo bên trong, không xóa áo đã chọn.
- 48 sản phẩm (9 áo, 10 quần/váy, 7 áo khoác, 6 đầm, 4 giày, 4 túi xách, 4 phụ kiện, 4 kiểu tóc);
  hơn 480.000 tổ hợp phối đồ tự do, một số trông giống nhau nếu hoodie
  che áo trong. Tất cả được dựng tại thời điểm người chơi chọn món.
- Thử đồ miễn phí, kể cả chưa nhập hàng. Trưng bày cần đủ tồn kho;
  xác nhận trước khi thay các mẫu trên giá. Nếu số món vượt sức chứa giá, game báo rõ thay vì tự bỏ bớt. Giá bán lẻ hiển thị tổng.
- Nút Xem khi mặc từ chợ sỉ đưa trực tiếp món đó vào phòng thử.
- Bộ phối lưu cùng tiến trình kinh doanh. Khi chạy cùng URL cũ,
  save v0.1/v0.2 có thể tiếp tục; trạng thái phối cũ được chuẩn hóa.
  Khi mở index.html từ thư mục khác, vùng lưu tùy trình duyệt.

Kỹ thuật đồ họa:
- Tất cả 54 lớp WebP chuyên dụng trong Assets/fitting dùng chung
  tọa độ 384x1024: nhân vật, vị trí eo, tư thế tay và chân đồng nhất.
- 9 áo thân trên có tay/đầu, 10 phần dưới có chân/giày,
  7 áo khoác thân trên có tay/đầu và khoảng mở đã tách,
  6 đầm toàn thân + 6 thân đầm loại tay cho phối áo khoác.
- JS/fitting.js tổng hợp các lớp vào Canvas theo thứ tự dưới/trên.
  Áo khoác mở giữ áo trong ở khe mở, hoodie đóng che áo trong;
  đầm khoác ngoài dùng thân đầm đã bỏ tay để tránh trùng tay.
- Không kéo giãn ảnh sản phẩm để mặc lên nhân vật, không chọn
  ảnh bộ phối cứng có sẵn. Các lớp được tách/căn chỉnh theo pose
  chung từ những minh họa nhân vật được tạo mới.
- Đây là 2D cố định, không phải mô phỏng vải, không tự do xoay người.
  Hình dáng, chất vải minh họa có thể chênh đôi chút so với ảnh sản phẩm.
  Bản v0.5.4 giữ đủ 48 món. Sửa ghép tóc theo vùng cổ, phục hồi mép áo khoác, thay giày cũ và cho ống quần che giày, căn lại túi và dây đeo. Bản thử đồ không mô phỏng vải/va chạm, một số mép ảnh nguồn có thể còn sai khác nhỏ.

Gameplay bán hàng giữ nguyên:
1. Khởi nghiệp 1.500.000đ. Nhập hàng và định giá ở chợ sỉ.
2. Chọn mẫu để trưng bày. Mở sạp; đón khách, xem gu và ngân sách.
3. Bấm mẫu trên giá để bán hoặc giảm 12%. Đóng sạp và trả phí.
4. Sang ngày mới; quản lý sổ sách, giữ vốn nhập hàng và nâng cấp.
5. Sạp lớn thêm vị trí treo/lượt khách. Cửa hàng đổi cảnh.
6. Chơi mới có xác nhận trong Cài đặt.

Tệp:
index.html; JS/data.js, JS/game.js, JS/fitting.js; CSS/game.css;
Assets/clothes (ảnh sản phẩm), Assets/fitting (sprite mặc thật),
Assets/models (khách), hình nền sạp/cửa hàng, fonts (Noto, có license).
Preview: ảnh chụp thực tế từ Chromium.
Tests: kịch bản Playwright + log; đã thử 390x844 và 320x640
trong mô phỏng mobile, chưa thử trên máy điện thoại vật lý.

Để chạy lại kiểm thử: cài Node.js, playwright-core, Chromium.
Đặt CHROMIUM_PATH là đường dẫn Chromium, chạy node Tests/browser.cjs.

Kiểm thử v0.5.4: Chromium headless; 48 ảnh sản phẩm, 54 sprite;
768 tổ hợp trang phục cơ bản và 625 lượt phối với tóc, giày, túi,
phụ kiện (1.393 lượt dựng tổng cộng, không phải tất cả tổ hợp có thể có).
Kiểm tra thao tác chọn/cởi, phóng to, lưu, nhập hàng, giá treo, bán hàng,
kết ca và nâng cấp. Ảnh trong Preview là các bộ phối đại diện.
