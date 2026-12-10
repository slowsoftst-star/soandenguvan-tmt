// Văn bản đọc trong SGK Ngữ văn 6–12, bộ "Kết nối tri thức với cuộc sống" (GDPT 2018), theo mục lục từng lớp:
// mỗi lớp là danh sách bài theo thứ tự [tên bài, văn bản đọc (kể cả Thực hành đọc)]. Bài 1–5 ở tập 1, từ Bài 6 ở tập 2.
// "Nhan đề|Tác giả": nhan đề ≤ 2 tiếng (Quê hương, Đồng chí…) chỉ cảnh báo khi nguồn có tên tác giả, tránh báo nhầm bài trùng tên.
// shortcut: chưa có văn bản "Đọc mở rộng" (SGK không ghi tên cố định); cập nhật khi NXB chỉnh sửa SGK.
type Bai = [string, string[]];
const KNTT: Record<number, Bai[]> = {
  6: [
    ['Tôi và các bạn', ['Bài học đường đời đầu tiên', 'Nếu cậu muốn có một người bạn', 'Bắt nạt|Nguyễn Thế Hoàng Linh', 'Những người bạn']],
    ['Gõ cửa trái tim', ['Chuyện cổ tích về loài người', 'Mây và sóng', 'Bức tranh của em gái tôi', 'Những cánh buồm']],
    ['Yêu thương và chia sẻ', ['Cô bé bán diêm', 'Gió lạnh đầu mùa', 'Con chào mào', 'Lắc-ki thực sự may mắn']],
    ['Quê hương yêu dấu', ['Chùm ca dao về quê hương đất nước', 'Chuyện cổ nước mình', 'Cây tre Việt Nam', 'Hành trình của bầy ong']],
    ['Những nẻo đường xứ sở', ['Cô Tô', 'Hang Én', 'Cửu Long Giang ta ơi', 'Nghìn năm tháp Khương Mỹ']],
    ['Chuyện kể về những người anh hùng', ['Thánh Gióng', 'Sơn Tinh, Thủy Tinh', 'Ai ơi mồng 9 tháng 4', 'Bánh chưng, bánh giầy']],
    ['Thế giới cổ tích', ['Thạch Sanh', 'Cây khế', 'Vua chích chòe', 'Sọ Dừa']],
    ['Khác biệt và gần gũi', ['Xem người ta kìa', 'Hai loại khác biệt', 'Tiếng cười không muốn nghe']],
    ['Trái Đất – ngôi nhà chung', ['Trái Đất – cái nôi của sự sống', 'Các loài chung sống với nhau như thế nào', 'Trái Đất',
      'Sinh vật trên Trái Đất được hình thành như thế nào']],
    ['Cuốn sách tôi yêu', []],
  ],
  7: [
    ['Bầu trời tuổi thơ', ['Bầy chim chìa vôi', 'Đi lấy mật', 'Ngàn sao làm việc', 'Ngôi nhà trên cây']],
    ['Khúc nhạc tâm hồn', ['Đồng dao mùa xuân', 'Gặp lá cơm nếp', 'Trở gió|Nguyễn Ngọc Tư', 'Chiều sông Thương']],
    ['Cội nguồn yêu thương', ['Vừa nhắm mắt vừa mở cửa sổ', 'Người thầy đầu tiên', 'Quê hương|Tế Hanh', 'Trong lòng mẹ']],
    ['Giai điệu đất nước', ['Mùa xuân nho nhỏ', 'Gò Me', 'Đường núi|Nguyễn Đình Thi', 'Chiều biên giới']],
    ['Màu sắc trăm miền', ['Tháng Giêng, mơ về trăng non rét ngọt', 'Chuyện cơm hến', 'Hội lồng tồng', 'Những khuôn cửa dấu yêu']],
    ['Bài học cuộc sống', ['Đẽo cày giữa đường', 'Ếch ngồi đáy giếng', 'Con mối và con kiến', 'Một số câu tục ngữ Việt Nam', 'Con hổ có nghĩa',
      'Thiên nga, cá măng và tôm hùm']],
    ['Thế giới viễn tưởng', ['Cuộc chạm trán trên đại dương', 'Đường vào trung tâm vũ trụ', 'Dấu ấn Hồ Khanh', 'Chiếc đũa thần']],
    ['Trải nghiệm để trưởng thành', ['Bản đồ dẫn đường', 'Hãy cầm lấy và đọc', 'Nói với con', 'Câu chuyện về con đường']],
    ['Hòa điệu với tự nhiên', ['Thủy tiên tháng Một', 'Lễ rửa làng của người Lô Lô', 'Bản tin về hoa anh đào', 'Thân thiện với môi trường']],
    ['Trang sách và cuộc sống', ['Chinh phục những cuốn sách mới', 'Vẻ đẹp giản dị và chân thật của Quê nội', 'Mon và Mên đang ở đâu']],
  ],
  8: [
    ['Câu chuyện của lịch sử', ['Lá cờ thêu sáu chữ vàng', 'Quang Trung đại phá quân Thanh', 'Ta đi tới', 'Minh sư']],
    ['Vẻ đẹp cổ điển', ['Thu điếu', 'Thiên Trường vãn vọng', 'Ca Huế trên sông Hương', 'Qua Đèo Ngang']],
    ['Lời sông núi', ['Hịch tướng sĩ', 'Tinh thần yêu nước của nhân dân ta', 'Nam quốc sơn hà', 'Chiếu dời đô']],
    ['Tiếng cười trào phúng trong thơ', ['Lễ xướng danh khoa Đinh Dậu', 'Lai Tân', 'Vịnh cây vông']],
    ['Những câu chuyện hài', ['Trưởng giả học làm sang', 'Chùm truyện cười dân gian Việt Nam', 'Chùm ca dao trào phúng', 'Giá không có ruồi']],
    ['Chân dung cuộc sống', ['Mắt sói', 'Lặng lẽ Sa Pa', 'Bếp lửa|Bằng Việt', 'Chiếc lá cuối cùng']],
    ['Tin yêu và ước vọng', ['Đồng chí|Chính Hữu', 'Lá đỏ|Nguyễn Đình Thi', 'Những ngôi sao xa xôi', 'Bài thơ về tiểu đội xe không kính']],
    ['Nhà văn và trang viết', ['Nhà thơ của quê hương làng cảnh Việt Nam', 'Đọc văn – cuộc chơi tìm ý nghĩa', 'Xe đêm|Quang Dũng',
      'Nắng mới – sự thành thực của một tâm hồn giàu mơ mộng']],
    ['Hôm nay và ngày mai', ['Miền châu thổ sông Cửu Long cần chuyển đổi từ sống chung sang chào đón lũ',
      'Choáng ngợp và đau đớn những cảnh báo từ loạt phim Hành tinh của chúng ta', 'Diễn từ ứng khẩu của thủ lĩnh da đỏ Xi-át-tơn',
      'Dấu chân sinh thái của mỗi người và thông điệp từ Trái Đất']],
    ['Sách – người bạn đồng hành', ['Đọc như một hành trình', 'Đọc như một cuộc thám hiểm', 'Đọc để đồng hành và chia sẻ']],
  ],
  9: [
    ['Thế giới kì ảo', ['Chuyện người con gái Nam Xương', 'Dế chọi', 'Sơn Tinh - Thủy Tinh', 'Ngọc nữ về tay chân chủ']],
    ['Những cung bậc tâm trạng', ['Nỗi niềm chinh phụ', 'Tiếng đàn mưa', 'Một thể thơ độc đáo của người Việt', 'Nỗi sầu oán của người cung nữ']],
    ['Hồn nước nằm trong tiếng mẹ cha', ['Kim - Kiều gặp gỡ', 'Lục Vân Tiên đánh cướp, cứu Kiều Nguyệt Nga', 'Tự tình|Hồ Xuân Hương',
      'Kiều ở lầu Ngưng Bích', 'Truyện Kiều|Nguyễn Du', 'Lục Vân Tiên|Nguyễn Đình Chiểu']],
    ['Khám phá vẻ đẹp văn chương', ['Người con gái Nam Xương – một bi kịch của con người',
      'Từ Thằng quỷ nhỏ của Nguyễn Nhật Ánh nghĩ về những phẩm chất của một tác phẩm viết cho thiếu nhi', 'Ngày xưa',
      'Hoàng Hạc lâu tống Mạnh Hạo Nhiên chi Quảng Lăng']],
    ['Đối diện với nỗi đau', ['Rô-mê-ô và Giu-li-ét', 'Lơ Xít', 'Bí ẩn của làn nước', 'Âm mưu và tình yêu']],
    ['Giải mã những bí mật', ['Ba chàng sinh viên', 'Bài hát đồng sáu xu', 'Phạm Xuân Ẩn – tên người như cuộc đời', 'Ba viên ngọc bích']],
    ['Hồn thơ muôn điệu', ['Tiếng Việt|Lưu Quang Vũ', 'Mưa xuân|Nguyễn Bính', 'Một kiểu phát biểu luận đề độc đáo của Xuân Diệu ở bài thơ Vội vàng', 'Miền quê']],
    ['Tiếng nói của lương tri', ['Đấu tranh cho một thế giới hòa bình', 'Biến đổi khí hậu – mối đe dọa sự tồn vong của hành tinh chúng ta',
      'Bài ca chúc tết thanh niên', 'Chuẩn bị hành trang']],
    ['Đi và suy ngẫm', ['Yên Tử, núi thiêng', 'Văn hóa hoa – cây cảnh', 'Tình sông núi', 'Khu trung tâm Hoàng thành Thăng Long – Hà Nội']],
    ['Văn học – lịch sử tâm hồn', []],
  ],
  10: [
    ['Sức hấp dẫn của truyện kể', ['Truyện về các vị thần sáng tạo thế giới', 'Tản Viên từ Phán sự lục', 'Chữ người tử tù', 'Tê-dê']],
    ['Vẻ đẹp của thơ ca', ['Chùm thơ hai-cư Nhật Bản', 'Thu hứng|Đỗ Phủ', 'Mùa xuân chín', 'Bản hòa âm ngôn từ trong Tiếng thu của Lưu Trọng Lư', 'Cánh đồng']],
    ['Nghệ thuật thuyết phục trong văn nghị luận', ['Hiền tài là nguyên khí của quốc gia', 'Yêu và đồng cảm', 'Chữ bầu lên nhà thơ', 'Thế giới mạng và tôi']],
    ['Sức sống của sử thi', ['Héc-to từ biệt Ăng-đrô-mác', 'Đăm Săn đi bắt Nữ Thần Mặt Trời', 'Ra-ma buộc tội']],
    ['Tích trò sân khấu dân gian', ['Xúy Vân giả dại', 'Huyện đường', 'Múa rối nước hiện đại soi bóng tiền nhân', 'Hồn thiêng đưa đường']],
    ['Nguyễn Trãi – "Dành còn để trợ dân này"', ['Bình Ngô đại cáo', 'Bảo kính cảnh giới', 'Dục Thúy Sơn', 'Ngôn chí|Nguyễn Trãi', 'Bạch Đằng hải khẩu']],
    ['Quyền năng của người kể chuyện', ['Người cầm quyền khôi phục uy quyền', 'Dưới bóng hoàng lan', 'Một chuyện đùa nho nhỏ', 'Con khướu sổ lồng']],
    ['Thế giới đa dạng của thông tin', ['Sự sống và cái chết', 'Nghệ thuật truyền thống của người Việt',
      'Phục hồi tầng ozone: Thành công hiếm hoi của nỗ lực toàn cầu', 'Tính cách của cây']],
    ['Hành trang cuộc sống', ['Về chính chúng ta', 'Con đường không chọn', 'Một đời như kẻ tìm đường', 'Mãi mãi tuổi hai mươi']],
  ],
  11: [
    ['Câu chuyện và điểm nhìn trong truyện kể', ['Vợ nhặt|Kim Lân', 'Chí Phèo|Nam Cao', 'Cải ơi|Nguyễn Ngọc Tư']],
    ['Cấu tứ và hình ảnh trong thơ trữ tình', ['Nhớ đồng|Tố Hữu', 'Tràng giang|Huy Cận', 'Con đường mùa đông', 'Thời gian|Văn Cao']],
    ['Cấu trúc của văn bản nghị luận', ['Cầu hiền chiếu', 'Tôi có một ước mơ', 'Một thời đại trong thi ca', 'Tiếp xúc với tác phẩm']],
    ['Tự sự trong truyện thơ dân gian và trong thơ trữ tình', ['Lời tiễn dặn', 'Dương phụ hành', 'Thuyền và biển', 'Nàng Ờm nhắn nhủ']],
    ['Nhân vật và xung đột trong bi kịch', ['Sống, hay không sống – đó là vấn đề', 'Vĩnh biệt Cửu Trùng Đài', 'Prô-mê-tê bị xiềng']],
    ['Nguyễn Du – "Những điều trông thấy mà đau đớn lòng"', ['Trao duyên|Nguyễn Du', 'Độc Tiểu Thanh kí', 'Chí khí anh hùng', 'Mộng đắc thái liên',
      'Truyện Kiều|Nguyễn Du']],
    ['Ghi chép và tưởng tượng trong kí', ['Ai đã đặt tên cho dòng sông', 'Và tôi vẫn muốn mẹ', 'Cà Mau quê xứ', 'Cây diêm cuối cùng']],
    ['Cấu trúc của văn bản thông tin', ['Nữ phóng viên đầu tiên', 'Trí thông minh nhân tạo', 'Pa-ra-lim-pích: Một lịch sử chữa lành những vết thương',
      'Ca nhạc ở Miệt Vườn']],
    ['Lựa chọn và hành động', ['Bài ca ngất ngưởng', 'Văn tế nghĩa sĩ Cần Giuộc', 'Cộng đồng và cá thể', 'Làm việc cũng là làm người']],
  ],
  12: [
    ['Khả năng lớn lao của tiểu thuyết', ['Xuân Tóc Đỏ cứu quốc', 'Mùa lá rụng trong vườn', 'Trên xuồng cứu nạn']],
    ['Những thế giới thơ', ['Cảm hoài|Đặng Dung', 'Tây Tiến|Quang Dũng', 'Đàn ghi ta của Lor-ca', 'Bài thơ số 28']],
    ['Lập luận trong văn bản nghị luận', ['Nhìn về vốn văn hóa dân tộc', 'Năng lực sáng tạo', 'Mấy ý nghĩ về thơ', 'Cảm hứng và sáng tạo']],
    ['Yếu tố kì ảo trong truyện kể', ['Hải khẩu linh từ', 'Muối của rừng', 'Bến trần gian']],
    ['Tiếng cười của hài kịch', ['Nhân vật quan trọng', 'Giấu của', 'Cẩn thận hão']],
    ['Hồ Chí Minh – "Văn hóa phải soi đường cho quốc dân đi"', ['Tuyên ngôn Độc lập', 'Mộ|Hồ Chí Minh', 'Chiều tối|Hồ Chí Minh', 'Nguyên tiêu|Hồ Chí Minh',
      'Rằm tháng giêng|Hồ Chí Minh', 'Những trò lố hay là Va-ren và Phan Bội Châu', 'Vọng nguyệt|Hồ Chí Minh', 'Ngắm trăng|Hồ Chí Minh',
      'Cảnh khuya|Hồ Chí Minh']],
    ['Sự thật trong tác phẩm kí', ['Nghệ thuật băm thịt gà', 'Bước vào đời', 'Vĩ tuyến 17']],
    ['Dữ liệu trong văn bản thông tin', ['Pa-ra-na', 'Giáo dục khai phóng ở Việt Nam nhìn từ Đông Kinh Nghĩa Thục', 'Đời muối', 'Sách thay đổi lịch sử loài người']],
    ['Văn học và cuộc đời', ['Vội vàng|Xuân Diệu', 'Trở về', 'Hồn Trương Ba, da hàng thịt', 'Khúc đồng quê']],
  ],
};

