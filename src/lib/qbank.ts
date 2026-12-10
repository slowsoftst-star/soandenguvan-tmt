import type { Level } from '../types';

// Mẫu câu hỏi đọc hiểu theo mức độ và thể loại; [ ] là chỗ thầy cô điền.
export interface QTemplate { level: Level; genre: string; text: string; outcome: string; answer: string; points: number }

const q = (level: Level, genre: string, text: string, outcome: string, answer: string, points = level === 'B' ? 0.5 : 1): QTemplate =>
  ({ level, genre, text, outcome, answer, points });

export const QUESTION_TEMPLATES: QTemplate[] = [
  // Biết
  q('B', 'Chung', 'Xác định phương thức biểu đạt chính của văn bản.', 'Nhận biết phương thức biểu đạt.', 'Phương thức biểu đạt chính: [ ].\n– Trả lời đúng: 0,5 điểm.'),
  q('B', 'Thơ', 'Xác định thể thơ của văn bản.', 'Nhận biết thể thơ.', 'Thể thơ: [ ].\n– Trả lời đúng: 0,5 điểm.'),
  q('B', 'Thơ', 'Chỉ ra những hình ảnh [ ] được nhắc đến trong khổ thơ [ ].', 'Nhận biết hình ảnh thơ.', 'Các hình ảnh: [ ], [ ], [ ].\n– Nêu đủ 3 hình ảnh: 0,5 điểm; 1–2 hình ảnh: 0,25 điểm.'),
  q('B', 'Thơ', 'Xác định nhân vật trữ tình trong bài thơ.', 'Nhận biết nhân vật trữ tình.', 'Nhân vật trữ tình: [ ].\n– Trả lời đúng: 0,5 điểm.'),
  q('B', 'Thơ', 'Chỉ ra cách gieo vần và ngắt nhịp trong [ ] câu thơ đầu.', 'Nhận biết vần, nhịp.', '– Vần: [ ] (0,25 điểm).\n– Nhịp: [ ] (0,25 điểm).'),
  q('B', 'Truyện', 'Xác định ngôi kể và người kể chuyện của văn bản.', 'Nhận biết ngôi kể, người kể chuyện.', '– Ngôi kể: [ ] (0,25 điểm).\n– Người kể chuyện: [ ] (0,25 điểm).'),
  q('B', 'Truyện', 'Chỉ ra những chi tiết miêu tả [ngoại hình / hành động] của nhân vật [ ].', 'Nhận biết chi tiết miêu tả nhân vật.', 'Các chi tiết: [ ], [ ].\n– Nêu đúng 2 chi tiết trở lên: 0,5 điểm; 1 chi tiết: 0,25 điểm.'),
  q('B', 'Truyện', 'Tóm tắt sự việc chính được kể trong đoạn trích (khoảng 2 – 3 câu).', 'Nhận biết sự việc, cốt truyện.', 'Sự việc chính: [ ].\n– Tóm tắt đúng, đủ ý: 0,5 điểm.'),
  q('B', 'Kí', 'Xác định cái "tôi" (người trần thuật) và đối tượng được ghi chép trong văn bản.', 'Nhận biết đặc trưng của kí.', '– Người trần thuật: [ ] (0,25 điểm).\n– Đối tượng: [ ] (0,25 điểm).'),
  q('B', 'Văn bản nghị luận', 'Xác định luận đề của văn bản.', 'Nhận biết luận đề.', 'Luận đề: [ ].\n– Trả lời đúng: 0,5 điểm.'),
  q('B', 'Văn bản nghị luận', 'Chỉ ra một bằng chứng được tác giả sử dụng trong đoạn [ ].', 'Nhận biết bằng chứng.', 'Bằng chứng: [ ].\n– Trả lời đúng: 0,5 điểm.'),
  q('B', 'Văn bản thông tin', 'Chỉ ra phương tiện phi ngôn ngữ được sử dụng trong văn bản (nếu có) và thông tin chính mà nó thể hiện.', 'Nhận biết phương tiện phi ngôn ngữ.', '– Phương tiện: [ ] (0,25 điểm).\n– Thông tin: [ ] (0,25 điểm).'),
  // Hiểu
  q('H', 'Chung', 'Nêu tác dụng của biện pháp tu từ [ ] được sử dụng trong câu [ ].', 'Phân tích tác dụng của biện pháp tu từ.', '– Chỉ ra biện pháp tu từ: [ ] (0,25 điểm).\n– Tác dụng: làm cho câu văn/câu thơ sinh động, gợi hình, gợi cảm (0,25 điểm); nhấn mạnh [ ] (0,25 điểm); thể hiện tình cảm, thái độ của tác giả [ ] (0,25 điểm).'),
  q('H', 'Chung', 'Anh/chị hiểu như thế nào về câu "[ ]"?', 'Hiểu nghĩa của câu văn/câu thơ.', '– Nghĩa tường minh: [ ] (0,5 điểm).\n– Nghĩa hàm ẩn: [ ] (0,5 điểm).'),
  q('H', 'Chung', 'Nêu chủ đề của văn bản.', 'Hiểu chủ đề văn bản.', 'Chủ đề: [ ].\n– Nêu đúng chủ đề: 1,0 điểm; nêu chung chung: 0,5 điểm.'),
  q('H', 'Thơ', 'Nhận xét về tình cảm, cảm xúc của nhân vật trữ tình được thể hiện trong khổ thơ [ ].', 'Hiểu tình cảm, cảm xúc của nhân vật trữ tình.', '– Tình cảm: [ ] (0,5 điểm).\n– Nhận xét, đánh giá: [ ] (0,5 điểm).'),
  q('H', 'Thơ', 'Phân tích tác dụng của một hình ảnh thơ mà anh/chị ấn tượng nhất.', 'Phân tích được hình ảnh thơ.', '– Chỉ ra hình ảnh: 0,25 điểm.\n– Phân tích ý nghĩa, tác dụng hợp lí: 0,75 điểm.'),
  q('H', 'Thơ', 'Nêu tác dụng của vần, nhịp trong đoạn thơ.', 'Phân tích tác dụng của vần, nhịp.', '– Tạo nhạc điệu: 0,5 điểm.\n– Góp phần thể hiện cảm xúc [ ]: 0,5 điểm.'),
  q('H', 'Truyện', 'Phân tích tác dụng của chi tiết [ ] trong văn bản.', 'Hiểu ý nghĩa của chi tiết tiêu biểu.', '– Ý nghĩa của chi tiết với nhân vật: 0,5 điểm.\n– Với chủ đề tác phẩm: 0,5 điểm.'),
  q('H', 'Truyện', 'Nhận xét về tính cách của nhân vật [ ] qua đoạn trích.', 'Hiểu đặc điểm nhân vật.', '– Tính cách: [ ] (0,5 điểm).\n– Căn cứ từ chi tiết: [ ] (0,5 điểm).'),
  q('H', 'Truyện', 'Nêu tác dụng của ngôi kể được sử dụng trong văn bản.', 'Hiểu tác dụng của ngôi kể.', '– Tạo tính khách quan / chân thực: 0,5 điểm.\n– Giúp thể hiện tâm trạng, cái nhìn của nhân vật: 0,5 điểm.'),
  q('H', 'Kịch', 'Xung đột kịch trong đoạn trích được thể hiện như thế nào?', 'Hiểu xung đột kịch.', '– Xác định xung đột: [ ] (0,5 điểm).\n– Biểu hiện qua lời thoại, hành động: [ ] (0,5 điểm).'),
  q('H', 'Văn bản nghị luận', 'Nhận xét về cách tác giả sử dụng lí lẽ và bằng chứng trong đoạn [ ].', 'Hiểu cách lập luận.', '– Lí lẽ: [ ] (0,5 điểm).\n– Bằng chứng: tiêu biểu, xác thực, tăng sức thuyết phục (0,5 điểm).'),
  q('H', 'Văn bản thông tin', 'Nêu tác dụng của cách trình bày thông tin [theo trình tự thời gian / nguyên nhân – kết quả] trong văn bản.', 'Hiểu cách trình bày thông tin.', '– Giúp người đọc theo dõi dễ dàng: 0,5 điểm.\n– Làm nổi bật thông tin chính: 0,5 điểm.'),
  // Vận dụng
  q('VD', 'Chung', 'Thông điệp nào trong văn bản có ý nghĩa nhất đối với anh/chị? Vì sao?', 'Rút ra thông điệp, bài học.', '– Nêu thông điệp phù hợp: 0,5 điểm.\n– Lí giải thuyết phục: 0,5 điểm.'),
  q('VD', 'Chung', 'Anh/chị có đồng tình với quan điểm "[ ]" không? Vì sao?', 'Bày tỏ quan điểm cá nhân.', '– Nêu rõ quan điểm (đồng tình / không đồng tình / đồng tình một phần): 0,25 điểm.\n– Lí giải hợp lí, thuyết phục: 0,75 điểm.'),
  q('VD', 'Chung', 'Từ văn bản, hãy viết đoạn văn (khoảng 5 – 7 dòng) trình bày suy nghĩ của anh/chị về [ ].', 'Vận dụng viết đoạn văn ngắn.', '– Đảm bảo hình thức, dung lượng: 0,25 điểm.\n– Nội dung đúng hướng, có lí lẽ: 0,5 điểm.\n– Liên hệ bản thân: 0,25 điểm.'),
  q('VD', 'Chung', 'Nếu được gặp [nhân vật / tác giả], anh/chị sẽ nói điều gì? Vì sao?', 'Liên hệ, sáng tạo.', '– Lời nói phù hợp với văn bản: 0,5 điểm.\n– Lí giải: 0,5 điểm.'),
  q('VD', 'Thơ', 'So sánh cách thể hiện [hình ảnh / cảm xúc] trong văn bản với một tác phẩm khác cùng đề tài mà anh/chị đã học.', 'So sánh, kết nối văn bản.', '– Chỉ ra điểm giống: 0,5 điểm.\n– Chỉ ra điểm khác, lí giải: 0,5 điểm.'),
  q('VD', 'Truyện', 'Hãy tưởng tượng và viết một kết thúc khác cho câu chuyện (khoảng 5 – 7 dòng).', 'Sáng tạo dựa trên văn bản.', '– Kết thúc hợp lí với logic truyện: 0,5 điểm.\n– Sáng tạo, có ý nghĩa: 0,5 điểm.'),
  q('VD', 'Truyện', 'Bài học về cách ứng xử mà anh/chị rút ra từ hành động của nhân vật [ ].', 'Rút ra bài học ứng xử.', '– Nêu bài học: 0,5 điểm.\n– Lí giải, liên hệ: 0,5 điểm.'),
  q('VD', 'Văn bản nghị luận', 'Theo anh/chị, giải pháp nào hiệu quả nhất để [ ] (nêu 2 giải pháp)?', 'Đề xuất giải pháp.', '– Mỗi giải pháp hợp lí: 0,5 điểm.'),
  q('VD', 'Văn bản thông tin', 'Thông tin trong văn bản giúp anh/chị điều chỉnh suy nghĩ hoặc hành động gì?', 'Vận dụng thông tin vào đời sống.', '– Nêu điều chỉnh cụ thể: 0,5 điểm.\n– Lí giải: 0,5 điểm.'),
  q('VD', 'Kịch', 'Nếu đóng vai nhân vật [ ], anh/chị sẽ thể hiện lời thoại "[ ]" với giọng điệu, cử chỉ như thế nào? Vì sao?', 'Vận dụng hiểu biết về kịch.', '– Giọng điệu, cử chỉ phù hợp: 0,5 điểm.\n– Lí giải: 0,5 điểm.'),
  q('VD', 'Kí', 'Từ văn bản, anh/chị cần làm gì để gìn giữ vẻ đẹp của [ ]?', 'Liên hệ hành động.', '– Nêu ít nhất 2 việc làm cụ thể: 0,5 điểm.\n– Lí giải: 0,5 điểm.'),
];

