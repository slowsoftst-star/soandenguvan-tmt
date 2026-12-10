// Văn bản đọc trong SGK Ngữ văn 6–12, bộ "Kết nối tri thức với cuộc sống" (GDPT 2018), theo mục lục từng lớp.
// "Nhan đề|Tác giả": nhan đề ≤ 2 tiếng (Quê hương, Đồng chí…) chỉ cảnh báo khi nguồn có tên tác giả, tránh báo nhầm bài trùng tên.
// shortcut: chỉ ghi lớp, chưa ghi tập/bài; cập nhật khi NXB chỉnh sửa SGK.
const KNTT: Record<number, string[]> = {
  6: ['Bài học đường đời đầu tiên', 'Nếu cậu muốn có một người bạn', 'Bắt nạt|Nguyễn Thế Hoàng Linh', 'Những người bạn',
    'Chuyện cổ tích về loài người', 'Mây và sóng', 'Bức tranh của em gái tôi', 'Những cánh buồm', 'Cô bé bán diêm', 'Gió lạnh đầu mùa',
    'Con chào mào', 'Lắc-ki thực sự may mắn', 'Chùm ca dao về quê hương đất nước', 'Chuyện cổ nước mình', 'Cây tre Việt Nam',
    'Hành trình của bầy ong', 'Cô Tô', 'Hang Én', 'Cửu Long Giang ta ơi', 'Nghìn năm tháp Khương Mỹ', 'Thánh Gióng', 'Sơn Tinh, Thủy Tinh',
    'Ai ơi mồng 9 tháng 4', 'Bánh chưng, bánh giầy', 'Thạch Sanh', 'Cây khế', 'Vua chích chòe', 'Sọ Dừa', 'Xem người ta kìa',
    'Hai loại khác biệt', 'Tiếng cười không muốn nghe', 'Trái Đất – cái nôi của sự sống', 'Các loài chung sống với nhau như thế nào',
    'Trái Đất', 'Sinh vật trên Trái Đất được hình thành như thế nào', 'Mỗi ngày một cuốn sách', 'Sách hay cùng đọc'],
  7: ['Bầy chim chìa vôi', 'Đi lấy mật', 'Ngàn sao làm việc', 'Ngôi nhà trên cây', 'Đồng dao mùa xuân', 'Gặp lá cơm nếp',
    'Trở gió|Nguyễn Ngọc Tư', 'Chiều sông Thương', 'Vừa nhắm mắt vừa mở cửa sổ', 'Người thầy đầu tiên', 'Quê hương|Tế Hanh',
    'Trong lòng mẹ', 'Mùa xuân nho nhỏ', 'Gò Me', 'Đường núi|Nguyễn Đình Thi', 'Chiều biên giới', 'Tháng Giêng, mơ về trăng non rét ngọt',
    'Chuyện cơm hến', 'Hội lồng tồng', 'Những khuôn cửa dấu yêu', 'Đẽo cày giữa đường', 'Ếch ngồi đáy giếng', 'Con mối và con kiến',
    'Một số câu tục ngữ Việt Nam', 'Con hổ có nghĩa', 'Thiên nga, cá măng và tôm hùm', 'Cuộc chạm trán trên đại dương',
    'Đường vào trung tâm vũ trụ', 'Dấu ấn Hồ Khanh', 'Chiếc đũa thần', 'Bản đồ dẫn đường', 'Hãy cầm lấy và đọc', 'Nói với con',
    'Câu chuyện về con đường', 'Thủy tiên tháng Một', 'Lễ rửa làng của người Lô Lô', 'Bản tin về hoa anh đào', 'Thân thiện với môi trường',
    'Chinh phục những cuốn sách mới', 'Vẻ đẹp giản dị và chân thật của Quê nội', 'Mon và Mên đang ở đâu', 'Ngày hội với sách'],
  8: ['Lá cờ thêu sáu chữ vàng', 'Quang Trung đại phá quân Thanh', 'Ta đi tới', 'Minh sư', 'Thu điếu', 'Thiên Trường vãn vọng',
    'Ca Huế trên sông Hương', 'Qua Đèo Ngang', 'Hịch tướng sĩ', 'Tinh thần yêu nước của nhân dân ta', 'Nam quốc sơn hà', 'Chiếu dời đô',
    'Lễ xướng danh khoa Đinh Dậu', 'Lai Tân', 'Vịnh cây vông', 'Trưởng giả học làm sang', 'Chùm truyện cười dân gian Việt Nam',
    'Chùm ca dao trào phúng', 'Giá không có ruồi', 'Mắt sói', 'Lặng lẽ Sa Pa', 'Bếp lửa|Bằng Việt', 'Chiếc lá cuối cùng', 'Đồng chí|Chính Hữu',
    'Lá đỏ|Nguyễn Đình Thi', 'Những ngôi sao xa xôi', 'Bài thơ về tiểu đội xe không kính', 'Nhà thơ của quê hương làng cảnh Việt Nam',
    'Đọc văn – cuộc chơi tìm ý nghĩa', 'Xe đêm|Quang Dũng', 'Nắng mới – sự thành thực của một tâm hồn giàu mơ mộng',
    'Miền châu thổ sông Cửu Long cần chuyển đổi từ sống chung sang chào đón lũ', 'Choáng ngợp và đau đớn những cảnh báo từ loạt phim Hành tinh của chúng ta',
    'Diễn từ ứng khẩu của thủ lĩnh da đỏ Xi-át-tơn', 'Dấu chân sinh thái của mỗi người và thông điệp từ Trái Đất',
    'Đọc như một hành trình', 'Đọc như một cuộc thám hiểm', 'Đọc để đồng hành và chia sẻ'],
  9: ['Chuyện người con gái Nam Xương', 'Dế chọi', 'Sơn Tinh - Thủy Tinh', 'Ngọc nữ về tay chân chủ', 'Nỗi niềm chinh phụ', 'Tiếng đàn mưa',
    'Nỗi sầu oán của người cung nữ', 'Kim - Kiều gặp gỡ', 'Lục Vân Tiên|Nguyễn Đình Chiểu', 'Tự tình|Hồ Xuân Hương', 'Kiều ở lầu Ngưng Bích',
    'Người con gái Nam Xương – một bi kịch của con người', 'Từ Thằng quỷ nhỏ của Nguyễn Nhật Ánh nghĩ về những phẩm chất của một tác phẩm viết cho thiếu nhi',
    'Ngày xưa', 'Hoàng Hạc lâu tống Mạnh Hạo Nhiên chi Quảng Lăng', 'Rô-mê-ô và Giu-li-ét', 'Lơ Xít', 'Bí ẩn của làn nước',
    'Âm mưu và tình yêu', 'Ba chàng sinh viên', 'Bài hát đồng sáu xu', 'Phạm Xuân Ẩn – tên người như cuộc đời', 'Ba viên ngọc bích',
    'Tiếng Việt|Lưu Quang Vũ', 'Mưa xuân|Nguyễn Bính', 'Một kiểu phát biểu luận đề độc đáo của Xuân Diệu ở bài thơ Vội vàng',
    'Miền quê', 'Đấu tranh cho một thế giới hòa bình', 'Biến đổi khí hậu – mối đe dọa sự tồn vong của hành tinh chúng ta',
    'Bài ca chúc tết thanh niên', 'Chuẩn bị hành trang', 'Yên Tử, núi thiêng', 'Văn hóa hoa – cây cảnh', 'Tình sông núi',
    'Khu trung tâm Hoàng thành Thăng Long – Hà Nội', 'Truyện Kiều|Nguyễn Du'],
  10: ['Truyện về các vị thần sáng tạo thế giới', 'Tản Viên từ Phán sự lục', 'Chữ người tử tù', 'Tê-dê', 'Chùm thơ hai-cư Nhật Bản',
    'Thu hứng|Đỗ Phủ', 'Mùa xuân chín', 'Bản hòa âm ngôn từ trong Tiếng thu của Lưu Trọng Lư', 'Cánh đồng', 'Hiền tài là nguyên khí của quốc gia',
    'Yêu và đồng cảm', 'Chữ bầu lên nhà thơ', 'Thế giới mạng và tôi', 'Héc-to từ biệt Ăng-đrô-mác', 'Đăm Săn đi bắt Nữ Thần Mặt Trời',
    'Ra-ma buộc tội', 'Xúy Vân giả dại', 'Huyện đường', 'Múa rối nước hiện đại soi bóng tiền nhân', 'Hồn thiêng đưa đường', 'Bình Ngô đại cáo',
    'Bảo kính cảnh giới', 'Dục Thúy Sơn', 'Ngôn chí|Nguyễn Trãi', 'Bạch Đằng hải khẩu', 'Người cầm quyền khôi phục uy quyền', 'Dưới bóng hoàng lan',
    'Một chuyện đùa nho nhỏ', 'Con khướu sổ lồng', 'Sự sống và cái chết', 'Nghệ thuật truyền thống của người Việt',
    'Phục hồi tầng ozone: Thành công hiếm hoi của nỗ lực toàn cầu', 'Tính cách của cây', 'Về chính chúng ta', 'Con đường không chọn',
    'Một đời như kẻ tìm đường', 'Mãi mãi tuổi hai mươi'],
  11: ['Vợ nhặt|Kim Lân', 'Chí Phèo|Nam Cao', 'Cải ơi|Nguyễn Ngọc Tư', 'Nhớ đồng|Tố Hữu', 'Tràng giang|Huy Cận', 'Con đường mùa đông',
    'Thời gian|Văn Cao', 'Cầu hiền chiếu', 'Tôi có một ước mơ', 'Một thời đại trong thi ca', 'Tiếp xúc với tác phẩm', 'Lời tiễn dặn',
    'Dương phụ hành', 'Thuyền và biển', 'Nàng Ờm nhắn nhủ', 'Sống, hay không sống – đó là vấn đề', 'Vĩnh biệt Cửu Trùng Đài',
    'Prô-mê-tê bị xiềng', 'Trao duyên|Nguyễn Du', 'Độc Tiểu Thanh kí', 'Chí khí anh hùng', 'Mộng đắc thái liên', 'Ai đã đặt tên cho dòng sông',
    'Và tôi vẫn muốn mẹ', 'Cà Mau quê xứ', 'Cây diêm cuối cùng', 'Nữ phóng viên đầu tiên', 'Trí thông minh nhân tạo',
    'Pa-ra-lim-pích: Một lịch sử chữa lành những vết thương', 'Ca nhạc ở Miệt Vườn', 'Bài ca ngất ngưởng', 'Văn tế nghĩa sĩ Cần Giuộc',
    'Cộng đồng và cá thể', 'Làm việc cũng là làm người', 'Truyện Kiều|Nguyễn Du'],
  12: ['Xuân Tóc Đỏ cứu quốc', 'Mùa lá rụng trong vườn', 'Trên xuồng cứu nạn', 'Cảm hoài|Đặng Dung', 'Tây Tiến|Quang Dũng', 'Đàn ghi ta của Lor-ca',
    'Bài thơ số 28', 'Nhìn về vốn văn hóa dân tộc', 'Năng lực sáng tạo', 'Mấy ý nghĩ về thơ', 'Cảm hứng và sáng tạo', 'Hải khẩu linh từ',
    'Muối của rừng', 'Bến trần gian', 'Nhân vật quan trọng', 'Giấu của', 'Cẩn thận hão', 'Tuyên ngôn Độc lập', 'Mộ|Hồ Chí Minh',
    'Chiều tối|Hồ Chí Minh', 'Nguyên tiêu|Hồ Chí Minh', 'Rằm tháng giêng|Hồ Chí Minh', 'Vọng nguyệt|Hồ Chí Minh', 'Ngắm trăng|Hồ Chí Minh',
    'Cảnh khuya|Hồ Chí Minh', 'Những trò lố hay là Va-ren và Phan Bội Châu', 'Nghệ thuật băm thịt gà', 'Bước vào đời', 'Vĩ tuyến 17',
    'Pa-ra-na', 'Giáo dục khai phóng ở Việt Nam nhìn từ Đông Kinh Nghĩa Thục', 'Đời muối', 'Sách thay đổi lịch sử loài người',
    'Vội vàng|Xuân Diệu', 'Trở về', 'Hồn Trương Ba, da hàng thịt', 'Khúc đồng quê'],
};

