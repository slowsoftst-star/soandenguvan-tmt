import type { Exam, Level, Question, Section } from '../types';
import { blankPassage, newQuestion, uid } from './exam';

// Ngữ liệu chỉ dùng tác phẩm đã hết thời hạn bảo hộ (tác giả mất trên 50 năm). Câu hỏi, đáp án do TMT-VĂN tự soạn.

const tl = (text: string, points: number, level: Level, outcome: string, answer: string): Question =>
  ({ ...newQuestion(), text, points, level, outcome, answer });
const tn = (text: string, options: string[], correct: number, level: Level, outcome: string, points = 0.5): Question =>
  ({ ...newQuestion(), type: 'tn', text, options, correct, points, level, outcome });
const sec = (title: string, unit: string, instruction: string, questions: Question[]): Section =>
  ({ id: uid(), title, unit, instruction, questions });
const blank = (n: number, points: number, level: Level) => Array.from({ length: n }, () => tl('', points, level, '', ''));
const blankTn = (n: number, level: Level) => Array.from({ length: n }, () => tn('', ['', '', '', ''], -1, level, ''));

const RUBRIC_DOAN = `a. Đảm bảo yêu cầu về hình thức, dung lượng đoạn văn (khoảng 200 chữ): 0,25 điểm
b. Xác định đúng vấn đề cần nghị luận: 0,25 điểm
c. Triển khai vấn đề: lựa chọn thao tác lập luận phù hợp, lí lẽ xác đáng, dẫn chứng tiêu biểu: 1,0 điểm
d. Đảm bảo chuẩn chính tả, ngữ pháp tiếng Việt: 0,25 điểm
đ. Sáng tạo: cách diễn đạt mới mẻ, suy nghĩ riêng: 0,25 điểm`;

const rubricBai = (noiDung: string) => `a. Đảm bảo cấu trúc bài văn nghị luận (mở bài, thân bài, kết bài): 0,25 điểm
b. Xác định đúng vấn đề cần nghị luận: 0,5 điểm
c. Đề xuất được hệ thống ý phù hợp: 0,5 điểm
d. Triển khai vấn đề nghị luận: 2,0 điểm
${noiDung}
đ. Đảm bảo chuẩn chính tả, ngữ pháp tiếng Việt: 0,25 điểm
e. Sáng tạo: 0,5 điểm`;

const header = (examName: string, grade: string, duration: string) => ({
  authority: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO', school: 'TRƯỜNG ', examName, schoolYear: 'NĂM HỌC 2026 - 2027', grade, duration,
});

export interface Template { key: string; name: string; desc: string; level: 'THCS' | 'THPT'; kind: 'mau' | 'khung'; build: () => Exam }

const THU_DIEU = `Ao thu lạnh lẽo nước trong veo,
Một chiếc thuyền câu bé tẻo teo.
Sóng biếc theo làn hơi gợn tí,
Lá vàng trước gió khẽ đưa vèo.
Tầng mây lơ lửng trời xanh ngắt,
Ngõ trúc quanh co khách vắng teo.
Tựa gối, buông cần lâu chẳng được,
Cá đâu đớp động dưới chân bèo.`;

const DEO_NGANG = `Bước tới Đèo Ngang bóng xế tà,
Cỏ cây chen đá, lá chen hoa.
Lom khom dưới núi tiều vài chú,
Lác đác bên sông chợ mấy nhà.
Nhớ nước đau lòng con quốc quốc,
Thương nhà mỏi miệng cái gia gia.
Dừng chân đứng lại trời non nước,
Một mảnh tình riêng ta với ta.`;

const NGAY_XUAN = `Ngày xuân con én đưa thoi,
Thiều quang chín chục đã ngoài sáu mươi.
Cỏ non xanh tận chân trời,
Cành lê trắng điểm một vài bông hoa.
Thanh minh trong tiết tháng ba,
Lễ là tảo mộ, hội là đạp thanh.
Gần xa nô nức yến anh,
Chị em sắm sửa bộ hành chơi xuân.
Dập dìu tài tử giai nhân,
Ngựa xe như nước, áo quần như nêm.
Ngổn ngang gò đống kéo lên,
Thoi vàng vó rắc, tro tiền giấy bay.
Tà tà bóng ngả về tây,
Chị em thơ thẩn dan tay ra về.
Bước dần theo ngọn tiểu khê,
Lần xem phong cảnh có bề thanh thanh.
Nao nao dòng nước uốn quanh,
Nhịp cầu nho nhỏ cuối ghềnh bắc ngang.`;

