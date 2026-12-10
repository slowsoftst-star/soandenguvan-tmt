import type { Passage } from '../types';
import { blankPassage } from './exam';

// Kho ngữ liệu mẫu. Chỉ gồm: tác phẩm đã hết thời hạn bảo hộ (tác giả mất trên 50 năm, văn học dân gian)
// và văn bản do TMT-VĂN tự soạn (ghi rõ). Thầy cô đối chiếu với SGK/bản in trước khi dùng cho đề chính thức.
export interface PassageItem extends Partial<Passage> { key: string; title: string; author: string; level: 'THCS' | 'THPT' | 'THCS & THPT'; genre: string; body: string }

const SELF = 'Văn bản tự soạn (TMT-VĂN), dùng tự do';

export const PASSAGES: PassageItem[] = [
  { key: 'ca-dao-que', title: 'CA DAO VỀ QUÊ HƯƠNG', author: 'Ca dao Việt Nam', level: 'THCS', genre: 'Thơ', layout: 'lucbat', source: 'Ca dao Việt Nam', body: `Đường vô xứ Nghệ quanh quanh,
Non xanh nước biếc như tranh họa đồ.
Trong đầm gì đẹp bằng sen,
Lá xanh bông trắng lại chen nhị vàng.
Nhị vàng bông trắng lá xanh,
Gần bùn mà chẳng hôi tanh mùi bùn.` },
  { key: 'ca-dao-nghia', title: 'CA DAO VỀ TÌNH NGHĨA', author: 'Ca dao Việt Nam', level: 'THCS', genre: 'Thơ', layout: 'lucbat', source: 'Ca dao Việt Nam', body: `Công cha như núi Thái Sơn,
Nghĩa mẹ như nước trong nguồn chảy ra.
Một cây làm chẳng nên non,
Ba cây chụm lại nên hòn núi cao.
Bầu ơi thương lấy bí cùng,
Tuy rằng khác giống nhưng chung một giàn.` },
  { key: 'nam-quoc', title: 'NAM QUỐC SƠN HÀ', author: 'Chưa rõ tác giả (tương truyền Lý Thường Kiệt)', level: 'THCS & THPT', genre: 'Thơ', layout: 'songngu', source: 'Nam quốc sơn hà', body: `Nam quốc sơn hà Nam đế cư,
Tiệt nhiên định phận tại thiên thư.
Như hà nghịch lỗ lai xâm phạm,
Nhữ đẳng hành khan thủ bại hư.`, meaning: `Sông núi nước Nam thì vua Nam ở,
Điều đó đã được định rõ ở sách trời.
Cớ sao lũ giặc kia dám đến xâm phạm?
Các ngươi rồi sẽ chuốc lấy thất bại.`, translation: `Sông núi nước Nam vua Nam ở,
Rành rành định phận tại sách trời.
Cớ sao lũ giặc sang xâm phạm,
Chúng mày nhất định phải tan vỡ.`, note: 'Bài thơ thường được coi là "bản tuyên ngôn độc lập" đầu tiên của dân tộc. Dịch nghĩa do TMT-VĂN biên soạn.' },
  { key: 'canh-ngay-he', title: 'CẢNH NGÀY HÈ', author: 'Nguyễn Trãi', level: 'THPT', genre: 'Thơ', source: 'Nguyễn Trãi, Bảo kính cảnh giới, bài 43', body: `Rồi hóng mát thuở ngày trường,
Hòe lục đùn đùn tán rợp giương.
Thạch lựu hiên còn phun thức đỏ,
Hồng liên trì đã tiễn mùi hương.
Lao xao chợ cá làng ngư phủ,
Dắng dỏi cầm ve lầu tịch dương.
Dẽ có Ngu cầm đàn một tiếng,
Dân giàu đủ khắp đòi phương.`, note: 'Nguyễn Trãi (1380 – 1442), hiệu Ức Trai, nhà văn hóa lớn của dân tộc. Bài thơ thuộc tập Quốc âm thi tập.' },
  { key: 'nhan', title: 'NHÀN', author: 'Nguyễn Bỉnh Khiêm', level: 'THPT', genre: 'Thơ', source: 'Nguyễn Bỉnh Khiêm, Nhàn', body: `Một mai, một cuốc, một cần câu,
Thơ thẩn dầu ai vui thú nào.
Ta dại, ta tìm nơi vắng vẻ,
Người khôn, người đến chốn lao xao.
Thu ăn măng trúc, đông ăn giá,
Xuân tắm hồ sen, hạ tắm ao.
Rượu, đến cội cây, ta sẽ uống,
Nhìn xem phú quý, tựa chiêm bao.`, note: 'Nguyễn Bỉnh Khiêm (1491 – 1585), hiệu Bạch Vân cư sĩ, được người đời tôn là Trạng Trình.' },
  { key: 'thu-dieu', title: 'THU ĐIẾU', author: 'Nguyễn Khuyến', level: 'THCS & THPT', genre: 'Thơ', source: 'Nguyễn Khuyến, Thu điếu', body: `Ao thu lạnh lẽo nước trong veo,
Một chiếc thuyền câu bé tẻo teo.
Sóng biếc theo làn hơi gợn tí,
Lá vàng trước gió khẽ đưa vèo.
Tầng mây lơ lửng trời xanh ngắt,
Ngõ trúc quanh co khách vắng teo.
Tựa gối, buông cần lâu chẳng được,
Cá đâu đớp động dưới chân bèo.`, note: 'Nguyễn Khuyến (1835 – 1909), được mệnh danh là "nhà thơ của làng cảnh Việt Nam".' },
  { key: 'thu-vinh', title: 'THU VỊNH', author: 'Nguyễn Khuyến', level: 'THPT', genre: 'Thơ', source: 'Nguyễn Khuyến, Thu vịnh', body: `Trời thu xanh ngắt mấy tầng cao,
Cần trúc lơ phơ gió hắt hiu.
Nước biếc trông như tầng khói phủ,
Song thưa để mặc bóng trăng vào.
Mấy chùm trước giậu hoa năm ngoái,
Một tiếng trên không ngỗng nước nào?
Nhân hứng cũng vừa toan cất bút,
Nghĩ ra lại thẹn với ông Đào.`, note: 'Ông Đào: Đào Tiềm (Đào Uyên Minh), nhà thơ Trung Quốc, từ quan về ở ẩn.' },
  { key: 'ban-den-choi', title: 'BẠN ĐẾN CHƠI NHÀ', author: 'Nguyễn Khuyến', level: 'THCS', genre: 'Thơ', source: 'Nguyễn Khuyến, Bạn đến chơi nhà', body: `Đã bấy lâu nay, bác tới nhà,
Trẻ thì đi vắng, chợ thì xa.
Ao sâu nước cả, khôn chài cá,
Vườn rộng rào thưa, khó đuổi gà.
Cải chửa ra cây, cà mới nụ,
Bầu vừa rụng rốn, mướp đương hoa.
Đầu trò tiếp khách, trầu không có,
Bác đến chơi đây, ta với ta.` },
  { key: 'thuong-vo', title: 'THƯƠNG VỢ', author: 'Trần Tế Xương', level: 'THPT', genre: 'Thơ', source: 'Trần Tế Xương, Thương vợ', body: `Quanh năm buôn bán ở mom sông,
Nuôi đủ năm con với một chồng.
Lặn lội thân cò khi quãng vắng,
Eo sèo mặt nước buổi đò đông.
Một duyên hai nợ âu đành phận,
Năm nắng mười mưa dám quản công.
Cha mẹ thói đời ăn ở bạc:
Có chồng hờ hững cũng như không!`, note: 'Trần Tế Xương (Tú Xương, 1870 – 1907), quê ở làng Vị Xuyên, Nam Định.' },
  { key: 'tu-tinh', title: 'TỰ TÌNH (BÀI II)', author: 'Hồ Xuân Hương', level: 'THPT', genre: 'Thơ', source: 'Hồ Xuân Hương, Tự tình (bài II)', body: `Đêm khuya văng vẳng trống canh dồn,
Trơ cái hồng nhan với nước non.
Chén rượu hương đưa say lại tỉnh,
Vầng trăng bóng xế khuyết chưa tròn.
Xiên ngang mặt đất, rêu từng đám,
Đâm toạc chân mây, đá mấy hòn.
Ngán nỗi xuân đi xuân lại lại,
Mảnh tình san sẻ tí con con!` },
  { key: 'moi-trau', title: 'MỜI TRẦU', author: 'Hồ Xuân Hương', level: 'THCS', genre: 'Thơ', source: 'Hồ Xuân Hương, Mời trầu', body: `Quả cau nho nhỏ miếng trầu hôi,
Này của Xuân Hương mới quệt rồi.
Có phải duyên nhau thì thắm lại,
Đừng xanh như lá, bạc như vôi.` },
  { key: 'banh-troi', title: 'BÁNH TRÔI NƯỚC', author: 'Hồ Xuân Hương', level: 'THCS', genre: 'Thơ', source: 'Hồ Xuân Hương, Bánh trôi nước', body: `Thân em vừa trắng lại vừa tròn,
Bảy nổi ba chìm với nước non.
Rắn nát mặc dầu tay kẻ nặn,
Mà em vẫn giữ tấm lòng son.` },
  { key: 'deo-ngang', title: 'QUA ĐÈO NGANG', author: 'Bà Huyện Thanh Quan', level: 'THCS', genre: 'Thơ', source: 'Bà Huyện Thanh Quan, Qua Đèo Ngang', body: `Bước tới Đèo Ngang bóng xế tà,
Cỏ cây chen đá, lá chen hoa.
Lom khom dưới núi tiều vài chú,
Lác đác bên sông chợ mấy nhà.
Nhớ nước đau lòng con quốc quốc,
Thương nhà mỏi miệng cái gia gia.
Dừng chân đứng lại trời non nước,
Một mảnh tình riêng ta với ta.` },
  { key: 'chi-em-kieu', title: 'CHỊ EM THÚY KIỀU', author: 'Nguyễn Du', level: 'THCS & THPT', genre: 'Thơ', layout: 'lucbat', source: 'Nguyễn Du, Truyện Kiều', body: `Đầu lòng hai ả tố nga,
Thúy Kiều là chị, em là Thúy Vân.
Mai cốt cách, tuyết tinh thần,
Mỗi người một vẻ, mười phân vẹn mười.
Vân xem trang trọng khác vời,
Khuôn trăng đầy đặn, nét ngài nở nang.
Hoa cười ngọc thốt đoan trang,
Mây thua nước tóc, tuyết nhường màu da.
Kiều càng sắc sảo mặn mà,
So bề tài sắc lại là phần hơn.
Làn thu thủy, nét xuân sơn,
Hoa ghen thua thắm, liễu hờn kém xanh.` },
  { key: 'canh-ngay-xuan', title: 'CẢNH NGÀY XUÂN', author: 'Nguyễn Du', level: 'THCS & THPT', genre: 'Thơ', layout: 'lucbat', columns: 2, numbering: 'every5', source: 'Nguyễn Du, Truyện Kiều', body: `Ngày xuân con én đưa thoi,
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
Nhịp cầu nho nhỏ cuối ghềnh bắc ngang.` },
  { key: 'ngung-bich', title: 'KIỀU Ở LẦU NGƯNG BÍCH (trích)', author: 'Nguyễn Du', level: 'THCS & THPT', genre: 'Thơ', layout: 'lucbat', source: 'Nguyễn Du, Truyện Kiều', body: `Buồn trông cửa bể chiều hôm,
Thuyền ai thấp thoáng cánh buồm xa xa?
Buồn trông ngọn nước mới sa,
Hoa trôi man mác biết là về đâu?
Buồn trông nội cỏ rầu rầu,
Chân mây mặt đất một màu xanh xanh.
Buồn trông gió cuốn mặt duềnh,
Ầm ầm tiếng sóng kêu quanh ghế ngồi.` },
  { key: 'luc-van-tien', title: 'LỤC VÂN TIÊN (mở đầu)', author: 'Nguyễn Đình Chiểu', level: 'THCS', genre: 'Thơ', layout: 'lucbat', source: 'Nguyễn Đình Chiểu, Truyện Lục Vân Tiên', body: `Trước đèn xem truyện Tây Minh,
Gẫm cười hai chữ nhân tình éo le.
Hỡi ai lẳng lặng mà nghe,
Dữ răn việc trước, lành dè thân sau.` },
  { key: 'thon-vi', title: 'ĐÂY THÔN VĨ DẠ', author: 'Hàn Mặc Tử', level: 'THPT', genre: 'Thơ', source: 'Hàn Mặc Tử, Đây thôn Vĩ Dạ', body: `Sao anh không về chơi thôn Vĩ?
Nhìn nắng hàng cau nắng mới lên.
Vườn ai mướt quá xanh như ngọc
Lá trúc che ngang mặt chữ điền.

Gió theo lối gió, mây đường mây,
Dòng nước buồn thiu, hoa bắp lay...
Thuyền ai đậu bến sông Trăng đó,
Có chở trăng về kịp tối nay?

Mơ khách đường xa, khách đường xa,
Áo em trắng quá nhìn không ra...
Ở đây sương khói mờ nhân ảnh,
Ai biết tình ai có đậm đà?`, note: 'Hàn Mặc Tử (1912 – 1940), nhà thơ tiêu biểu của phong trào Thơ mới.' },
  { key: 'tuong-tu', title: 'TƯƠNG TƯ (trích)', author: 'Nguyễn Bính', level: 'THPT', genre: 'Thơ', layout: 'lucbat', source: 'Nguyễn Bính, Tương tư', body: `Thôn Đoài ngồi nhớ thôn Đông,
Một người chín nhớ mười mong một người.
Gió mưa là bệnh của giời,
Tương tư là bệnh của tôi yêu nàng.
Hai thôn chung lại một làng,
Cớ sao bên ấy chẳng sang bên này?`, note: 'Nguyễn Bính (1918 – 1966), nhà thơ của "chân quê".' },
  { key: 'chan-que', title: 'CHÂN QUÊ (trích)', author: 'Nguyễn Bính', level: 'THCS & THPT', genre: 'Thơ', layout: 'lucbat', source: 'Nguyễn Bính, Chân quê', body: `Hôm qua em đi tỉnh về,
Đợi em ở mãi con đê đầu làng.
Khăn nhung quần lĩnh rộn ràng,
Áo cài khuy bấm, em làm khổ tôi!
Nào đâu cái yếm lụa sồi?
Cái dây lưng đũi nhuộm hồi sang xuân?
Nào đâu cái áo tứ thân?
Cái khăn mỏ quạ, cái quần nái đen?` },
  { key: 'hai-dua-tre', title: 'HAI ĐỨA TRẺ (trích)', author: 'Thạch Lam', level: 'THPT', genre: 'Truyện', source: 'Thạch Lam, Hai đứa trẻ', body: `Tiếng trống thu không trên cái chòi của huyện nhỏ; từng tiếng một vang ra để gọi buổi chiều. Phương tây đỏ rực như lửa cháy và những đám mây ánh hồng như hòn than sắp tàn. Dãy tre làng trước mặt đen lại và cắt hình rõ rệt trên nền trời.
Chiều, chiều rồi. Một chiều êm ả như ru, văng vẳng tiếng ếch nhái kêu ran ngoài đồng ruộng theo gió nhẹ đưa vào. Trong cửa hàng hơi tối, muỗi đã bắt đầu vo ve. Liên ngồi yên lặng bên mấy quả thuốc sơn đen; đôi mắt chị bóng tối ngập đầy dần và cái buồn của buổi chiều quê thấm thía vào tâm hồn ngây thơ của chị: Liên không hiểu sao, nhưng chị thấy lòng buồn man mác trước cái giờ khắc của ngày tàn.`, note: 'Thạch Lam (1910 – 1942), thành viên nhóm Tự lực văn đoàn.' },
  { key: 'chi-pheo', title: 'CHÍ PHÈO (đoạn mở đầu)', author: 'Nam Cao', level: 'THPT', genre: 'Truyện', source: 'Nam Cao, Chí Phèo', body: `Hắn vừa đi vừa chửi. Bao giờ cũng thế, cứ rượu xong là hắn chửi. Bắt đầu hắn chửi trời. Có hề gì? Trời có của riêng nhà nào? Rồi hắn chửi đời. Thế cũng chẳng sao: đời là tất cả nhưng chẳng là ai. Tức mình, hắn chửi ngay tất cả làng Vũ Đại. Nhưng cả làng Vũ Đại ai cũng nhủ: "Chắc nó trừ mình ra!". Không ai lên tiếng cả. Tức thật! Ồ thế này thì tức thật! Tức chết đi được mất! Đã thế, hắn phải chửi cha đứa nào không chửi nhau với hắn.`, note: 'Nam Cao (1915 – 1951), nhà văn hiện thực xuất sắc.' },
  { key: 'lao-hac', title: 'LÃO HẠC (trích)', author: 'Nam Cao', level: 'THCS', genre: 'Truyện', source: 'Nam Cao, Lão Hạc', body: `Chao ôi! Đối với những người ở quanh ta, nếu ta không cố mà tìm hiểu họ, thì ta chỉ thấy họ gàn dở, ngu ngốc, bần tiện, xấu xa, bỉ ổi... toàn những cớ để cho ta tàn nhẫn; không bao giờ ta thấy họ là những người đáng thương; không bao giờ ta thương...` },
  { key: 'song-chet', title: 'SỐNG CHẾT MẶC BAY (đoạn mở đầu)', author: 'Phạm Duy Tốn', level: 'THCS', genre: 'Truyện', source: 'Phạm Duy Tốn, Sống chết mặc bay', body: `Gần một giờ đêm. Trời mưa tầm tã. Nước sông Nhị Hà lên to quá; khúc đê làng X. thuộc phủ X. xem chừng núng thế lắm, hai ba đoạn đã thẩm lậu ra rồi, không khéo thì vỡ mất.` },
  { key: 'yeu-nuoc', title: 'TINH THẦN YÊU NƯỚC CỦA NHÂN DÂN TA (trích)', author: 'Hồ Chí Minh', level: 'THCS', genre: 'Văn bản nghị luận', source: 'Hồ Chí Minh, Báo cáo chính trị tại Đại hội lần thứ II của Đảng, 1951', body: `Dân ta có một lòng nồng nàn yêu nước. Đó là một truyền thống quý báu của ta. Từ xưa đến nay, mỗi khi Tổ quốc bị xâm lăng, thì tinh thần ấy lại sôi nổi, nó kết thành một làn sóng vô cùng mạnh mẽ, to lớn, nó lướt qua mọi sự nguy hiểm, khó khăn, nó nhấn chìm tất cả lũ bán nước và lũ cướp nước.` },
  { key: 'binh-ngo', title: 'BÌNH NGÔ ĐẠI CÁO (trích)', author: 'Nguyễn Trãi', level: 'THPT', genre: 'Văn bản nghị luận', source: 'Nguyễn Trãi, Bình Ngô đại cáo (Ngô Tất Tố dịch)', body: `Việc nhân nghĩa cốt ở yên dân,
Quân điếu phạt trước lo trừ bạo;
Như nước Đại Việt ta từ trước,
Vốn xưng nền văn hiến đã lâu,
Núi sông bờ cõi đã chia,
Phong tục Bắc Nam cũng khác.` },
  // Văn bản tự soạn
  { key: 'ki-cho-noi', title: 'BUỔI SỚM TRÊN CHỢ NỔI', author: 'TMT-VĂN', level: 'THCS & THPT', genre: 'Kí', source: SELF, body: `Năm giờ sáng, mặt sông còn phủ một lớp sương mỏng như tơ. Tôi ngồi trên chiếc xuồng nhỏ, nghe tiếng máy nổ lạch xạch hòa cùng tiếng gọi nhau í ới của những người buôn bán đã thức dậy từ khi trời còn tối.
Những chiếc ghe chở đầy bí đỏ, khóm, khoai lang nối nhau cập vào giữa dòng. Trên mỗi ghe, một cây sào tre dựng đứng, treo lủng lẳng mẫu hàng mình bán. Người ta gọi đó là "cây bẹo" – cách rao hàng không cần lời của người miền sông nước.
Tôi gọi một tô hủ tiếu từ chiếc xuồng con của bà cụ tóc bạc. Bà múc nước lèo bằng đôi tay khéo léo, xuồng chòng chành mà không một giọt nào sánh ra ngoài. Ăn xong, tôi chợt hiểu: chợ nổi không chỉ là nơi mua bán, mà là cả một nếp sống bền bỉ, mộc mạc, gắn liền với những con người hiền hậu của dòng sông.` },
  { key: 'ki-ba-noi', title: 'CHIẾC ÁO CỦA BÀ', author: 'TMT-VĂN', level: 'THCS', genre: 'Kí', source: SELF, body: `Bà tôi có một chiếc áo bà ba màu nâu đã sờn vai. Mỗi lần tôi hỏi sao bà không may áo mới, bà chỉ cười: "Áo này theo bà đi chợ, đi đồng mấy chục năm rồi, bỏ sao đành."
Năm tôi lên mười, bà mất. Mẹ xếp chiếc áo vào chiếc rương gỗ cũ. Thỉnh thoảng mở rương, tôi vẫn nghe thoang thoảng mùi khói bếp, mùi lúa mới – mùi của những ngày bình yên có bà.` },
  { key: 'kich-dien-thoai', title: 'CHIẾC ĐIỆN THOẠI (cảnh kịch ngắn)', author: 'TMT-VĂN', level: 'THCS & THPT', genre: 'Kịch', source: SELF, body: `(Phòng khách. Buổi tối. MINH nằm dài trên ghế, mắt dán vào điện thoại. MẸ bưng mâm cơm ra.)
MẸ: Minh ơi, dọn bát giúp mẹ con.
MINH (không ngẩng lên): Dạ, chờ con chút, con sắp qua màn rồi.
MẸ (đặt mâm xuống, im lặng một lúc): Hồi mẹ bằng tuổi con, nhà mình chưa có điện. Tối nào cả nhà cũng ngồi quanh mâm cơm, ông kể chuyện, bà cười...
MINH (ngẩng lên, ngập ngừng): Mẹ... sao tự nhiên mẹ kể chuyện đó?
MẸ: Vì mẹ thấy nhớ. Nhớ những bữa cơm có người nói chuyện với nhau.
(MINH nhìn chiếc điện thoại, rồi nhìn mẹ. Cậu tắt màn hình, đứng dậy lấy bát đũa.)
MINH: Hôm nay mẹ kể tiếp chuyện ông cho con nghe nhé.
(Đèn sáng dần lên. Hai mẹ con ngồi xuống bên mâm cơm.)` },
  { key: 'tt-rac-nhua', title: 'RÁC THẢI NHỰA – CUỘC KHỦNG HOẢNG ÂM THẦM', author: 'TMT-VĂN', level: 'THCS & THPT', genre: 'Văn bản thông tin', source: SELF, body: `Mỗi chiếc túi ni lông chỉ được dùng trung bình vài chục phút nhưng có thể tồn tại trong môi trường hàng trăm năm. Khi phân rã, nhựa không biến mất mà vỡ thành những hạt vi nhựa có kích thước rất nhỏ, đi vào nguồn nước, đất và chuỗi thức ăn.
Các nghiên cứu đã phát hiện vi nhựa trong nước biển, trong muối ăn và cả trong cơ thể nhiều loài sinh vật. Rác nhựa trôi dạt còn làm rùa biển, chim biển mắc kẹt hoặc nuốt phải vì tưởng là thức ăn.
Giải pháp bắt đầu từ những việc nhỏ: mang theo túi vải khi đi chợ, dùng bình nước cá nhân, phân loại rác tại nguồn và ưu tiên sản phẩm có thể tái chế. Khi mỗi người thay đổi một thói quen, lượng rác nhựa thải ra môi trường sẽ giảm đáng kể.` },
  { key: 'tt-doc-sach', title: 'ĐỌC SÁCH THẾ NÀO CHO HIỆU QUẢ?', author: 'TMT-VĂN', level: 'THCS', genre: 'Văn bản thông tin', source: SELF, body: `Bước 1. Chọn sách phù hợp: xác định mục đích đọc (học tập, giải trí, phát triển kĩ năng) và chọn sách có nguồn gốc rõ ràng.
Bước 2. Đọc lướt mục lục, lời giới thiệu để nắm bố cục chung.
Bước 3. Đọc kĩ từng phần, gạch chân ý chính, ghi chú câu hỏi nảy sinh.
Bước 4. Tóm tắt nội dung bằng sơ đồ tư duy hoặc vài câu ngắn sau mỗi chương.
Bước 5. Chia sẻ điều đã đọc với bạn bè, thầy cô để ghi nhớ lâu hơn.` },
  { key: 'nl-trai-nghiem', title: 'GIÁ TRỊ CỦA TRẢI NGHIỆM', author: 'TMT-VĂN', level: 'THCS & THPT', genre: 'Văn bản nghị luận', source: SELF, body: `Có người nói: "Đi một ngày đàng, học một sàng khôn." Câu tục ngữ ấy đến nay vẫn còn nguyên giá trị. Trải nghiệm là con đường ngắn nhất để biến kiến thức trong sách vở thành hiểu biết của chính mình.
Một học sinh có thể thuộc lòng định nghĩa về lòng nhân ái, nhưng chỉ khi tự tay trao một suất cơm cho người vô gia cư, em mới thật sự hiểu niềm vui của sự sẻ chia. Trải nghiệm giúp ta va chạm với thực tế, nhận ra giới hạn của bản thân và tìm cách vượt qua.
Tuy vậy, trải nghiệm không có nghĩa là liều lĩnh hay chạy theo những thử thách vô bổ. Trải nghiệm chỉ có giá trị khi đi kèm suy ngẫm: sau mỗi chuyến đi, mỗi lần vấp ngã, ta cần tự hỏi mình đã học được điều gì.` },
  { key: 'nl-mang-xh', title: 'SỐNG ẢO VÀ SỐNG THẬT', author: 'TMT-VĂN', level: 'THPT', genre: 'Văn bản nghị luận', source: SELF, body: `Mạng xã hội mở ra cho người trẻ một không gian rộng lớn để kết nối, học hỏi và thể hiện bản thân. Thế nhưng, khi số lượt thích trở thành thước đo giá trị, nhiều người bắt đầu sống cho hình ảnh hơn là sống cho chính mình.
Sống thật không có nghĩa là quay lưng với công nghệ. Sống thật là biết dùng mạng xã hội như một công cụ, chứ không để nó điều khiển cảm xúc và thời gian của mình. Một bức ảnh đẹp không thể thay thế một buổi trò chuyện ấm áp; một dòng trạng thái không thể thay thế một hành động tử tế ngoài đời.
Mỗi người trẻ hãy tự đặt cho mình giới hạn: biết khi nào cần đăng nhập và khi nào cần đặt điện thoại xuống để nhìn vào đôi mắt của người bên cạnh.` },
];

export const toPassage = (x: PassageItem): Passage => {
  const { key: _k, author: _a, level: _l, ...rest } = x;
  return { ...blankPassage(x.genre), ...rest, source: x.source ?? x.author, note: x.note ?? '' };
};
