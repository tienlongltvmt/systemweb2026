# Templates CHANGELOG

---

## 1.0.1

### Bug Fixes
* Dùng account (đã được invited vào systemz azure ad) không phải của systemz vẫn login vào sử dụng SystemZ được:
   - Tạo table bas_user_azure_domain store 25 record domain được phép đăng nhập
   - verify azure access token, decode lấy email (trong TH không có email thì sd unique_name), so sánh domain ở địa chỉ email có nằm trong 25 domain được cho phép hay không.
   - verify app id khi decode access token, so sánh với app id cấu hình trên hệ thống Odoo.
  [#529](529)

## 1.0.3

### Bug Fixes
* Hệ thống chưa có tính năng tự đánh giá tiến độ công việc theo SLA đã khai báo sau khi hoàn thành công việc:
   - Thêm trường date_before_complete phục vụ cho công thức. Thực hiện write field này khi call api api/v1/action_wait_done.
   - Trả thêm thông tin field này vào api api/v1/detail_request_info
  [#538](538)

## 1.0.5

### Bug Fixes
* Nhận email thông báo từ hệ thống chỉ có nội dung tiêu đề, không có nội dung email:
  [#556](556)

* (Backend) Phân quyền kiêm nhiệm thêm phòng ban báo lỗi không cho lưu:
  [#558](558)

### Deprecations
