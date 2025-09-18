## 📌 Mô tả
<!-- Giải thích ngắn gọn về mục đích của PR này -->

- [ ] Đã mô tả rõ feature/bug fix
- [ ] Có ảnh chụp màn hình/video (UI thay đổi)

---

## ✅ Checklist Code Review

### 1. Cấu trúc & Tổ chức
- [ ] Component mới được đặt đúng thư mục (theo structure: components / pages / hooks / utils / services)
- [ ] Tên file, component, hook, biến/hàm rõ ràng, theo convention (PascalCase cho component, camelCase cho biến/hàm)
- [ ] Không có file/comment/debug log thừa

### 2. Giao diện (UI/UX)
- [ ] UI tuân theo design system (spacing, font, màu sắc…)
- [ ] Responsive (mobile / tablet / desktop)
- [ ] Đảm bảo accessibility (alt cho ảnh, aria-label cho button/inputs…)
- [ ] UI giống 100% với Figma/Design (spacing, align, hover/active state)
- [ ] Không có hard-code style → dùng theme/constant

### 3. Logic & Code Quality
- [ ] Không lặp code → tái sử dụng hook/component
- [ ] Không hard-code (sử dụng config/constants)
- [ ] State & props được quản lý hợp lý (Redux, Context, Zustand, React Query…)
- [ ] Không gây memory leak (clear interval/timeout, cleanup useEffect)
- [ ] Không import thừa hoặc dependency không dùng

### 4. Code Common / Shared
- [ ] Khi sửa code trong thư viện chung (utils, components common, hooks shared):
  - [ ] Đã kiểm tra ảnh hưởng tới tất cả màn hình khác
  - [ ] Đã test lại các module/page đang dùng component/common đó
  - [ ] Đã thông báo cho team nếu có thay đổi breaking-change

### 5. Hiệu suất
- [ ] Không có re-render không cần thiết (sử dụng memo/useMemo/useCallback khi phù hợp)
- [ ] API call tối ưu, có loading/error state
- [ ] Lazy load component (nếu cần)
- [ ] Asset (ảnh, video) được tối ưu

### 6. Testing & CI/CD
- [ ] Có test cho logic mới (unit test / integration test)
- [ ] Tất cả test pass trên pipeline Azure DevOps
- [ ] Đã chạy lint/format trước khi push (`eslint`, `prettier`)

### 7. Git & PR
- [ ] Commit message rõ ràng (theo convention: feat/fix/docs/style…)
- [ ] PR mô tả đầy đủ, dễ review
- [ ] Không gộp nhiều feature lớn vào 1 PR
- [ ] Reviewer có thể checkout và chạy code không lỗi

---

## 🔍 Reviewer notes
<!-- Ghi chú cho reviewer nếu có -->
