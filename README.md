# E-Learning UI

Giao diện web của nền tảng học trực tuyến: học viên tìm, mua và học khóa học; giảng viên và quản trị viên quản lý nội dung tại `/admin`.

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query v5, Zustand v5, React Hook Form + Zod v4.

## Chạy dự án

Yêu cầu Node.js 20.9 trở lên và backend đang chạy. Khai báo URL của backend trong `.env` qua biến `BACKEND_URL`.

```bash
npm install
npm run dev
```

| Lệnh | Mục đích |
| :--- | :--- |
| `npm run dev` | Chạy môi trường phát triển |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm run lint` | Kiểm tra ESLint |
| `npm run build` | Build production |

Quy tắc code nằm trong [AGENTS.md](AGENTS.md) và [frontend-architecture.md](.agents/rules/frontend-architecture.md).

---

# Workflow redesign với Claude Design

Redesign đi từ design system ra màn hình, không sửa lẻ từng trang. Claude Design dùng để chọn hướng và duyệt giao diện; Claude Code đưa thiết kế vào repo. **Code là nguồn chuẩn của design system:** token nằm trong `globals.css`, component nằm trong `src/components/`. Khi hai bên khác nhau, sửa code rồi sync lại.

```mermaid
flowchart TD
    A["1. Audit và brief"] --> B["2. Sync UI hiện tại sang Claude Design"]
    B --> C["3. Chọn hướng thị giác trên 3 màn hình mẫu"]
    C --> D["4. Xây design system trong code"]
    D --> E["5. Sync lại design system"]
    E --> F["6. Thiết kế một nhóm màn hình"]
    F --> G["7. Hand off và code"]
    G --> H["8. Kiểm tra và merge"]
    H -->|"Nhóm tiếp theo"| F
    H -->|"Token hoặc component đổi"| E
```

| Bước | Làm ở đâu | Kết quả | Xong khi |
| :--- | :--- | :--- | :--- |
| 1. Audit và brief | Repo | Ảnh chụp UI cũ, brief | Brief được duyệt |
| 2. Sync UI hiện tại | Claude Code | Design system "bản cũ" | Button, Card, Field hiển thị đúng như app |
| 3. Chọn hướng | Claude Design | 2–3 hướng cho 3 màn hình | Chốt một hướng |
| 4. Xây design system | Claude Code | Token, primitive, pattern mới | App chạy với token mới, các lệnh kiểm tra đều qua |
| 5. Sync lại | Claude Code | Design system "bản mới" | Một màn hình thử dùng đúng component mới |
| 6. Thiết kế màn hình | Claude Design | Thiết kế đủ trạng thái và breakpoint | Thiết kế được duyệt |
| 7. Hand off và code | Claude Code | Một PR cho mỗi nhóm | Khớp thiết kế, không đổi logic |
| 8. Kiểm tra | Repo, trình duyệt | PR được duyệt | Đạt checklist ở bước 8 |

## Chuẩn bị

- Claude Code từ phiên bản 2.1.329 để dùng `/design-sync`.
- Gói Claude có hỗ trợ design system (Pro, Max, Ultra, Team hoặc Enterprise; tính năng đang beta). Với Enterprise, owner phải bật trước.
- Claude Design nay nằm trong Claude. Trang riêng `claude.ai/design` đã đóng ngày 14/12/2026, nên bỏ qua các hướng dẫn cũ dùng trang này.
- Claude Design chưa có lịch sử phiên bản. Lưu link và ảnh chụp của bản đã duyệt vào PR.

## Bước 1: Audit và brief

Chụp các màn hình chính ở 375px, 768px và 1440px để so sánh trước/sau.

Hiện trạng UI (12/2026):

| Hạng mục | Hiện trạng | Việc cần làm |
| :--- | :--- | :--- |
| Màu | Token semantic trong `globals.css`, nhưng nền tối, sao đánh giá và trạng thái thành công còn dùng thẳng `slate-*`, `amber-*`, `emerald-*` | Thêm token còn thiếu (bước 4) |
| Bảng | 12 view tự viết `<table>` | Tạo `Table` dùng chung |
| Trạng thái lỗi | Chỉ 6 view xử lý `isError` | Tạo `EmptyState`, `ErrorState` |
| Thương hiệu | Đang dùng `logo-udemy.svg` và `banner-udemy.jpg` | Thay bằng logo, ảnh riêng |
| Dark mode | Chưa có bộ token | Quyết định làm hay không trong brief |
| Component lớn | `CourseEditView` 877 dòng, `CourseDetailView` 692 dòng | Chỉ tách phần UI mà redesign chạm tới |

Brief cần trả lời:

1. Người dùng chính là ai, họ cần làm gì nhanh hơn?
2. Ba tính từ mô tả thương hiệu, và 2–3 sản phẩm tham khảo (thích điểm gì).
3. Logo, màu và font nào bắt buộc giữ?
4. Có dark mode không? Giao diện dùng ngôn ngữ nào?
5. Phần nào không được đổi: route, API, phân quyền, luồng thanh toán.

## Bước 2: Sync UI hiện tại

Trong Claude Code, tại thư mục repo:

```text
/design-sync
```

Chỉ rõ nguồn: token ở `src/app/globals.css`, component ở `src/components/` (gồm `ui/`, `layout/`, `CourseCard.tsx`, `Form.tsx`). Không đưa `src/features/` vào vì các view này gắn với API.

Bản sync này cho Claude Design biết app có những component nào. Nó cũng mang theo phong cách cũ, nên ở bước 3 phải nói rõ là được phép thay đổi phần nhìn.

## Bước 3: Chọn hướng thị giác

Thử trên ba màn hình đại diện cho ba kiểu bố cục:

- **Trang chủ** (`/`): marketing và lưới khóa học.
- **Trang học** (`/course/[slug]/learning`): tập trung, nhiều tương tác.
- **Quản lý khóa học** (`/admin/courses`): bảng dày dữ liệu.

Prompt mẫu:

```text
Dùng design system E-Learning làm danh sách component, nhưng được đổi
màu, chữ, bo góc, khoảng cách và bố cục.