const DOAN = (topic: string) => `a. Đảm bảo yêu cầu về hình thức, dung lượng đoạn văn (khoảng 200 chữ): 0,25 điểm
b. Xác định đúng vấn đề cần nghị luận: ${topic}: 0,25 điểm
c. Triển khai vấn đề: lựa chọn thao tác lập luận phù hợp, lí lẽ xác đáng, dẫn chứng tiêu biểu: 1,0 điểm
d. Đảm bảo chuẩn chính tả, ngữ pháp tiếng Việt: 0,25 điểm
đ. Sáng tạo: cách diễn đạt mới mẻ, suy nghĩ riêng: 0,25 điểm`;

const BAI = (topic: string, ideas: string) => `a. Đảm bảo cấu trúc bài văn nghị luận (mở bài, thân bài, kết bài): 0,25 điểm
b. Xác định đúng vấn đề cần nghị luận: ${topic}: 0,5 điểm
c. Đề xuất được hệ thống ý phù hợp: 0,5 điểm
d. Triển khai vấn đề nghị luận: 2,0 điểm
${ideas}
đ. Đảm bảo chuẩn chính tả, ngữ pháp tiếng Việt: 0,25 điểm
e. Sáng tạo: 0,5 điểm`;

export interface RubricTemplate { key: string; name: string; points: number; text: string }
export const RUBRIC_TEMPLATES: RubricTemplate[] = [
  { key: 'doan-xh', name: 'Đoạn văn nghị luận xã hội 200 chữ (2 điểm)', points: 2, text: DOAN('[ ]') },
  { key: 'doan-vh', name: 'Đoạn văn nghị luận văn học 200 chữ (2 điểm)', points: 2, text: DOAN('[nét đặc sắc nội dung / nghệ thuật của đoạn trích]') },
  { key: 'bai-vh', name: 'Bài văn nghị luận văn học 600 chữ (4 điểm)', points: 4, text: BAI('[ ]', '– Giới thiệu tác giả, tác phẩm, vấn đề nghị luận.\n– Phân tích [nội dung]: [ ].\n– Phân tích [nghệ thuật]: [ ].\n– Đánh giá chung.') },
  { key: 'bai-xh', name: 'Bài văn nghị luận xã hội 600 chữ (4 điểm)', points: 4, text: BAI('[ ]', '– Giải thích vấn đề.\n– Bàn luận: biểu hiện, ý nghĩa, dẫn chứng.\n– Phản đề, mở rộng vấn đề.\n– Bài học nhận thức và hành động.') },
  { key: 'bai-thcs', name: 'Bài văn THCS (4 điểm)', points: 4, text: `a. Đảm bảo cấu trúc bài văn (mở bài, thân bài, kết bài): 0,25 điểm
b. Xác định đúng yêu cầu của đề: 0,25 điểm
c. Triển khai nội dung: 2,5 điểm
– [ý 1]
– [ý 2]
– [ý 3]
d. Chính tả, ngữ pháp: 0,5 điểm
e. Sáng tạo: 0,5 điểm` },
];
