import { uid } from './exam';

export const TOPICS = [
  'Nghị lực, vượt khó', 'Học tập, tri thức', 'Lòng biết ơn, truyền thống', 'Đoàn kết, sẻ chia', 'Lí tưởng, cống hiến',
  'Môi trường, trách nhiệm', 'Lí luận: bản chất văn chương', 'Lí luận: nhà văn và sáng tạo', 'Lí luận: thơ',
] as const;
export type Topic = typeof TOPICS[number];

export interface Evidence { id: string; topic: Topic; content: string; source: string; mine?: boolean }

const e = (id: string, topic: Topic, content: string, source: string): Evidence => ({ id, topic, content, source });

// Chỉ đưa vào sự kiện, câu nói phổ biến đã đối chiếu; trích nguyên văn chỉ với tác phẩm đã hết thời hạn bảo hộ.
export const EVIDENCE: Evidence[] = [
  e('nl1', 'Nghị lực, vượt khó', 'Bị liệt cả hai tay từ năm 4 tuổi, cậu bé Nguyễn Ngọc Ký tập viết bằng chân, học hết phổ thông, đại học rồi trở thành thầy giáo dạy văn, Nhà giáo Ưu tú, tác giả cuốn tự truyện "Tôi đi học".', 'Thầy Nguyễn Ngọc Ký'),
  e('nl2', 'Nghị lực, vượt khó', 'Sinh năm 1982 tại Úc, không có tay chân do hội chứng tetra-amelia, Nick Vujicic vẫn học bơi, lướt sóng, tốt nghiệp đại học và trở thành diễn giả truyền cảm hứng đi khắp thế giới, sáng lập tổ chức Life Without Limbs.', 'Nick Vujicic'),
  e('nl3', 'Nghị lực, vượt khó', 'Mắc bệnh xơ cứng teo cơ một bên (ALS) từ năm 21 tuổi, liệt gần toàn thân và phải giao tiếp qua máy tổng hợp giọng nói, Stephen Hawking vẫn có nhiều công trình lớn về vũ trụ học và viết cuốn "Lược sử thời gian" (1988).', 'Stephen Hawking (1942 – 2018)'),
  e('nl4', 'Nghị lực, vượt khó', 'Mất cả thị giác lẫn thính giác khi chưa đầy hai tuổi, Helen Keller được cô giáo Anne Sullivan dạy chữ qua xúc giác, tốt nghiệp đại học Radcliffe năm 1904, trở thành nhà văn và nhà hoạt động xã hội.', 'Helen Keller (1880 – 1968)'),
  e('nl5', 'Nghị lực, vượt khó', '"Không có việc gì khó / Chỉ sợ lòng không bền / Đào núi và lấp biển / Quyết chí ắt làm nên." – bài thơ Bác Hồ tặng đơn vị thanh niên xung phong năm 1951.', 'Hồ Chí Minh'),
  e('nl6', 'Nghị lực, vượt khó', '"Có công mài sắt, có ngày nên kim."', 'Tục ngữ Việt Nam'),
  e('ht1', 'Học tập, tri thức', '"Vì lợi ích mười năm thì phải trồng cây, vì lợi ích trăm năm thì phải trồng người."', 'Hồ Chí Minh (1958)'),
  e('ht2', 'Học tập, tri thức', '"Học mà không suy nghĩ thì mờ tối, suy nghĩ mà không học thì nguy hại." – nhấn mạnh học phải đi đôi với tư duy.', 'Khổng Tử, Luận ngữ'),
  e('ht3', 'Học tập, tri thức', '"Giáo dục là vũ khí mạnh nhất mà bạn có thể dùng để thay đổi thế giới."', 'Nelson Mandela'),
  e('ht4', 'Học tập, tri thức', '"Trí tưởng tượng quan trọng hơn kiến thức." – Einstein nói trong một cuộc phỏng vấn năm 1929, đề cao sự sáng tạo bên cạnh việc tích lũy hiểu biết.', 'Albert Einstein'),
  e('ht5', 'Học tập, tri thức', 'Xuất thân nhà nghèo, Mạc Đĩnh Chi chăm học, đỗ Trạng nguyên năm 1304 đời Trần, nổi tiếng tài ứng đối khi đi sứ.', 'Trạng nguyên Mạc Đĩnh Chi'),
  e('bo1', 'Lòng biết ơn, truyền thống', '"Công cha như núi Thái Sơn / Nghĩa mẹ như nước trong nguồn chảy ra."', 'Ca dao Việt Nam'),
  e('bo2', 'Lòng biết ơn, truyền thống', '"Uống nước nhớ nguồn"; "Ăn quả nhớ kẻ trồng cây."', 'Tục ngữ Việt Nam'),
  e('bo3', 'Lòng biết ơn, truyền thống', 'Từ năm 1947, ngày 27/7 hằng năm được lấy làm Ngày Thương binh – Liệt sĩ, thể hiện đạo lí tri ân những người đã hi sinh vì Tổ quốc.', 'Ngày Thương binh – Liệt sĩ'),
  e('bo4', 'Lòng biết ơn, truyền thống', 'Năm 2012, UNESCO ghi danh "Tín ngưỡng thờ cúng Hùng Vương ở Phú Thọ" là Di sản văn hóa phi vật thể đại diện của nhân loại – minh chứng cho đạo lí hướng về cội nguồn.', 'UNESCO (2012)'),
  e('dk1', 'Đoàn kết, sẻ chia', '"Một cây làm chẳng nên non / Ba cây chụm lại nên hòn núi cao."', 'Ca dao Việt Nam'),
  e('dk2', 'Đoàn kết, sẻ chia', '"Bầu ơi thương lấy bí cùng / Tuy rằng khác giống nhưng chung một giàn."', 'Ca dao Việt Nam'),
  e('dk3', 'Đoàn kết, sẻ chia', '"Đoàn kết, đoàn kết, đại đoàn kết / Thành công, thành công, đại thành công."', 'Hồ Chí Minh'),
  e('dk4', 'Đoàn kết, sẻ chia', 'Mùa dịch Covid-19 năm 2020, anh Hoàng Tuấn Anh (TP. Hồ Chí Minh) chế tạo "ATM gạo" phát gạo miễn phí tự động cho người khó khăn; mô hình nhanh chóng lan ra nhiều tỉnh thành.', '"ATM gạo" mùa dịch'),
  e('lt1', 'Lí tưởng, cống hiến', 'Bác sĩ Đặng Thùy Trâm tình nguyện vào chiến trường, hi sinh năm 1970 tại Đức Phổ (Quảng Ngãi). Cuốn nhật kí của chị được một cựu binh Mĩ giữ gìn, trao lại gia đình và xuất bản năm 2005, lay động nhiều thế hệ.', 'Liệt sĩ, bác sĩ Đặng Thùy Trâm (1942 – 1970)'),
  e('lt2', 'Lí tưởng, cống hiến', 'Năm 1946, kĩ sư Trần Đại Nghĩa rời bỏ cuộc sống đầy đủ ở Pháp, theo Bác Hồ về nước; ông cùng đồng đội chế tạo súng ba-dô-ca, súng không giật SKZ phục vụ kháng chiến.', 'Giáo sư Trần Đại Nghĩa'),
  e('lt3', 'Lí tưởng, cống hiến', 'Giáo sư, bác sĩ Tôn Thất Tùng nghiên cứu phương pháp mổ gan mang tên ông ("cắt gan khô"), đóng góp lớn cho y học Việt Nam và thế giới.', 'Giáo sư Tôn Thất Tùng'),
  e('mt1', 'Môi trường, trách nhiệm', 'Năm 2018, ở tuổi 15, Greta Thunberg một mình bãi khóa ngồi trước Quốc hội Thụy Điển để đòi hành động vì khí hậu, khởi đầu phong trào "Fridays for Future" lan ra toàn cầu.', 'Greta Thunberg'),
  e('mt2', 'Môi trường, trách nhiệm', 'Chiến dịch Giờ Trái Đất do WWF khởi xướng năm 2007 tại Sydney (Úc): tắt đèn một giờ để kêu gọi tiết kiệm năng lượng; Việt Nam hưởng ứng từ năm 2009.', 'Giờ Trái Đất'),
  e('mt3', 'Môi trường, trách nhiệm', '"Không có hành tinh thứ hai" (There is no Planet B) – khẩu hiệu quen thuộc của các phong trào vì khí hậu, nhắc rằng Trái Đất là ngôi nhà duy nhất.', 'Khẩu hiệu phong trào khí hậu'),
  e('ll1', 'Lí luận: bản chất văn chương', '"Nghệ thuật không cần phải là ánh trăng lừa dối, không nên là ánh trăng lừa dối; nghệ thuật có thể chỉ là tiếng đau khổ kia, thoát ra từ những kiếp lầm than."', 'Nam Cao, Trăng sáng'),
  e('ll2', 'Lí luận: bản chất văn chương', '"Một tác phẩm thật giá trị phải vượt lên bên trên tất cả các bờ cõi và giới hạn, phải là một tác phẩm chung cho cả loài người."', 'Nam Cao, Đời thừa'),
  e('ll3', 'Lí luận: bản chất văn chương', '"Văn chương không phải là một cách đem đến cho người đọc sự thoát li hay sự quên; trái lại văn chương là một thứ khí giới thanh cao và đắc lực mà chúng ta có, để vừa tố cáo và thay đổi một cái thế giới giả dối và tàn ác, vừa làm cho lòng người được thêm trong sạch và phong phú hơn."', 'Thạch Lam, Theo giòng'),
  e('ll4', 'Lí luận: bản chất văn chương', 'Hoài Thanh khẳng định: "Văn chương sẽ là hình dung của sự sống muôn hình vạn trạng"; theo ông, cội nguồn sâu xa của văn chương là tình thương con người, rộng ra là thương muôn vật, muôn loài.', 'Hoài Thanh, Ý nghĩa văn chương'),
  e('ll5', 'Lí luận: bản chất văn chương', '"Văn học là nhân học" – văn học lấy con người làm đối tượng trung tâm để phản ánh và khám phá.', 'M. Gorki'),
  e('nv1', 'Lí luận: nhà văn và sáng tạo', '"Văn chương không cần đến những người thợ khéo tay, làm theo một vài kiểu mẫu đưa cho. Văn chương chỉ dung nạp những người biết đào sâu, biết tìm tòi, khơi những nguồn chưa ai khơi, và sáng tạo những cái gì chưa có."', 'Nam Cao, Đời thừa'),
  e('nv2', 'Lí luận: nhà văn và sáng tạo', '"Sự cẩu thả trong bất cứ nghề gì cũng là một sự bất lương rồi. Nhưng sự cẩu thả trong văn chương thì thật là đê tiện."', 'Nam Cao, Đời thừa'),
  e('nv3', 'Lí luận: nhà văn và sáng tạo', '"Cái đẹp man mác khắp vũ trụ, len lỏi khắp hang cùng ngõ hẻm, tiềm tàng ở mọi vật tầm thường. Công việc của nhà văn là phát hiện ra cái đẹp ở chỗ mà không ai ngờ tới, tìm cái đẹp kín đáo và che lấp của sự vật, cho người đọc một bài học trông nhìn và thưởng thức."', 'Thạch Lam, Theo giòng'),
  e('th1', 'Lí luận: thơ', '"Thơ phát khởi từ lòng người ta." – nhấn mạnh thơ bắt nguồn từ cảm xúc chân thật.', 'Lê Quý Đôn'),
  e('th2', 'Lí luận: thơ', '"Cái gốc của thơ là tình cảm, mầm là ngôn ngữ, hoa là âm thanh, quả là ý nghĩa."', 'Bạch Cư Dị (đời Đường, Trung Quốc)'),
];

const KEY = 'tmtvan.evidence';
const mine = (): Evidence[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
};
export const allEvidence = () => [...mine(), ...EVIDENCE];
export function addMyEvidence(x: Pick<Evidence, 'topic' | 'content' | 'source'>) {
  const item: Evidence = { ...x, id: uid(), mine: true };
  localStorage.setItem(KEY, JSON.stringify([item, ...mine()]));
  return item;
}
export const removeMyEvidence = (id: string) => localStorage.setItem(KEY, JSON.stringify(mine().filter(x => x.id !== id)));

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
export const filterEvidence = (list: Evidence[], topic: string, q: string) =>
  list.filter(x => (topic === 'Tất cả' || x.topic === topic) && plain(x.content + ' ' + x.source).includes(plain(q.trim())));
