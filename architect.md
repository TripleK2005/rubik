Cấu trúc dữ liệu: Trạng thái của Rubik sẽ được lưu dưới dạng một mảng 54 phần tử hoặc một chuỗi ký tự (ví dụ: UUUUUUUUURRRRRRRRR...) đại diện cho 6 mặt.

Luồng xử lý dữ liệu (Logic Flow):

Giai đoạn Nhập: Người dùng tương tác với giao diện -> Dữ liệu màu sắc được lưu vào State.

Giai đoạn Kiểm tra: Hệ thống kiểm tra xem trạng thái Rubik có "giải được" không (số lượng màu mỗi loại phải bằng 9).

Giai đoạn Giải: Gửi State đến Logic Solver -> Nhận về chuỗi bước giải (Notation: R U R' U').

Giai đoạn Hiển thị: Chuyển đổi chuỗi bước giải thành các lệnh xoay tương ứng trong Three.js Visualizer.

Công nghệ sử dụng: * Frontend: React (để quản lý các Component 3D và UI dễ dàng).

Styling: Tailwind CSS (để giao diện hiện đại và đáp ứng tốt trên di động).