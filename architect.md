# System Architecture

## 1. Công nghệ sử dụng (Tech Stack)
*   **Ngôn ngữ:** JavaScript, HTML, CSS [9].
*   **Đồ họa 3D:** Three.js (quản lý Scene, Camera, Rendering của 27 khối lập phương nhỏ) [1].
*   **Hoạt ảnh:** GSAP (xử lý easing, đảm bảo các thao tác xoay mượt mà) [1].

## 2. Cấu trúc Component
Hệ thống được chia thành 4 module chính để dễ dàng bảo trì và tích hợp thuật toán:

### 2.1. Render Engine (Module Đồ họa 3D)
*   Chịu trách nhiệm khởi tạo `THREE.Scene`, `THREE.PerspectiveCamera`, và các nguồn sáng.
*   Tạo 27 mesh (viên Rubik nhỏ) ghép lại thành khối 3x3x3.
*   Gán vật liệu (Material) có màu sắc tương ứng (Trắng đối diện Vàng, Xanh lá đối diện Xanh dương, Đỏ đối diện Cam) [2].

### 2.2. State Manager (Module Trạng thái)
*   Lưu trữ ma trận trạng thái ảo của khối Rubik (không phụ thuộc vào 3D). 
*   Mảng này sẽ cập nhật ngay lập tức khi một thao tác xoay xảy ra, giúp hệ thống biết chính xác màu nào đang nằm ở đâu. Điều này rất quan trọng để ứng dụng có thể nhận diện xem người dùng đã hoàn thành **Bước 1 (Dấu cộng trắng)** hay **Bước 2 (Tầng 1)** chưa [4, 5].

### 2.3. Animation & Notation Controller (Module Xử lý Công thức)
*   **Notation Parser:** Hàm nhận đầu vào là chuỗi ký hiệu (VD: `R U R' U'`) [5] và tách thành các lệnh đơn lẻ. Nó sẽ phân biệt các lệnh:
    *   Cơ bản: `R`, `L`, `U`, `F` (xoay cùng chiều kim đồng hồ 90 độ) [3].
    *   Ngược chiều: `R'`, `L'`, `U'` (xoay ngược chiều kim đồng hồ -90 độ) [3].
    *   Kép: `R2`, `U2` (xoay 180 độ) [3].
*   **GSAP Animator:** Áp dụng phép xoay quanh trục tương ứng (X, Y, Z) cho nhóm các viên Rubik thuộc mặt được gọi (Group rotation).

### 2.4. Tutorial UI & Logic (Module Hướng dẫn 6 Bước)
*   Quản lý giao diện người dùng bên ngoài Canvas 3D.
*   Chứa kho dữ liệu (Database) các thuật toán từ tài liệu PDF:
    *   Công thức hoán vị B3: `R U R’ U2 R U2 R’U F’U’F` [5].
    *   Công thức làm chữ thập vàng B4: `F R U R’ U’ F’` [5, 6].
    *   Công thức hoán vị B6 theo chiều kim đồng hồ: `R2 U R U R' U' R' U' R' U R'` [8].
*   Tương tác với State Manager để hiển thị gợi ý (Hint) tiếp theo cho người dùng dựa trên trạng thái xáo trộn hiện tại.