export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();

interface Entry { title: string; key: string; author: string; grades: number[] }
const ENTRIES: Entry[] = [];
for (const [g, list] of Object.entries(KNTT)) for (const s of list) {
  const [title, author = ''] = s.split('|');
  const key = plain(title);
  const old = ENTRIES.find(e => e.key === key && e.author === plain(author));
  if (old) old.grades.push(+g); else ENTRIES.push({ title, key, author: plain(author), grades: [+g] });
}
export const SGK_COUNT = ENTRIES.length;

const has = (hay: string, needle: string) => ` ${hay} `.includes(` ${needle} `);

/** Văn bản có trong SGK Ngữ văn KNTT: so nhan đề (bỏ phần trong ngoặc như "(trích)") và nguồn. */
export function sgkMatch(p: { title: string; source?: string }): { title: string; grades: number[] } | null {
  const t = plain(p.title.replace(/\([^)]*\)/g, ''));
  const all = plain(`${p.title} ${p.source ?? ''}`);
  const hit = ENTRIES.find(e => {
    const byAuthor = !!e.author && has(all, e.author);
    if (e.key.split(' ').length <= 2) return e.author ? has(all, e.key) && byAuthor : t === e.key;
    return t === e.key || has(all, e.key);
  });
  return hit ? { title: hit.title, grades: hit.grades } : null;
}

export const sgkLabel = (grades: number[]) => `SGK Ngữ văn ${grades.join(', ')} – Kết nối tri thức`;