export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();

export interface SgkRef { grade: number; tap: 1 | 2; bai: number; baiName: string }
interface Entry { title: string; key: string; author: string; refs: SgkRef[] }
const ENTRIES: Entry[] = [];
for (const [g, bais] of Object.entries(KNTT)) bais.forEach(([baiName, texts], i) => {
  const ref: SgkRef = { grade: +g, tap: i < 5 ? 1 : 2, bai: i + 1, baiName };
  for (const s of texts) {
    const [title, author = ''] = s.split('|');
    const key = plain(title);
    const old = ENTRIES.find(e => e.key === key && e.author === plain(author));
    if (old) old.refs.push(ref); else ENTRIES.push({ title, key, author: plain(author), refs: [ref] });
  }
});
export const SGK_COUNT = ENTRIES.length;

const has = (hay: string, needle: string) => ` ${hay} `.includes(` ${needle} `);

/** Văn bản có trong SGK Ngữ văn KNTT: so nhan đề (bỏ phần trong ngoặc như "(trích)") và nguồn. */
export function sgkMatch(p: { title: string; source?: string }): { title: string; refs: SgkRef[] } | null {
  const t = plain(p.title.replace(/\([^)]*\)/g, ''));
  const all = plain(`${p.title} ${p.source ?? ''}`);
  const hit = ENTRIES.find(e => {
    const byAuthor = !!e.author && has(all, e.author);
    if (e.key.split(' ').length <= 2) return e.author ? has(all, e.key) && byAuthor : t === e.key;
    return t === e.key || has(all, e.key);
  });
  return hit ? { title: hit.title, refs: hit.refs } : null;
}

const where = (r: SgkRef) => `tập ${r.tap}, Bài ${r.bai}: ${r.baiName}`;
/** "SGK Ngữ văn 8 – Kết nối tri thức, tập 1, Bài 2: Vẻ đẹp cổ điển"; nhiều lớp thì liệt kê từng lớp. */
export const sgkLabel = (refs: SgkRef[]) => refs.length === 1
  ? `SGK Ngữ văn ${refs[0].grade} – Kết nối tri thức, ${where(refs[0])}`
  : `SGK Ngữ văn – Kết nối tri thức: ${refs.map(r => `lớp ${r.grade}, ${where(r)}`).join('; ')}`;
