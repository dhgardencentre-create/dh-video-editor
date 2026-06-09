# HƯỚNG DẪN ĐƯA APP LÊN TÊN MIỀN (cho Hien)

App đã viết xong 100%. Bạn chỉ cần làm **3 việc bằng tay** vì chúng cần
tài khoản riêng của bạn (mình không làm hộ được phần này).
Mỗi việc chỉ là copy–paste, tổng cộng ~15 phút. **Hoàn toàn MIỄN PHÍ, không cần thẻ ngân hàng.**

> Mẹo: làm lần lượt 1 → 2 → 3. Không cần biết lập trình.

---

## VIỆC 1 — Lấy API key Google Gemini (MIỄN PHÍ, ~3 phút)

Đây là "chìa khoá" để app gọi được AI. **Không cần thẻ, không tốn tiền.**

1. Vào: https://aistudio.google.com/apikey
2. Đăng nhập bằng **tài khoản Google (Gmail)** của bạn.
3. Bấm **Create API key** → chọn **Create API key in new project**.
4. Bấm **Copy** chuỗi key vừa hiện ra (dạng `AIza...`).
5. Dán key đó vào một file Notes tạm. **Giữ kín, đừng gửi cho ai.**

✅ Xong việc 1 khi bạn có 1 chuỗi bắt đầu bằng `AIza`.

---

## VIỆC 2 — Đưa app lên mạng bằng Vercel (~7 phút)

Vercel là nơi chứa app, **miễn phí** cho mức dùng của bạn.

### Cách dễ nhất (không cần cài gì):

1. Vào: https://vercel.com → **Sign Up** → chọn **Continue with GitHub**
   (nếu chưa có GitHub, bấm tạo nhanh tại https://github.com/signup).
2. Tải app lên GitHub:
   - Vào https://github.com/new → đặt tên `dh-video-editor` → **Create repository**.
   - Ở trang repo mới, bấm **uploading an existing file**.
   - Mở Finder → vào thư mục `Downloads/dh-video-editor` → kéo **tất cả** file & thư mục `api` vào trang đó → **Commit changes**.
3. Quay lại Vercel → **Add New… → Project** → chọn repo `dh-video-editor` → **Import**.
4. Trước khi bấm Deploy, mở mục **Environment Variables**, thêm:

   | Name | Value |
   |------|-------|
   | `GEMINI_API_KEY` | dán key `AIza...` ở Việc 1 |

   (Tuỳ chọn — bật phiên dịch tự động: thêm `GROQ_API_KEY`, lấy free ở https://console.groq.com)

5. Bấm **Deploy**. Đợi ~1 phút. Xong sẽ có link dạng `https://dh-video-editor.vercel.app`.

✅ Xong việc 2 khi bạn mở được link `.vercel.app` và thấy giao diện app.

---

## VIỆC 3 — Gắn tên miền của bạn (~3 phút)

1. Trong Vercel, mở project → tab **Settings → Domains**.
2. Gõ tên miền bạn đã mua (ví dụ `video.tenmiencuaban.com`) → **Add**.
3. Vercel hiện 1–2 dòng cấu hình (CNAME / A record). Vào trang quản lý tên miền
   (nơi bạn mua: GoDaddy, Namecheap, Porkbun…) → mục **DNS** → thêm đúng dòng đó.
4. Đợi vài phút tới vài tiếng để tên miền "ăn". Xong là vào thẳng tên miền của bạn dùng được.

✅ Xong việc 3 khi gõ tên miền của bạn ra đúng app.

---

## GỬI CHO NHÂN VIÊN

Chỉ cần gửi **1 đường link** (tên miền của bạn). Nhân viên mở bằng trình duyệt là dùng được ngay,
**không cần cài gì cả**. AI chạy tự động trên máy chủ.

### Nhân viên dùng thế nào (3 bước trên màn hình):
1. **Chọn video** cần biên tập.
2. **Lấy lời thoại**:
   - *Cách 1 · Tự động*: bấm nút, app tự nghe và ghi ra lời thoại (nếu bạn đã bật `GROQ_API_KEY`).
   - *Cách 2 · Whisper*: nếu máy có cài Whisper, làm theo lệnh app chỉ.
3. Bấm **Phân tích** → AI trả về kịch bản dựng video, cảnh cắt, lời dẫn… Tích vào từng mục đã làm xong.

---

## CHI PHÍ (tham khảo)

- **Vercel**: miễn phí ở mức của bạn.
- **Google Gemini**: **MIỄN PHÍ**. Mức free khoảng 1.500 lượt/ngày — dư sức cho việc dựng video.
  (Nếu một phút bấm quá nhiều lần sẽ báo "đợi 1 phút" — cứ đợi rồi bấm lại.)
- **Groq (phiên dịch tự động)**: cũng có mức free, đủ dùng.

→ Tổng chi phí hàng tháng: **$0**.

---

## KHI CẦN SỬA / ĐỔI

- Đổi API key: Vercel → Settings → Environment Variables → sửa `GEMINI_API_KEY` → **Redeploy**.
- Mọi thay đổi đều **không đụng tới code**, chỉ sửa biến rồi Redeploy.

Có gì kẹt ở bước nào, chụp màn hình gửi mình — mình chỉ tiếp.
