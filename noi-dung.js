/* ============================================================
   TẤT CẢ NỘI DUNG CẦN SỬA NẰM Ở FILE NÀY.
   - Chỉ sửa chữ nằm giữa hai dấu nháy "...".
   - Trong câu chữ, đừng dùng dấu nháy kép ("); hãy dùng nháy đơn.
   - Ảnh: chép vào thư mục "anh" rồi ghi đúng tên file (jpg, png, webp).
     Ảnh iPhone đuôi .heic phải đổi sang .jpg trước.
     Chưa có ảnh thì web tự hiện hình vẽ thay thế.
   ============================================================ */
window.NOI_DUNG = {
  // true: bản gọn (hộp quà, lật thẻ, thổi nến, lá thư).
  // false: bản đầy đủ, có thêm mật khẩu, đố vui, đoán quà, ghép mật mã và chỗ giấu quà.
  banGon: true,

  // Đổi thành false khi đã sửa xong, để ẩn nhãn "Bản nháp" ở cuối trang.
  banNhap: false,

  ten: "bé iu",                        // tên hoặc biệt danh bạn ấy

  ngaySinh: "02/01",                        // ví dụ "14/02", hiện số lớn ở trang đầu. Để trống thì ẩn

  // ---------- HỘP QUÀ 3D ----------
  // Mỗi câu là một chấm trên hộp, từ 1 đến 8 câu. Nên ngắn dưới 30 chữ.
  loiChuc: [
    "Chúc bé iu tuổi mới thật nhiều niềm vui, cười nhiều hơn khóc.",
    "Chúc bé luôn khoẻ mạnh, ăn ngon và ngủ đủ giấc.",
    "Chúc những điều bé đang cố gắng đều có kết quả xứng đáng.",
    "Chúc bé luôn được yêu thương, kể cả những ngày bé khó ở nhất.",
    "Chúc mình có thêm thật nhiều sinh nhật bên nhau nữa.",
    "Chúc bé iu tuổi mới công việc thuận lợi.",
    "Chúc bé iu tuổi mới thành công trong các quyết định.",
    "Mong 1 năm thuận lợi cho 2 đứa mình.",
  ],

  // Các ảnh lần lượt bật ra từ hộp khi bấm "Mở hộp quà", tối đa 7 ảnh.
  // Ảnh cuối danh sách nằm ở giữa. Để [] thì không có ảnh.
  anhMoHop: ["anh/1.jpg", "anh/2.jpg", "anh/3.jpg", "anh/5.jpg", "anh/4.jpg", "anh/cuoi.jpg", "anh/mo-hop.jpg"],

  // Màu vệt pixel chạy theo chuột hoặc ngón tay. Để trống "" thì tắt hiệu ứng.
  mauChuot: "#FF3D8F",

  // ---------- MỞ ĐẦU ----------
  moDau: {
    tieuDe: "Chúc mừng sinh nhật bé iu",
    loiChao: "Có một món quà đang được giấu. Muốn tìm ra nó, bé phải qua ba chặng và gom đủ ba mẩu mật mã.",
    cauHoi: "Ngày mình chính thức quen nhau?",
    matKhau: "0101",                   // ngày + tháng, 4 chữ số (0101 = ngày 01/01)
    goiY: "Gõ ngày trước, tháng sau. Ví dụ 14/02 là 1402.",
  },

  // ---------- CHẶNG 1: ĐỐ VUI ----------
  // dung: đáp án đúng | sai: các đáp án sai | treu: câu trêu khi chọn sai
  // kyNiem: câu hiện dưới ảnh khi trả lời đúng. Thêm bớt câu thoải mái.
  doVui: [
    {
      hoi: "Lần đầu hai đứa đi chơi riêng là ở đâu?",
      dung: "Quán cà phê",
      sai: ["Rạp chiếu phim", "Công viên", "Quán ốc"],
      treu: "Ơ, thế hôm đó bé đi với ai?",
      anh: "anh/1.jpg",
      kyNiem: "Hôm đó anh đến sớm nửa tiếng vì hồi hộp.",
    },
    {
      hoi: "Ai là người nhắn tin trước?",
      dung: "Anh",
      sai: ["Bé", "Hai đứa cùng lúc", "Bạn thân nhắn hộ"],
      treu: "Mở lại tin nhắn cũ mà xem nhé.",
      anh: "anh/2.jpg",
      kyNiem: "Soạn rồi xoá năm lần mới dám gửi.",
    },
    {
      hoi: "Khi bé dỗi, cách nào dỗ hiệu quả nhất?",
      dung: "Mua trà sữa",
      sai: ["Giảng đạo lý", "Im lặng chờ qua", "Gửi ảnh chế"],
      treu: "Cách này thử rồi, hậu quả rất nặng nề.",
      anh: "anh/3.jpg",
      kyNiem: "Tỉ lệ thành công: gần như tuyệt đối.",
    },
    {
      hoi: "Câu nào bé nói nhiều nhất?",
      dung: "Ăn gì cũng được",
      sai: ["Bé no rồi", "Đi ngủ sớm thôi", "Hôm nay không mua gì đâu"],
      treu: "Câu này anh chưa nghe bao giờ luôn.",
      anh: "anh/4.jpg",
      kyNiem: "Và sau đó không món nào được cả.",
    },
    {
      hoi: "Anh thích nhất điều gì ở bé?",
      dung: "Tất cả những điều này",
      sai: ["Nụ cười", "Giọng nói", "Lúc bé kể chuyện say sưa"],
      treu: "Đúng, nhưng mà chưa đủ.",
      anh: "anh/5.jpg",
      kyNiem: "Hỏi mẹo đấy. Chọn một thì không công bằng.",
    },
  ],
  loiThang1: "Nhớ kỹ thế này thì không ai lừa bé được rồi.",

  // ---------- CHẶNG 2: LẬT THẺ ----------
  // Nên để đúng 6 ảnh. chu: câu ngắn hiện khi tìm ra cặp đó.
  latThe: [
    { anh: "anh/1.jpg", chu: "Hành lang tàu" },
    { anh: "anh/2.jpg", chu: "Bên cửa sổ tàu" },
    { anh: "anh/3.jpg", chu: "Hai cốc đầy" },
    { anh: "anh/4.jpg", chu: "Đêm áo trắng" },
    { anh: "anh/5.jpg", chu: "Bên lan can" },
    { anh: "anh/6.jpg", chu: "Bức tường đầy sao" },
  ],
  loiThang2: "Sáu kỷ niệm, và còn rất nhiều cái nữa chưa kịp chụp.",

  // ---------- CHẶNG 3: ĐOÁN QUÀ ----------
  // dapAn: mọi cách gõ được chấp nhận (không cần lo viết hoa hay dấu).
  doanQua: {
    goiY: [
      "Nó nhỏ hơn một quyển sách.",
      "Bé có thể mang nó theo mỗi ngày.",
      "Nó lấp lánh khi có ánh sáng.",
      "Nó nằm ở cổ.",
    ],
    dapAn: ["dây chuyền", "vòng cổ"],
    tenQua: "Một sợi dây chuyền",
    treu: ["Chưa phải đâu.", "Gần đúng... à không, xa lắm.", "Ý hay, để dành năm sau."],
  },
  loiThang3: "Biết là quà gì rồi. Giờ chỉ còn thiếu chỗ giấu.",

  // ---------- GHÉP MẬT MÃ ----------
  // ma: đúng 3 chữ số. Các mẩu được phát lộn xộn, bạn ấy phải xếp lại.
  matMa: {
    ma: "520",
    goiY: "Ba số này đọc theo tiếng Trung nghe giống một câu tỏ tình.",
  },

  // ---------- THỔI NẾN ----------
  soNen: 5,                            // từ 1 đến 7
  loiUoc: "Nhắm mắt, ước một điều, rồi thổi thật mạnh vào điện thoại.",

  // ---------- THƯ CUỐI ----------
  thu: {
    anh: "anh/cuoi.jpg",
    // Mỗi dòng trong nháy là một đoạn.
    doan: [
      "Chúc mừng sinh nhật bé iu.",
      "Cảm ơn bé vì những chuyến đi, những đêm đi chơi và cả những ngày bình thường mình ở cạnh nhau. Mấy tấm phim kia không chụp hết được, nhưng nhìn lại tấm nào mình cũng thấy vui.",
      "Tuổi mới, mình mong công việc của bé thuận lợi, quyết định nào của bé cũng dẫn tới điều tốt đẹp. Hôm nào mệt thì nhớ là luôn có mình ở đây.",
      "Mong một năm thật thuận lợi cho hai đứa mình.",
    ],
    ky: "Người thương của bé",
  },
  choGiau: "Mở ngăn kéo thứ hai của bàn làm việc.",   // chỗ giấu quà thật

  // ---------- QUÁN SẼ ĐI ĂN ----------
  // Hiện ở tab Quán ăn: bé chọn quán, đánh dấu quán đã đi. Thêm bớt dòng thoải mái.
  // mon và diaChi có thể để trống "". Nút bản đồ tìm theo tên quán và diaChi.
  // Dòng nào còn tên mẫu 'Tên quán ...' thì web tự ẩn. Bé cũng tự thêm quán được ngay trên web.
  // Muốn ẩn cả tab này thì để: quanAn: [],
  tieuDeQuan: "Những quán mình sẽ đi ăn",
  quanAn: [
    { ten: "Haidilao", mon: "", diaChi: "" },
    { ten: "Manwah", mon: "", diaChi: "" },
    { ten: "Garden Kitchen", mon: "", diaChi: "" },
    { ten: "Sen Tây Hồ", mon: "", diaChi: "" },
    { ten: "Mai Bistro", mon: "", diaChi: "" },
  ],
};