Đề xuất 3 hướng thị giác khác nhau rõ rệt cho 3 màn hình: trang chủ,
trang học, quản lý khóa học (admin). Brief: <dán brief>.

Với mỗi hướng, ghi: bảng màu, font (hỗ trợ tiếng Việt), thang chữ,
bo góc, mật độ và lý do phù hợp với người học.
```

Chốt **một** hướng rồi mới sang bước 4. Chưa thiết kế các màn hình còn lại.

## Bước 4: Xây design system trong code

Làm từ dưới lên, mỗi lớp một PR:

```text
Token        src/app/globals.css        màu, chữ, bo góc, bóng
  ↓
Primitive    src/components/ui/         Button, Input, Card, Dialog, Table, Tabs
  ↓
Pattern      src/components/            CourseCard, EmptyState, ErrorState, Form
  ↓
Layout       src/components/layout/     SiteHeader, SiteFooter
             src/features/admin/        AdminShell
  ↓
Màn hình     src/features/<domain>/     bước 6 và 7
```

### Token

Giữ tên token shadcn hiện có (`primary`, `muted`, `border`...) và chỉ đổi giá trị; các component đang dùng chúng sẽ tự cập nhật. Thêm token cho các màu đang viết cứng:

| Token đề xuất | Thay cho | Dùng ở |
| :--- | :--- | :--- |
| `inverse`, `inverse-foreground`, `inverse-muted`, `inverse-border` | `slate-*` | Sidebar admin, đầu trang khóa học, trang học |
| `rating` | `amber-*` | `StarRating`, biểu đồ đánh giá |
| `success`, `success-foreground` | `emerald-*` | Thanh toán, quiz, bài đã học |

Mỗi token khai báo ở hai nơi trong `globals.css`:

```css
:root {
  --rating: oklch(0.828 0.189 84.429);
}