const BANH_TROI = `Thân em vừa trắng lại vừa tròn,
Bảy nổi ba chìm với nước non.
Rắn nát mặc dầu tay kẻ nặn,
Mà em vẫn giữ tấm lòng son.`;

export const TEMPLATES: Template[] = [
  {
    key: 'tn-thpt', name: 'Đề tham khảo tốt nghiệp THPT', desc: 'Cấu trúc 4 + 6: 5 câu đọc hiểu, đoạn văn 200 chữ, bài văn 600 chữ. Ngữ liệu: Thu điếu.',
    level: 'THPT', kind: 'mau',
    build: () => ({
      id: uid(), name: 'TN THPT – Thu điếu', maxScore: 10,
      header: { ...header('KỲ THI TỐT NGHIỆP TRUNG HỌC PHỔ THÔNG', 'LỚP 12', '120 phút'), school: 'ĐỀ THAM KHẢO' },
      passage: { ...blankPassage(), genre: 'Thơ', title: 'THU ĐIẾU', body: THU_DIEU, source: 'Nguyễn Khuyến, Thu điếu', note: 'Nguyễn Khuyến (1835 – 1909), hiệu Quế Sơn, quê ở làng Yên Đổ, nay thuộc tỉnh Ninh Bình; được mệnh danh là "nhà thơ của làng cảnh Việt Nam".' },
      passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [
        sec('I. ĐỌC HIỂU', 'Thơ trung đại (thất ngôn bát cú)', 'Đọc văn bản sau và thực hiện các yêu cầu:', [
          tl('Xác định thể thơ của văn bản.', 0.5, 'B', 'Nhận biết thể thơ thất ngôn bát cú Đường luật.',
            'Thể thơ: thất ngôn bát cú Đường luật.\n– Trả lời đúng: 0,5 điểm.\n– Trả lời "thất ngôn" hoặc "Đường luật": 0,25 điểm.'),
          tl('Chỉ ra ít nhất ba hình ảnh thiên nhiên mùa thu trong bốn câu thơ đầu.', 0.5, 'B', 'Nhận biết hình ảnh thơ.',
            'Ao thu lạnh lẽo, nước trong veo, chiếc thuyền câu bé tẻo teo, sóng biếc gợn tí, lá vàng đưa vèo.\n– Nêu đúng 3 hình ảnh trở lên: 0,5 điểm; 1–2 hình ảnh: 0,25 điểm.'),
          tl('Nêu tác dụng của việc gieo vần "eo" (veo, teo, vèo, teo, bèo) trong bài thơ.', 1, 'H', 'Phân tích được tác dụng của vần, nhịp trong thơ.',
            '– Vần "eo" là vần hẹp, gợi không gian thu nhỏ dần, tĩnh lặng, vắng vẻ: 0,5 điểm.\n– Góp phần diễn tả tâm trạng cô quạnh, uẩn khúc của nhà thơ; tạo nhạc điệu đặc sắc: 0,5 điểm.'),
          tl('Hai câu thơ "Tựa gối, buông cần lâu chẳng được, / Cá đâu đớp động dưới chân bèo." thể hiện tâm trạng gì của nhân vật trữ tình?', 1, 'H', 'Hiểu được tâm trạng, cảm xúc của nhân vật trữ tình.',
            '– Tư thế câu cá nhưng tâm không đặt vào việc câu: nhà thơ đang chìm trong suy tư: 0,5 điểm.\n– Tâm trạng buồn, cô đơn, nỗi niềm thời thế của một nhà nho thanh cao, bất lực trước thời cuộc: 0,5 điểm.'),
          tl('Từ bài thơ, anh/chị rút ra thông điệp gì về sự gắn bó với quê hương? Vì sao?', 1, 'VD', 'Rút ra được thông điệp, bài học có ý nghĩa với bản thân.',
            '– Nêu thông điệp hợp lí (trân trọng vẻ đẹp bình dị của quê hương, giữ tâm hồn trong sạch…): 0,5 điểm.\n– Lí giải thuyết phục: 0,5 điểm.'),
        ]),
        sec('II. VIẾT', 'Viết đoạn văn nghị luận xã hội; bài văn nghị luận văn học', '', [
          tl('Viết đoạn văn (khoảng 200 chữ) trình bày suy nghĩ của anh/chị về ý nghĩa của những khoảng lặng trong cuộc sống hiện đại.', 2, 'VD',
            'Viết được đoạn văn nghị luận về một vấn đề xã hội.', RUBRIC_DOAN),
          tl('Viết bài văn nghị luận (khoảng 600 chữ) phân tích bức tranh mùa thu và tâm trạng của nhà thơ trong bài "Thu điếu" (Nguyễn Khuyến).', 4, 'VD',
            'Viết được bài văn nghị luận phân tích một tác phẩm thơ.',
            rubricBai('– Bức tranh thu làng quê Bắc Bộ: trong trẻo, tĩnh lặng, đường nét thanh, màu sắc dịu.\n– Không gian thu hẹp dần, gợi cảm giác vắng lặng; nghệ thuật lấy động tả tĩnh.\n– Tâm trạng buồn, cô đơn, nỗi niềm thời thế; tấm lòng yêu quê hương, đất nước.\n– Nghệ thuật: thể thơ Đường luật, vần "eo", ngôn ngữ giản dị, tinh tế.')),
        ]),
      ],
    }),
  },
  {
    key: 'ck-thcs', name: 'Kiểm tra cuối kì · THCS', desc: '8 câu trắc nghiệm + 2 câu tự luận đọc hiểu, 1 bài viết. Ngữ liệu: Qua Đèo Ngang.',
    level: 'THCS', kind: 'mau',
    build: () => ({
      id: uid(), name: 'Cuối kì THCS – Qua Đèo Ngang', maxScore: 10,
      header: header('KIỂM TRA CUỐI HỌC KÌ I', 'LỚP 8', '90 phút'),
      passage: { ...blankPassage(), genre: 'Thơ', title: 'QUA ĐÈO NGANG', body: DEO_NGANG, source: 'Bà Huyện Thanh Quan, Qua Đèo Ngang', note: 'Bà Huyện Thanh Quan, tên thật là Nguyễn Thị Hinh, sống ở thế kỉ XIX, quê ở làng Nghi Tàm, Hà Nội.' },
      passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [
        sec('I. ĐỌC HIỂU', 'Thơ thất ngôn bát cú Đường luật', 'Đọc văn bản sau và thực hiện các yêu cầu từ câu 1 đến câu 10:', [
          tn('Bài thơ được viết theo thể thơ nào?', ['Thất ngôn tứ tuyệt', 'Thất ngôn bát cú Đường luật', 'Lục bát', 'Song thất lục bát'], 1, 'B', 'Nhận biết thể thơ.'),
          tn('Tác giả đến Đèo Ngang vào thời điểm nào?', ['Buổi sáng sớm', 'Giữa trưa', 'Lúc chiều tà', 'Đêm khuya'], 2, 'B', 'Nhận biết thời gian, không gian trong bài thơ.'),
          tn('Những từ láy nào xuất hiện trong câu thơ thứ ba và thứ tư?', ['Lom khom, lác đác', 'Quốc quốc, gia gia', 'Chen đá, chen hoa', 'Non nước, tình riêng'], 0, 'B', 'Nhận biết từ láy.'),
          tn('Biện pháp tu từ nổi bật trong hai câu "Lom khom dưới núi tiều vài chú, / Lác đác bên sông chợ mấy nhà" là gì?', ['So sánh', 'Đảo ngữ', 'Hoán dụ', 'Nhân hóa'], 1, 'B', 'Nhận biết biện pháp tu từ đảo ngữ.'),
          tn('Cách dùng "con quốc quốc", "cái gia gia" có tác dụng gì?', ['Gợi âm thanh vui tươi của núi rừng', 'Chơi chữ đồng âm, gợi nỗi nhớ nước, thương nhà', 'Miêu tả sự đông đúc của chim chóc', 'Thể hiện niềm vui khi đi xa'], 1, 'H', 'Hiểu tác dụng của biện pháp chơi chữ.'),
          tn('Cảnh Đèo Ngang hiện lên như thế nào?', ['Tấp nập, đông vui', 'Hoang sơ, vắng lặng, thưa thớt sự sống', 'Tươi tắn, rực rỡ', 'Hùng vĩ, dữ dội'], 1, 'H', 'Hiểu đặc điểm bức tranh thiên nhiên.'),
          tn('Cụm từ "ta với ta" trong câu cuối thể hiện điều gì?', ['Niềm vui đoàn tụ', 'Nỗi cô đơn tột cùng của nhà thơ', 'Tình bạn gắn bó', 'Sự tự tin của nhà thơ'], 1, 'H', 'Hiểu ý nghĩa của từ ngữ, hình ảnh.'),
          tn('Tâm trạng chủ đạo của nhà thơ trong bài là gì?', ['Buồn, cô đơn, hoài cổ', 'Vui tươi, phấn chấn', 'Giận dữ, phẫn uất', 'Bình thản, vô tư'], 0, 'H', 'Hiểu tâm trạng nhân vật trữ tình.'),
          tl('Nêu tác dụng của phép đối trong hai câu thơ thứ năm và thứ sáu.', 1, 'H', 'Phân tích được tác dụng của phép đối.',
            '– Chỉ ra phép đối: "Nhớ nước đau lòng" – "Thương nhà mỏi miệng"; "con quốc quốc" – "cái gia gia": 0,5 điểm.\n– Tác dụng: nhấn mạnh nỗi nhớ nước thương nhà da diết; tạo sự cân đối, nhịp nhàng: 0,5 điểm.'),
          tl('Từ tình cảm của tác giả trong bài thơ, em hãy viết 5 – 7 dòng nêu suy nghĩ về tình yêu quê hương của tuổi trẻ hôm nay.', 1, 'VD', 'Liên hệ được bài học với bản thân.',
            '– Đảm bảo hình thức, dung lượng: 0,25 điểm.\n– Nêu được biểu hiện, ý nghĩa của tình yêu quê hương với tuổi trẻ: 0,5 điểm.\n– Liên hệ hành động cụ thể của bản thân: 0,25 điểm.'),
        ]),
        sec('II. VIẾT', 'Viết bài văn phân tích một tác phẩm thơ', '', [
          tl('Viết bài văn phân tích bài thơ "Qua Đèo Ngang" của Bà Huyện Thanh Quan.', 4, 'VD', 'Viết được bài văn phân tích một tác phẩm thơ.',
            `a. Đảm bảo cấu trúc bài văn (mở bài, thân bài, kết bài): 0,25 điểm
b. Xác định đúng vấn đề cần phân tích: 0,25 điểm
c. Triển khai vấn đề: 2,5 điểm
– Giới thiệu tác giả, tác phẩm.
– Cảnh Đèo Ngang lúc chiều tà: hoang sơ, vắng lặng; nghệ thuật đảo ngữ, từ láy.
– Tâm trạng nhớ nước, thương nhà, cô đơn của nhà thơ; nghệ thuật chơi chữ, phép đối.
– Đánh giá giá trị nội dung, nghệ thuật.
d. Chính tả, ngữ pháp: 0,5 điểm
e. Sáng tạo: 0,5 điểm`),
        ]),
      ],
    }),
  },
  {
    key: 'ck-thpt', name: 'Kiểm tra cuối kì · THPT', desc: 'Đọc hiểu 4 điểm, viết 6 điểm. Ngữ liệu: trích Truyện Kiều (Cảnh ngày xuân).',
    level: 'THPT', kind: 'mau',
    build: () => ({
      id: uid(), name: 'Cuối kì THPT – Cảnh ngày xuân', maxScore: 10,
      header: header('KIỂM TRA CUỐI HỌC KÌ II', 'LỚP 10', '90 phút'),
      passage: { ...blankPassage(), genre: 'Thơ', title: 'CẢNH NGÀY XUÂN', body: NGAY_XUAN, source: 'Nguyễn Du, Truyện Kiều', note: 'Đoạn trích nằm ở phần đầu Truyện Kiều, miêu tả cảnh chị em Thúy Kiều đi chơi xuân trong tiết Thanh minh.', columns: 2, numbering: 'every5' },
      passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [
        sec('I. ĐỌC HIỂU', 'Truyện thơ Nôm', 'Đọc đoạn trích sau và thực hiện các yêu cầu:', [
          tl('Đoạn trích được viết theo thể thơ nào?', 0.5, 'B', 'Nhận biết thể thơ lục bát.', 'Thể thơ lục bát: 0,5 điểm.'),
          tl('Liệt kê những hoạt động của lễ hội trong tiết Thanh minh được nhắc đến trong đoạn trích.', 0.5, 'B', 'Nhận biết chi tiết trong văn bản.',
            'Tảo mộ (sửa sang phần mộ), đạp thanh (đi chơi xuân), sắm sửa bộ hành, rắc thoi vàng, đốt tiền giấy.\n– Nêu đủ 2 hoạt động chính (tảo mộ, đạp thanh): 0,5 điểm; nêu 1: 0,25 điểm.'),
          tl('Nhận xét về màu sắc và đường nét của bức tranh xuân trong hai câu "Cỏ non xanh tận chân trời, / Cành lê trắng điểm một vài bông hoa."', 1, 'H', 'Phân tích được hình ảnh, ngôn ngữ thơ.',
            '– Màu xanh của cỏ làm nền, điểm xuyết màu trắng của hoa lê: hài hòa, trong trẻo: 0,5 điểm.\n– Không gian khoáng đạt, tràn đầy sức sống; bút pháp chấm phá cổ điển: 0,5 điểm.'),
          tl('Các từ láy "tà tà", "thơ thẩn", "thanh thanh", "nao nao", "nho nhỏ" ở cuối đoạn trích gợi tâm trạng gì của con người?', 1, 'H', 'Hiểu được tác dụng của từ láy trong việc biểu đạt tâm trạng.',
            '– Cảnh vật nhạt dần, lặng dần theo bước chân người về: 0,5 điểm.\n– Gợi tâm trạng bâng khuâng, xao xuyến, linh cảm điều sắp xảy ra: 0,5 điểm.'),
          tl('Anh/chị có suy nghĩ gì về việc gìn giữ những nét đẹp lễ hội truyền thống hiện nay?', 1, 'VD', 'Liên hệ, vận dụng vào thực tiễn.',
            '– Nêu suy nghĩ hợp lí, tích cực: 0,5 điểm.\n– Lí giải, nêu việc làm cụ thể: 0,5 điểm.'),
        ]),
        sec('II. VIẾT', 'Viết đoạn văn nghị luận văn học; bài văn nghị luận xã hội', '', [
          tl('Viết đoạn văn (khoảng 200 chữ) phân tích bức tranh thiên nhiên mùa xuân trong bốn câu thơ đầu của đoạn trích.', 2, 'VD',
            'Viết được đoạn văn phân tích một đoạn thơ.', RUBRIC_DOAN),
          tl('Viết bài văn nghị luận (khoảng 600 chữ) trình bày quan điểm của anh/chị về vai trò của văn hóa truyền thống đối với người trẻ trong thời đại số.', 4, 'VD',
            'Viết được bài văn nghị luận về một vấn đề xã hội.',
            rubricBai('– Giải thích văn hóa truyền thống, thời đại số.\n– Vai trò: tạo bản sắc, điểm tựa tinh thần, nền tảng hội nhập.\n– Bàn luận mở rộng: phê phán lối sống quay lưng với truyền thống; tránh bảo thủ.\n– Bài học nhận thức và hành động của người trẻ.')),
        ]),
      ],
    }),
  },
  {
    key: 'ts10', name: 'Tuyển sinh vào lớp 10', desc: 'Đọc hiểu 4 câu, đoạn văn nghị luận xã hội, bài văn nghị luận văn học. Ngữ liệu: Bánh trôi nước.',
    level: 'THCS', kind: 'mau',
    build: () => ({
      id: uid(), name: 'Tuyển sinh 10 – Bánh trôi nước', maxScore: 10,
      header: header('KỲ THI TUYỂN SINH VÀO LỚP 10 THPT', 'Dành cho thí sinh lớp 9', '120 phút'),
      passage: { ...blankPassage(), genre: 'Thơ', title: 'BÁNH TRÔI NƯỚC', body: BANH_TROI, source: 'Hồ Xuân Hương, Bánh trôi nước', note: 'Hồ Xuân Hương (cuối thế kỉ XVIII – đầu thế kỉ XIX) được mệnh danh là "Bà chúa thơ Nôm".' },
      passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [
        sec('I. ĐỌC HIỂU', 'Thơ Nôm Đường luật (thất ngôn tứ tuyệt)', 'Đọc văn bản sau và thực hiện các yêu cầu:', [
          tl('Xác định thể thơ và phương thức biểu đạt chính của bài thơ.', 1, 'B', 'Nhận biết thể thơ, phương thức biểu đạt.',
            '– Thể thơ: thất ngôn tứ tuyệt (Đường luật): 0,5 điểm.\n– Phương thức biểu đạt chính: biểu cảm: 0,5 điểm.'),
          tl('Bài thơ có hai lớp nghĩa. Hãy chỉ ra hai lớp nghĩa đó.', 1, 'H', 'Hiểu được nghĩa tả thực và nghĩa ẩn dụ.',
            '– Nghĩa tả thực: miêu tả chiếc bánh trôi nước (trắng, tròn, luộc chìm nổi): 0,5 điểm.\n– Nghĩa ẩn dụ: vẻ đẹp, thân phận chìm nổi và phẩm chất son sắt của người phụ nữ xưa: 0,5 điểm.'),
          tl('Nêu tác dụng của thành ngữ "bảy nổi ba chìm" trong câu thơ thứ hai.', 1, 'H', 'Phân tích tác dụng của thành ngữ.',
            '– Gợi sự long đong, lận đận, chìm nổi: 0,5 điểm.\n– Nhấn mạnh thân phận bấp bênh, không tự quyết định được của người phụ nữ; ngôn ngữ dân gian gần gũi: 0,5 điểm.'),
          tl('Câu thơ "Mà em vẫn giữ tấm lòng son" gợi cho em suy nghĩ gì về việc giữ gìn phẩm giá của bản thân?', 1, 'VD', 'Liên hệ, rút ra bài học.',
            '– Nêu suy nghĩ hợp lí về việc giữ gìn phẩm giá trong mọi hoàn cảnh: 0,5 điểm.\n– Lí giải, liên hệ bản thân: 0,5 điểm.'),
        ]),
        sec('II. VIẾT', 'Viết đoạn văn nghị luận xã hội; bài văn nghị luận văn học', '', [
          tl('Viết đoạn văn (khoảng 200 chữ) trình bày suy nghĩ của em về lòng tự trọng của tuổi trẻ.', 2, 'VD', 'Viết được đoạn văn nghị luận xã hội.', RUBRIC_DOAN),
          tl('Viết bài văn phân tích vẻ đẹp và thân phận người phụ nữ trong bài thơ "Bánh trôi nước" của Hồ Xuân Hương.', 4, 'VD', 'Viết được bài văn phân tích một tác phẩm thơ.',
            rubricBai('– Vẻ đẹp hình thể: trắng, tròn; cách xưng "em" tự tin, tự hào.\n– Thân phận chìm nổi, phụ thuộc ("rắn nát mặc dầu tay kẻ nặn").\n– Phẩm chất son sắt, thủy chung; tiếng nói khẳng định giá trị người phụ nữ.\n– Nghệ thuật: hai lớp nghĩa, thành ngữ dân gian, kết cấu "mà… vẫn…".')),
        ]),
      ],
    }),
  },
  {
    key: 'khung-thpt', name: 'Khung trống · THPT (4 + 6)', desc: 'Đọc hiểu 5 câu (0,5 – 0,5 – 1 – 1 – 1), Viết 2 câu (2 + 4).',
    level: 'THPT', kind: 'khung',
    build: () => ({
      id: uid(), name: 'Đề mới THPT', maxScore: 10, header: header('KIỂM TRA CUỐI HỌC KÌ I', 'LỚP 11', '90 phút'),
      passage: { ...blankPassage(), genre: 'Thơ', title: '', body: '', source: '', note: '' },
      passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [
        sec('I. ĐỌC HIỂU', 'Đọc hiểu văn bản', 'Đọc văn bản sau và thực hiện các yêu cầu:', [...blank(2, 0.5, 'B'), ...blank(2, 1, 'H'), ...blank(1, 1, 'VD')]),
        sec('II. VIẾT', 'Viết đoạn văn; bài văn nghị luận', '', [...blank(1, 2, 'VD'), ...blank(1, 4, 'VD')]),
      ],
    }),
  },
  {
    key: 'khung-thcs', name: 'Khung trống · THCS (6 + 4)', desc: '8 câu trắc nghiệm (0,5đ) + 2 câu tự luận (1đ), Viết 1 bài (4đ).',
    level: 'THCS', kind: 'khung',
    build: () => ({
      id: uid(), name: 'Đề mới THCS', maxScore: 10, header: header('KIỂM TRA GIỮA HỌC KÌ I', 'LỚP 6', '90 phút'),
      passage: { ...blankPassage(), genre: 'Truyện', title: '', body: '', source: '', note: '' },
      passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [
        sec('I. ĐỌC HIỂU', 'Đọc hiểu văn bản', 'Đọc văn bản sau và thực hiện các yêu cầu:', [...blankTn(4, 'B'), ...blankTn(4, 'H'), ...blank(1, 1, 'H'), ...blank(1, 1, 'VD')]),
        sec('II. VIẾT', 'Viết bài văn', '', blank(1, 4, 'VD')),
      ],
    }),
  },
  {
    key: 'khung-hsg', name: 'Khung trống · Học sinh giỏi (20 điểm)', desc: 'Câu 1 nghị luận xã hội 8 điểm, câu 2 nghị luận văn học 12 điểm.',
    level: 'THPT', kind: 'khung',
    build: () => ({
      id: uid(), name: 'Đề HSG', maxScore: 20, header: header('KỲ THI CHỌN HỌC SINH GIỎI CẤP TỈNH', 'LỚP 12', '180 phút'),
      passage: { ...blankPassage(), genre: 'Văn bản nghị luận', title: '', body: '', source: '', note: '' },
      passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [
        sec('Câu 1', 'Nghị luận xã hội', '', blank(1, 8, 'VD')),
        sec('Câu 2', 'Nghị luận văn học', '', blank(1, 12, 'VD')),
      ],
    }),
  },
  {
    key: 'khung-15p', name: 'Khung trống · Kiểm tra 15 phút', desc: 'Đọc hiểu ngắn 3 câu (3 + 3 + 4 điểm).',
    level: 'THCS', kind: 'khung',
    build: () => ({
      id: uid(), name: 'Kiểm tra 15 phút', maxScore: 10, header: header('KIỂM TRA 15 PHÚT', 'LỚP 7', '15 phút'),
      passage: { ...blankPassage(), genre: 'Thơ' }, passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [sec('I. ĐỌC HIỂU', 'Đọc hiểu văn bản', 'Đọc văn bản sau và trả lời câu hỏi:', [...blank(1, 3, 'B'), ...blank(1, 3, 'H'), ...blank(1, 4, 'VD')])],
    }),
  },
  {
    key: 'khung-chuyen', name: 'Khung trống · Tuyển sinh 10 chuyên Văn', desc: 'Câu 1 nghị luận xã hội 4 điểm, câu 2 nghị luận văn học 6 điểm.',
    level: 'THCS', kind: 'khung',
    build: () => ({
      id: uid(), name: 'Đề chuyên Văn', maxScore: 10, header: header('KỲ THI TUYỂN SINH VÀO LỚP 10 CHUYÊN – MÔN CHUYÊN NGỮ VĂN', 'Dành cho thí sinh lớp 9', '150 phút'),
      passage: { ...blankPassage(), genre: 'Văn bản nghị luận' }, passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [sec('Câu 1', 'Nghị luận xã hội', '', blank(1, 4, 'VD')), sec('Câu 2', 'Nghị luận văn học', '', blank(1, 6, 'VD'))],
    }),
  },
  {
    key: 'khung-viet', name: 'Khung trống · Đề viết (bài văn)', desc: 'Một đề viết bài văn 10 điểm, dùng cho bài viết giữa/cuối kì.',
    level: 'THPT', kind: 'khung',
    build: () => ({
      id: uid(), name: 'Đề viết', maxScore: 10, header: header('BÀI VIẾT SỐ 1', 'LỚP 10', '90 phút'),
      passage: blankPassage(), passage2: null, images: [], style: { font: 'Times New Roman', size: 13 },
      sections: [sec('VIẾT', 'Viết bài văn', '', blank(1, 10, 'VD'))],
    }),
  },
];