# Project Blueprint: Rubik 3D Tutor

## 1. Mục tiêu dự án (Project Objective)
Biến ứng dụng mô phỏng Rubik 3D hiện tại thành một nền tảng học giải Rubik 3x3x3 tương tác trực quan. Người dùng có thể tự do xoay khối Rubik hoặc học cách giải theo phương pháp từng tầng cơ bản (6 bước).

## 2. Tính năng cốt lõi (Core Features)
*   **Mô phỏng 3D:** Hiển thị khối Rubik 3D với khả năng tương tác (kéo, thả để xoay mặt, xoay toàn bộ khối) sử dụng Three.js và GSAP [1].
*   **Trình diễn hoạt (Animation Player):** Khả năng tự động xoay khối Rubik dựa trên chuỗi ký hiệu công thức chuẩn (R, L, U, F, B, D) và các biến thể ngược chiều kim đồng hồ ('), xoay 2 lần (2) [2, 3].
*   **Chế độ Hướng dẫn (Tutorial Mode):** Dẫn dắt người mới học qua 6 bước giải chuẩn:
    *   **B1:** Làm bông hoa cúc và dấu cộng màu trắng [3, 4].
    *   **B2:** Hoàn thiện tầng 1 (đưa góc trắng về đúng vị trí) [3-5].
    *   **B3:** Hoàn thiện tầng 2 (sử dụng công thức phải/trái) [3, 5].
    *   **B4:** Làm dấu cộng màu vàng trên đỉnh [3, 5].
    *   **B5:** Hoàn thành toàn bộ mặt vàng (công thức R U R’ U R U2 R’) [3, 6, 7].
    *   **B6:** Hoàn thành Rubik (hoán vị góc và cạnh) [3, 7, 8].

## 3. Lộ trình phát triển (Roadmap)
*   **Phase 1 - Nền tảng 3D (Đã hoàn thành phần lớn):** Dựng hình Three.js, gán màu 6 mặt, tạo animation xoay cơ bản với GSAP [1].
*   **Phase 2 - Hệ thống Logic & Thuật toán:** Xây dựng module dịch các công thức (ví dụ: `R U R'`) thành các lệnh gọi hàm xoay 3D [5].
*   **Phase 3 - Tích hợp Hướng dẫn:** Xây dựng giao diện UI (dùng HTML/CSS) hiển thị text hướng dẫn của 6 bước và nút "Chạy thử (Play)" để Rubik tự động xoay theo công thức của bước đó.
*   **Phase 4 - Tương tác nâng cao:** Nhận diện trạng thái hiện tại của khối Rubik để bôi sáng (highlight) các viên cần chú ý (VD: tìm viên cạnh không có màu vàng ở B3 [5]).
