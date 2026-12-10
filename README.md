# TMT-VĂN — Soạn đề & barem Ngữ văn

Web app giúp giáo viên Ngữ văn THCS, THPT soạn đề kiểm tra theo Chương trình GDPT 2018.
Tác giả: **Trần Minh Thuận — SHARE + LEARN**.

## Tính năng
- Soạn đề 2 cột: form bên trái, bản A4 xem trước tức thì bên phải.
- 4 bản in tự sinh từ một đề: **Đề thi**, **Hướng dẫn chấm (barem)**, **Ma trận** (số câu theo dạng TNKQ/Tự luận × Biết/Hiểu/Vận dụng, điểm, tỉ lệ %), **Bản đặc tả** (yêu cầu cần đạt, câu số).
- Kiểm tra đề: tổng điểm so với thang 10/20, câu trống, thiếu đáp án, thiếu phương án đúng, thiếu ngữ liệu.
- Ngữ liệu: chọn thể loại, chia 2 cột, đánh số dòng, đếm chữ.
- In / Lưu PDF (khổ A4) và xuất **Word .docx** từng trang hoặc trọn bộ (đề, HDC, ma trận, đặc tả).
- **Quét đề**: ảnh chụp, PDF, ảnh dán (Ctrl+V) hoặc chữ chép từ Word → Gemini chuyển thành đề soạn được.
- **Trình chiếu trên lớp**: từng câu một, phím ←/→, A hiện đáp án, P bút đánh dấu, C xóa nét, A−/A+ cỡ chữ.
- **Kiểm tra vần nhịp lục bát**: số tiếng 6/8, luật bằng trắc 2-4-6-8, vần lưng và vần chân (vần chính/vần thông).
- **Kho dẫn chứng** nghị luận xã hội và lí luận văn học: lọc chủ đề, tìm không dấu, sao chép, thêm dẫn chứng riêng.
- **Gói SCORM 1.2** (.zip) cho Moodle/LMS và **bài luyện viết Web** (.html): đếm chữ trực tiếp, chấm trắc nghiệm tự động, báo điểm và bài tự luận về LMS.
- Kho mẫu: 4 đề mẫu có đáp án (ngữ liệu đã hết bảo hộ bản quyền) và 3 khung trống (THCS, THPT, HSG 20 điểm).
- Kho đề cá nhân trên trình duyệt (Ctrl+S), xuất/nhập file .json để sao lưu.
- Trợ lý AI Gemini: sinh câu hỏi đọc hiểu kèm barem, viết hướng dẫn chấm cho câu còn thiếu. Người dùng tự nhập API key (lưu trên máy).
- Cài như ứng dụng (PWA), dùng được khi không có mạng (trừ AI).

## Chạy trên máy
```bash
npm install
npm run dev      # mở http://localhost:5173
npm test         # 64 bài kiểm thử
npm run build    # tạo thư mục dist/
```

## Đưa lên mạng (GitHub → Vercel)
1. Tạo repo mới trên GitHub (ví dụ `tmt-van`), rồi trong thư mục này:
   ```bash
   git remote add origin https://github.com/<tài-khoản>/tmt-van.git
   git push -u origin main
   ```
2. Vào vercel.com → **Add New → Project** → chọn repo `tmt-van`.
3. Vercel tự nhận Vite: Build Command `npm run build`, Output `dist`. Bấm **Deploy**.
4. Mỗi lần `git push`, Vercel tự cập nhật bản mới.

## Cấu trúc
```
src/types.ts              Kiểu dữ liệu Exam, Section, Question
src/lib/exam.ts           Tính điểm, kiểm tra đề, ma trận, đặc tả, xử lý ngữ liệu
src/lib/templates.ts      Kho mẫu
src/lib/store.ts          Kho đề (localStorage), xuất/nhập
src/lib/ai.ts             Gọi Gemini, quét đề, đọc kết quả JSON
src/lib/docx.ts           Chuyển trang in sang Word .docx
src/lib/prosody.ts        Kiểm tra lục bát
src/lib/evidence.ts       Kho dẫn chứng
src/lib/scorm.ts          Gói SCORM 1.2 / bài luyện Web
src/components/Present.tsx Trình chiếu
src/components/Editor.tsx Form soạn đề
src/components/Papers.tsx 4 trang in A4
src/components/Dialogs.tsx Hộp thoại mẫu đề, kho đề, AI
```
