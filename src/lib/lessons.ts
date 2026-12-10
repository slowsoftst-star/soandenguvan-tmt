import { uid } from './exam';
import type { Slide } from './slides';

export interface LessonSlide { id: string; title: string; body: string; image?: string; audio?: string; printOnly?: boolean }
export interface Lesson { id: string; kind: 'lesson'; name: string; grade: string; topic: string; slides: LessonSlide[]; updatedAt?: string }

const s = (title: string, body: string, printOnly = false): LessonSlide => ({ id: uid(), title, body, printOnly });

export interface LessonTemplate { key: string; icon: string; group: string; name: string; desc: string; use: 'Trình chiếu' | 'Tài liệu in' | 'Cả hai'; slides: () => LessonSlide[] }

export const LESSON_TEMPLATES: LessonTemplate[] = [
  { key: 'doc-tho', icon: '🪶', group: 'Đọc hiểu theo thể loại', name: 'Đọc hiểu bài thơ (1 tiết)', use: 'Trình chiếu',
    desc: 'Khởi động, tác giả – hoàn cảnh, đọc, phân tích theo khổ, nghệ thuật, tổng kết, luyện tập.',
    slides: () => [
      s('Khởi động', '- Nghe/xem: [bài hát, hình ảnh gợi chủ đề bài thơ]\n- Câu hỏi: Hình ảnh trên gợi cho em cảm xúc gì?'),
      s('Tác giả – tác phẩm', '- Tác giả: [năm sinh – năm mất, phong cách]\n- Hoàn cảnh sáng tác: [ ]\n- Thể thơ, bố cục: [ ]'),
      s('Đọc văn bản', '- Giọng đọc: [tha thiết / sâu lắng / tươi vui]\n- Ngắt nhịp: [ ]\n- Từ khó: [ ]'),
      s('Phân tích khổ 1', '- Hình ảnh: [ ]\n- Biện pháp tu từ: [ ] → tác dụng: [ ]\n- Cảm xúc của nhân vật trữ tình: [ ]'),
      s('Phân tích khổ 2', '- Hình ảnh: [ ]\n- Biện pháp tu từ: [ ] → tác dụng: [ ]\n- Cảm xúc: [ ]'),
      s('Đặc sắc nghệ thuật', '- Thể thơ, vần, nhịp\n- Ngôn ngữ, hình ảnh\n- Giọng điệu'),
      s('Tổng kết', '- Nội dung: [ ]\n- Nghệ thuật: [ ]\n- Cách đọc hiểu một bài thơ cùng thể loại'),
      s('Luyện tập', '- Viết đoạn văn (khoảng 150 chữ) về hình ảnh thơ em ấn tượng nhất.'),
    ] },
  { key: 'doc-truyen', icon: '📖', group: 'Đọc hiểu theo thể loại', name: 'Đọc hiểu truyện (cốt truyện – nhân vật – nghệ thuật)', use: 'Trình chiếu',
    desc: 'Tóm tắt, tình huống, nhân vật, ngôi kể, chủ đề, nghệ thuật.',
    slides: () => [
      s('Khởi động', '- Em đã từng gặp tình huống nào giống nhân vật trong truyện?'),
      s('Tìm hiểu chung', '- Tác giả, xuất xứ: [ ]\n- Thể loại: truyện ngắn / tiểu thuyết\n- Tóm tắt (3 – 5 câu): [ ]'),
      s('Tình huống truyện', '- Tình huống: [ ]\n- Ý nghĩa: làm bộc lộ tính cách nhân vật, chủ đề tác phẩm'),
      s('Nhân vật', '- Ngoại hình: [ ]\n- Hành động, lời nói: [ ]\n- Tâm trạng, suy nghĩ: [ ]\n- Nhận xét: [ ]'),
      s('Ngôi kể – người kể chuyện', '- Ngôi kể: [ ]\n- Điểm nhìn: [ ]\n- Tác dụng: [ ]'),
      s('Chủ đề và nghệ thuật', '- Chủ đề: [ ]\n- Nghệ thuật: chi tiết, ngôn ngữ, giọng điệu'),
      s('Luyện tập', '- Viết kết thúc khác cho câu chuyện (khoảng 7 – 10 dòng).'),
    ] },
  { key: 'doc-nghiluan', icon: '⚖️', group: 'Đọc hiểu theo thể loại', name: 'Văn bản nghị luận (luận đề – luận điểm – lí lẽ – bằng chứng)', use: 'Cả hai',
    desc: 'Cách đọc và phân tích văn bản nghị luận, kèm khái niệm và phiếu học tập.',
    slides: () => [
      s('Khái niệm', '- **Luận đề**: vấn đề chính được bàn luận\n- **Luận điểm**: ý kiến thể hiện quan điểm của người viết\n- **Lí lẽ**: lời giải thích, phân tích\n- **Bằng chứng**: sự việc, số liệu, dẫn chứng xác thực'),
      s('Sơ đồ lập luận', '- Luận đề: [ ]\n- Luận điểm 1: [ ] – lí lẽ: [ ] – bằng chứng: [ ]\n- Luận điểm 2: [ ] – lí lẽ: [ ] – bằng chứng: [ ]'),
      s('Phiếu học tập', 'Hoàn thành bảng: Luận điểm | Lí lẽ | Bằng chứng | Nhận xét', true),
      s('Đánh giá', '- Mục đích, quan điểm của người viết\n- Tính thuyết phục của lập luận\n- Thái độ, tình cảm trong văn bản'),
      s('Vận dụng', '- Viết đoạn văn nghị luận ngắn có ít nhất 1 lí lẽ và 1 bằng chứng.'),
    ] },
  { key: 'doc-thongtin', icon: '📰', group: 'Đọc hiểu theo thể loại', name: 'Văn bản thông tin (nhan đề, sa-pô, bố cục, phương tiện phi ngôn ngữ)', use: 'Cả hai',
    desc: 'Mục đích, cách trình bày, thông tin chính, tính khách quan.',
    slides: () => [
      s('Đặc điểm văn bản thông tin', '- Mục đích: cung cấp thông tin\n- Nhan đề, sa-pô, đề mục\n- Phương tiện phi ngôn ngữ: hình ảnh, sơ đồ, bảng biểu'),
      s('Phân tích văn bản', '- Thông tin chính: [ ]\n- Cách trình bày: [thời gian / nguyên nhân – kết quả / so sánh]\n- Phương tiện phi ngôn ngữ: [ ] → tác dụng'),
      s('Phiếu học tập', 'Nhan đề | Sa-pô | Các phần | Thông tin chính | Phương tiện phi ngôn ngữ', true),
      s('Đánh giá', '- Tính khách quan, chính xác\n- Tính cập nhật của thông tin'),
    ] },
  { key: 'doc-kich-ki', icon: '🎭', group: 'Đọc hiểu theo thể loại', name: 'Kịch và kí (đặc trưng thể loại)', use: 'Trình chiếu',
    desc: 'Kịch: xung đột, nhân vật, lời thoại. Kí: cái tôi, cảm xúc, chi tiết.',
    slides: () => [
      s('Đặc trưng của kịch', '- Xung đột kịch\n- Nhân vật bộc lộ qua hành động, lời thoại\n- Lời thoại: đối thoại, độc thoại, bàng thoại\n- Chỉ dẫn sân khấu'),
      s('Đặc trưng của kí', '- Tính xác thực\n- Cái tôi của tác giả\n- Kết hợp tự sự, miêu tả, biểu cảm, nghị luận'),
      s('Phân tích đoạn trích', '- Xung đột / sự việc chính: [ ]\n- Nhân vật / cái tôi: [ ]\n- Chi tiết đặc sắc: [ ]'),
      s('Luyện tập', '- Phân vai đọc diễn cảm đoạn kịch / kể lại trải nghiệm theo lối kí.'),
    ] },
  { key: 'on-dochieu', icon: '🧭', group: 'Ôn thi / chuyên đề', name: 'Ôn đọc hiểu: nhận diện và cách trả lời các dạng câu hỏi', use: 'Cả hai',
    desc: 'Phương thức biểu đạt, thể thơ, biện pháp tu từ, cách trả lời câu Biết – Hiểu – Vận dụng.',
    slides: () => [
      s('Câu hỏi mức Biết', '- Dạng: xác định thể thơ, phương thức biểu đạt, chi tiết, hình ảnh\n- Cách làm: trả lời ngắn gọn, đúng thuật ngữ, trích dẫn chính xác'),
      s('Câu hỏi mức Hiểu', '- Dạng: tác dụng biện pháp tu từ, ý nghĩa hình ảnh, chủ đề\n- Công thức: Chỉ ra → Tác dụng nghệ thuật → Tác dụng nội dung → Thái độ tác giả'),
      s('Câu hỏi mức Vận dụng', '- Dạng: thông điệp, bài học, bày tỏ quan điểm\n- Cách làm: nêu rõ quan điểm + 2 lí do + liên hệ bản thân'),
      s('Các biện pháp tu từ thường gặp', '- So sánh, ẩn dụ, hoán dụ, nhân hóa\n- Điệp ngữ, liệt kê, đối, câu hỏi tu từ\n- Nói quá, nói giảm nói tránh'),
      s('Luyện tập nhanh', '- [Dán đoạn ngữ liệu] → trả lời 3 câu theo 3 mức độ trong 10 phút.'),
    ] },
  { key: 'cd-tutu', icon: '🎨', group: 'Ôn thi / chuyên đề', name: 'Chuyên đề: Các biện pháp tu từ (tài liệu in kèm ví dụ)', use: 'Tài liệu in',
    desc: 'Khái niệm, ví dụ có nguồn, cách nhận biết và tác dụng.',
    slides: () => [
      s('1. So sánh', 'Đối chiếu sự vật này với sự vật khác có nét tương đồng. Ví dụ: "Công cha như núi Thái Sơn" (Ca dao). Tác dụng: gợi hình, gợi cảm, làm nổi bật đặc điểm.', true),
      s('2. Ẩn dụ', 'Gọi tên sự vật này bằng tên sự vật khác có nét tương đồng. Ví dụ: "Thuyền về có nhớ bến chăng" (Ca dao) – thuyền, bến chỉ người đi, người ở.', true),
      s('3. Hoán dụ', 'Gọi tên sự vật bằng tên sự vật khác có quan hệ gần gũi. Ví dụ: "Áo nâu liền với áo xanh" – nông dân và công nhân.', true),
      s('4. Nhân hóa', 'Gán cho vật đặc điểm của con người. Ví dụ: "Bầu ơi thương lấy bí cùng" (Ca dao).', true),
      s('5. Điệp ngữ', 'Lặp lại từ ngữ để nhấn mạnh. Ví dụ: "Buồn trông cửa bể chiều hôm… Buồn trông ngọn nước mới sa…" (Nguyễn Du).', true),
      s('6. Đối', 'Sắp xếp từ ngữ, vế câu cân xứng. Ví dụ: "Lom khom dưới núi tiều vài chú, / Lác đác bên sông chợ mấy nhà" (Bà Huyện Thanh Quan).', true),
      s('Cách trả lời câu hỏi tác dụng', '- Gọi tên biện pháp, chỉ ra từ ngữ\n- Tác dụng nghệ thuật: gợi hình, gợi cảm, tạo nhịp\n- Tác dụng nội dung: nhấn mạnh [ ]\n- Thái độ, tình cảm của tác giả', true),
    ] },
  { key: 'phieu-dochieu', icon: '🧾', group: 'Ôn thi / chuyên đề', name: 'Phiếu học tập đọc hiểu (in A4, học sinh điền)', use: 'Tài liệu in',
    desc: 'Ngữ liệu, câu hỏi theo mức độ và bảng điền; in kèm gợi ý đáp án.',
    slides: () => [
      s('Ngữ liệu', '[Dán văn bản đọc hiểu]', true),
      s('Câu hỏi', '1. (Biết) [ ]\n………………………………………………………\n2. (Hiểu) [ ]\n………………………………………………………\n3. (Vận dụng) [ ]\n………………………………………………………', true),
      s('Bảng hoàn thành', 'Hình ảnh / chi tiết | Biện pháp nghệ thuật | Ý nghĩa\n…………… | …………… | ……………', true),
      s('Gợi ý đáp án (giáo viên)', '1. [ ]\n2. [ ]\n3. [ ]', true),
    ] },
  { key: 'tro-choi', icon: '🎲', group: 'Ôn thi / chuyên đề', name: 'Trò chơi ôn tập (hỏi nhanh – thi đua theo nhóm)', use: 'Trình chiếu',
    desc: 'Dùng cùng đồng hồ và bảng điểm nhóm: thẻ khái niệm, câu hỏi nhanh, vòng tổng kết.',
    slides: () => [
      s('Luật chơi', '- Chia lớp thành 4 nhóm\n- Mỗi câu 30 giây (bấm T để bật đồng hồ)\n- Trả lời đúng: +10 điểm; sai: nhóm khác giành quyền'),
      s('Vòng 1 – Thẻ khái niệm', 'Biện pháp tu từ gọi tên sự vật này bằng tên sự vật khác có nét tương đồng là gì?\n\n(Đáp án: ẩn dụ)'),
      s('Vòng 2 – Ai nhanh hơn', 'Câu thơ "Lá vàng trước gió khẽ đưa vèo" thuộc bài thơ nào? Của ai?\n\n(Đáp án: Thu điếu – Nguyễn Khuyến)'),
      s('Vòng 3 – Về đích', 'Nêu 3 đặc trưng của thể thơ lục bát.\n\n(Đáp án: cặp câu 6 – 8; vần lưng và vần chân; luật bằng trắc ở tiếng 2, 4, 6, 8)'),
      s('Tổng kết', '- Công bố nhóm thắng\n- Điều em nhớ nhất sau trò chơi?'),
    ] },
  { key: 'viet-doan', icon: '✍️', group: 'Viết', name: 'Viết đoạn nghị luận xã hội (200 chữ): dàn ý – bài mẫu – barem', use: 'Cả hai',
    desc: 'Cấu trúc đoạn văn, dàn ý, danh sách kiểm tra và đề luyện kèm yêu cầu chấm.',
    slides: () => [
      s('Cấu trúc đoạn văn', '- Câu mở đoạn: nêu vấn đề\n- Thân đoạn: giải thích – bàn luận (lí lẽ, dẫn chứng) – phản đề\n- Câu kết đoạn: bài học nhận thức, hành động'),
      s('Dàn ý mẫu', 'Đề: Suy nghĩ về ý nghĩa của lòng biết ơn.\n- Giải thích: biết ơn là ghi nhớ công lao người giúp đỡ mình\n- Ý nghĩa: bồi đắp nhân cách, gắn kết con người\n- Dẫn chứng: Ngày Thương binh – Liệt sĩ 27/7…\n- Phản đề: phê phán lối sống vô ơn\n- Bài học'),
      s('Danh sách kiểm tra', '- Đủ khoảng 200 chữ, một đoạn văn\n- Có lí lẽ và ít nhất 1 dẫn chứng\n- Không sai chính tả, ngữ pháp\n- Có suy nghĩ riêng'),
      s('Barem chấm (2,0 điểm)', 'a. Hình thức, dung lượng: 0,25 điểm\nb. Xác định đúng vấn đề: 0,25 điểm\nc. Triển khai vấn đề: 1,0 điểm\nd. Chính tả, ngữ pháp: 0,25 điểm\nđ. Sáng tạo: 0,25 điểm', true),
      s('Đề luyện', '- Viết đoạn văn (khoảng 200 chữ) về [ ].'),
    ] },
  { key: 'viet-bai', icon: '📝', group: 'Viết', name: 'Viết bài nghị luận văn học (600 chữ): dàn ý và barem', use: 'Cả hai',
    desc: 'Mở bài, thân bài theo luận điểm, kết bài, thang điểm.',
    slides: () => [
      s('Mở bài', '- Giới thiệu tác giả, tác phẩm\n- Nêu vấn đề nghị luận'),
      s('Thân bài', '- Luận điểm 1: phân tích nội dung [ ] (trích dẫn, lí lẽ)\n- Luận điểm 2: phân tích nghệ thuật [ ]\n- Luận điểm 3: đánh giá, so sánh mở rộng'),
      s('Kết bài', '- Khẳng định giá trị tác phẩm\n- Cảm nhận, liên hệ bản thân'),
      s('Barem chấm (4,0 điểm)', 'a. Cấu trúc bài văn: 0,25 điểm\nb. Xác định đúng vấn đề: 0,5 điểm\nc. Hệ thống ý phù hợp: 0,5 điểm\nd. Triển khai vấn đề: 2,0 điểm\nđ. Chính tả, ngữ pháp: 0,25 điểm\ne. Sáng tạo: 0,5 điểm', true),
    ] },
];

export const newLesson = (t?: LessonTemplate): Lesson => ({
  id: uid(), kind: 'lesson', name: t?.name ?? 'Bài giảng mới', grade: '', topic: t?.group ?? '',
  slides: t ? t.slides() : [s('Trang 1', '')],
});

export const lessonSlides = (l: Lesson): Slide[] => [
  { cover: [l.grade, l.name] },
  ...l.slides.filter(x => !x.printOnly).map(x => ({ title: x.title, body: x.body, image: x.image, audio: x.audio })),
];