@theme inline {
  --color-rating: var(--rating);
}
```

Sau đó dùng `text-rating`, `fill-rating`. Nếu đổi font, sửa trong `src/app/layout.tsx` và giữ subset `vietnamese`.

### Component

- Giữ nguyên props của component có sẵn để không phải sửa hàng loạt nơi gọi.
- Component shadcn mới phải đổi tên file theo quy ước repo (`Table.tsx`, không phải `table.tsx`).
- Chỉ tạo component khi có từ hai nơi dùng trở lên.
- Mỗi component tương tác cần đủ trạng thái: default, hover, focus, disabled, loading, error (nếu áp dụng).

## Bước 5: Sync lại

Chạy lại `/design-sync` sau khi PR của bước 4 được merge, và mỗi khi token hoặc component dùng chung thay đổi. Trang design system đã sync là chỉ đọc, nên mọi chỉnh sửa đều thực hiện trong code.

Kiểm tra bằng cách yêu cầu Claude Design dựng lại trang đăng nhập. Nếu kết quả dùng sai màu hoặc tự chế nút mới, thêm ghi chú sử dụng, ví dụ "`destructive` chỉ dùng cho hành động xóa".

## Bước 6: Thiết kế từng nhóm màn hình

| Thứ tự | Nhóm | Route | Code |
| :--- | :--- | :--- | :--- |
| 1 | Khám phá khóa học | `/`, `/courses/search`, `/courses/[courseId]` | `features/catalog` |
| 2 | Tài khoản | `/login`, `/register`, `/forgotpassword`, `/password-confirm`, `/verify/...` | `features/auth` |
| 3 | Mua hàng | `/cart`, `/payment/checkout`, `/purchase-history`, `/vn-pay-callback` | `features/commerce` |
| 4 | Học tập | `/my-learning`, `/profile`, `/course/[slug]/learning` | `features/student`, `features/learning` |
| 5 | Quản trị | `/admin/**` | `features/admin` |

Với nhóm quản trị, thiết kế một mẫu "danh sách + bộ lọc + dialog" rồi áp dụng cho các trang danh sách; chỉ thiết kế riêng dashboard và trang sửa khóa học.

Prompt mẫu:

```text
Thiết kế trang chi tiết khóa học bằng design system E-Learning.
Chỉ dùng component có sẵn; nếu thiếu, liệt kê riêng, không tự thêm.

Dữ liệu thật trên trang: <liệt kê các trường API trả về>.
Hành động: thêm vào giỏ, mua ngay, xem đánh giá.
Trạng thái: loading, rỗng, lỗi, chưa đăng nhập, đã mua.
Kích thước: 375px và 1440px.
Đặt tên artboard theo mẫu: CourseDetail / <trạng thái> / <kích thước>.
```

Duyệt thiết kế trước khi hand off. Dữ liệu mà API chưa có phải được bỏ khỏi thiết kế hoặc tách thành việc của backend.

## Bước 7: Hand off và code

Tạo nhánh cho nhóm, ví dụ `redesign/catalog`. Trong Claude Design, mở menu dưới tên thiết kế và chọn **Hand off to Claude Code**. Cách khác: dán link thiết kế vào Claude Code đang mở tại repo.

Prompt mẫu:

```text
Triển khai thiết kế này vào src/features/catalog/components/CourseDetailView.tsx:
<link thiết kế>

- Tuân theo AGENTS.md.
- Chỉ đổi phần hiển thị. Giữ nguyên API, query key, schema, route và phân quyền.
- Dùng token và component có sẵn, không viết cứng màu.
- Cập nhật skeleton trong loading.tsx cho khớp bố cục mới.
- Liệt kê điểm nào khác thiết kế và lý do.
```

HTML/CSS từ Claude Design là bản tham chiếu. Không dán thẳng vào repo.

## Bước 8: Kiểm tra và merge

```bash
npm run typecheck
npm run lint
npm run build
```

Checklist cho mỗi PR:

- [ ] Khớp thiết kế ở 375px, 768px và 1440px; có ảnh trước/sau và link thiết kế.
- [ ] Đủ trạng thái loading, rỗng, lỗi.
- [ ] Không viết cứng màu; không còn `slate-*`, `amber-*`, `emerald-*` trong file đã sửa.
- [ ] Dùng được bằng bàn phím, thấy rõ focus, độ tương phản chữ đạt WCAG AA (4.5:1).
- [ ] Tiếng Việt có dấu hiển thị đúng, chữ dài không vỡ bố cục.
- [ ] Luồng chính của nhóm vẫn chạy với backend thật (ví dụ: thêm vào giỏ → thanh toán → callback VNPay).
- [ ] Không import chéo giữa các thư mục trong `src/features/`.
- [ ] Nếu đổi token hoặc component dùng chung: đã chạy lại `/design-sync`.

## Tài liệu Claude Design

- [Bắt đầu với Claude Design](https://support.claude.com/en/articles/14604416-get-started-with-claude-design)
- [Thiết lập design system](https://support.claude.com/en/articles/14604397-set-up-your-design-system-in-claude-design)
- [Tạo design system với Claude](https://academy.claude.com/tutorials/create-a-design-system-with-claude)
- [Dùng Claude Design cho prototype và UX](https://academy.claude.com/tutorials/using-claude-design-for-prototypes-and-ux)
