# TMT-VĂN — Soạn đề & barem Ngữ văn (v2.1.1)

Web app giúp giáo viên Ngữ văn THCS, THPT soạn đề kiểm tra theo Chương trình GDPT 2018.
Tác giả: **Trần Minh Thuận — SHARE + LEARN**. Chạy hoàn toàn trên trình duyệt, không cần tài khoản, dùng được offline.

## Chức năng
**Soạn đề**
- Form soạn bên trái, bản A4 xem trước tức thì bên phải; bấm vào dòng trên bản in để nhảy về ô soạn; phóng to/thu nhỏ.
- Dán đề từ Word (tự bóc tách Sở, Trường, Kì thi, ngữ liệu, phần, câu, điểm, phương án A–D), quét ảnh/PDF bằng AI.
- Ngữ liệu: 6 thể loại, thơ 1 cột / 2 cột / lục bát thụt dòng 6‑8 / song ngữ (Phiên âm – Dịch nghĩa – Dịch thơ), căn lề, đánh số dòng hoặc đoạn, Văn bản 2 để so sánh, hình ảnh (chọn, kéo thả, Ctrl+V).
- In đậm/nghiêng/gạch chân (**đậm**, *nghiêng*, __gạch chân__), cửa sổ soạn lớn.
- Kho 51 ngữ liệu mẫu (tác phẩm hết bản quyền + văn bản tự soạn), nhãn "Có trong SGK / Ngoài SGK" và bộ lọc ngữ liệu ngoài SGK, mẫu câu hỏi đọc hiểu theo mức độ, barem mẫu đoạn 200 chữ / bài 600 chữ, cảnh báo barem lệch điểm.
- Kiểm định 2025: đếm tiếng/câu/khổ, độ phong phú từ, từ khóa, thời gian đọc, cảnh báo ngữ liệu có trong SGK Ngữ văn 6–12 Kết nối tri thức (ghi rõ lớp, tập, bài) và tác phẩm quen thuộc khác, rà câu hỏi trùng, kiểm tra lục bát.

**Xuất**: Đề, Hướng dẫn chấm, Ma trận và Bản đặc tả (CV 7991), Phiếu chấm rubric 4 mức, Giấy làm bài A4 → Word .docx (gộp hoặc tách .zip) hoặc PDF; 9 phông chữ, cỡ 12–14. Gói SCORM 1.2 và bài luyện Web: đồng hồ, đếm chữ, chấm trắc nghiệm, đối chiếu từ khóa, mở barem sau khi nộp.

**AI Gemini** (thầy cô tự nhập key): tạo đề trọn bộ, sinh câu hỏi đọc hiểu, lập barem còn thiếu, phân tích ngữ liệu, dàn ý & bài mẫu, chấm bài học sinh (chữ hoặc ảnh viết tay) kèm nhận xét chính tả và lời phê.

**Chiếu chữa đề & bài giảng**: 6 màu nền, lật đáp án, bút vẽ, tô sáng, giọng đọc, đồng hồ, tải 1 file HTML chiếu offline; 11 mẫu bài giảng (đọc hiểu theo thể loại, ôn thi, phiếu học tập, trò chơi, viết), in A4, xuất Word.

**Kho cá nhân** (IndexedDB): đề, ngữ liệu, đề viết, bài giảng; xếp cây theo bài học (Khối › Thể loại) hoặc theo kỳ thi; xuất/nhập .zip; xem kho cạnh khung soạn. Giao diện Sáng / Giấy kem / Tối; bảng Bắt đầu 30 giây.

## Chạy trên máy
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 128 bài kiểm thử
npm run build    # thư mục dist/
```

## Đưa lên mạng (GitHub → Vercel)
1. Tạo repo trên GitHub, rồi trong thư mục này: `git remote add origin https://github.com/<tài-khoản>/tmt-van.git` và `git push -u origin main`.
2. vercel.com → Add New → Project → chọn repo → Deploy (Vercel tự nhận Vite: build `npm run build`, output `dist`).
3. Mỗi lần `git push`, Vercel tự cập nhật.

## Lưu ý
- Kho lưu trên trình duyệt từng máy: nên “Xuất kho (.zip)” định kỳ để sao lưu.
- Nội dung do AI tạo, điểm AI chấm, đề mẫu và ngữ liệu mẫu cần thầy cô rà lại trước khi dùng chính thức.
- Bài luyện Web/SCORM chấm trên máy học sinh: chỉ dùng để luyện tập, không dùng cho thi thật.
