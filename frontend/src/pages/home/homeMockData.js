import courseSpeaking from "../../assets/images/course/speakingclub.jpg";
import courseExam from "../../assets/images/course/luyende.png";
import courseUniversity from "../../assets/images/course/daihoc.jpg";
import courseSchool from "../../assets/images/course/thptthcs.jpg";
import courseWriting from "../../assets/images/course/vietnoi.jpg";
import courseGeneral from "../../assets/images/course/1.jpg";
import blogStudy from "../../assets/images/blog/1.jpg";
import blogListening from "../../assets/images/blog/2.jpg";
import blogLearning from "../../assets/images/blog/3.jpg";
import blogExam from "../../assets/images/blog/4.jpg";
import service1 from "../../assets/images/service/1.png";
import service2 from "../../assets/images/service/2.png";
import service3 from "../../assets/images/service/3.png";
import service4 from "../../assets/images/service/4.png";
import event1 from "../../assets/images/event/1.jpg";
import event2 from "../../assets/images/event/2.jpg";
import event3 from "../../assets/images/event/3.jpg";
import event4 from "../../assets/images/event/4.jpg";
import sliderCover from "../../assets/images/slider/anhcover.jpg";
import sliderLearning from "../../assets/images/slider/image.png";
import sliderMobile from "../../assets/images/slider/12.jpg";
import aboutImage from "../../assets/images/about/ab.png";
import footerLogo from "../../assets/images/logos/logo-footer.png";

export const USE_HOME_MOCK_DATA = true;

export const HOME_MOCK_DATA = {
  slider: [
    { image: sliderCover, mobileImage: sliderCover, alt: "Vesta Academy" },
    { image: sliderLearning, mobileImage: sliderMobile, alt: "Lộ trình học tiếng Anh tại Vesta Academy" },
  ],
  about: {
    image: aboutImage, badge: footerLogo, experience: "14",
    eyebrow: "Chào mừng đến với", title: "VESTA", subtitle: "ACADEMY",
    lead: "Giáo dục không chỉ là việc truyền đạt kiến thức, mà còn là hành trình khám phá tri thức và chắp cánh ước mơ.",
    description: "Những bài học truyền cảm hứng giúp người học tự tin sử dụng tiếng Anh và sẵn sàng cho tương lai.",
    stats: [{ value: "7.0", label: "IELTS mục tiêu" }, { value: "4", label: "Tháng / khoá" }, { value: "100%", label: "Cam kết đầu ra" }],
    supportEmail: "info@vestaedu.online",
  },
  featuredPrograms: [
    { id: "program-ielts", title: "Luyện thi IELTS chuyên sâu", level: "MỤC TIÊU 6.5+", audience: "IELTS PATHWAY", description: "Lộ trình cá nhân hóa đủ bốn kỹ năng, luyện đề và chiến lược làm bài theo band mục tiêu.", duration: "12–16 tuần", format: "Online / Offline", image: courseExam },
    { id: "program-communication", title: "Tiếng Anh giao tiếp thực tế", level: "ALL LEVELS", audience: "COMMUNICATION", description: "Phát triển phản xạ nghe nói qua tình huống đời sống, học tập và công việc.", duration: "8–12 tuần", format: "Lớp tương tác", image: courseSpeaking },
    { id: "program-academic", title: "Tiếng Anh học thuật", level: "ACADEMIC", audience: "ACADEMIC ENGLISH", description: "Củng cố kỹ năng đọc, viết và thuyết trình phục vụ học tập trong môi trường quốc tế.", duration: "10 tuần", format: "Online / Offline", image: courseUniversity },
  ],
  courses: [
    { id: "demo-course-1", title: "Tiếng Anh giao tiếp", name: "Giao tiếp", lesson: 24, price: "1.500.000đ", dis: "2.000.000đ", author: "Vesta Academy", duration: "8 tuần", schedule: "Thứ 2 - 4 - 6", review: 4.8, description: "Củng cố nền tảng và tự tin giao tiếp.", image: courseSpeaking },
    { id: "demo-course-2", title: "Luyện thi IELTS", name: "IELTS", lesson: 36, price: "3.500.000đ", dis: "4.200.000đ", author: "Vesta Academy", duration: "12 tuần", schedule: "Thứ 3 - 5 - 7", review: 4.9, description: "Luyện bốn kỹ năng theo band điểm mục tiêu.", image: courseExam },
    { id: "demo-course-3", title: "Tiếng Anh học thuật", name: "Học thuật", lesson: 30, price: "2.800.000đ", dis: "3.500.000đ", author: "Vesta Academy", duration: "10 tuần", schedule: "Cuối tuần", review: 4.7, description: "Chuẩn bị tiếng Anh cho học tập quốc tế.", image: courseUniversity },
    { id: "demo-course-4", title: "Tiếng Anh thiếu niên", name: "Teens", lesson: 28, price: "2.200.000đ", dis: "2.800.000đ", author: "Vesta Academy", duration: "10 tuần", schedule: "Thứ 2 - 6", review: 4.8, description: "Xây nền tảng tiếng Anh vững chắc cho học sinh.", image: courseSchool },
    { id: "demo-course-5", title: "Kỹ năng viết tiếng Anh", name: "Writing", lesson: 20, price: "1.800.000đ", dis: "2.300.000đ", author: "Vesta Academy", duration: "6 tuần", schedule: "Thứ 3 - 5", review: 4.6, description: "Rèn luyện cách viết rõ ràng và mạch lạc.", image: courseWriting },
    { id: "demo-course-6", title: "Tiếng Anh nền tảng", name: "Foundation", lesson: 32, price: "2.000.000đ", dis: "2.600.000đ", author: "Vesta Academy", duration: "8 tuần", schedule: "Cuối tuần", review: 4.7, description: "Ngữ pháp và từ vựng thiết yếu cho người mới.", image: courseGeneral },
  ],
  services: [
    { image: service1, title: "Lộ trình cá nhân hóa" },
    { image: service2, title: "Đội ngũ giảng viên" },
    { image: service3, title: "Theo sát tiến độ học" },
    { image: service4, title: "Cộng đồng Speaking Club" },
  ],
  counters: [
    { countNum: 1478, countTitle: "Học viên đã đào tạo", counterSubtext: "LEARNERS" },
    { countNum: 12, countTitle: "Khoá học đang mở", counterSubtext: "AVAILABLE COURSES" },
    { countNum: 28, countTitle: "Sự kiện đã tổ chức", counterSubtext: "SUCCESS EVENTS" },
    { countNum: 95, countTitle: "Tỷ lệ hài lòng", counterSubtext: "SATISFACTION %" },
  ],
  events: [
    { id: "demo-event-1", dayCount: "15", date: "Tháng 12, 2026", startTime: "09:00", endTime: "11:00", category: "Workshop", title: "Workshop: Bí quyết chinh phục IELTS", location: "Vesta Academy", image: event1 },
    { id: "demo-event-2", dayCount: "20", date: "Tháng 12, 2026", startTime: "14:00", endTime: "16:00", category: "Speaking", title: "English Speaking Day", location: "Online và tại trung tâm", image: event2 },
    { id: "demo-event-3", dayCount: "05", date: "Tháng 1, 2027", startTime: "08:30", endTime: "10:30", category: "Open day", title: "Trải nghiệm lớp học thử miễn phí", location: "Vesta Academy", image: event3 },
    { id: "demo-event-4", dayCount: "12", date: "Tháng 1, 2027", startTime: "15:00", endTime: "17:00", category: "Community", title: "English Conversation Meetup", location: "Vesta Academy", image: event4 },
  ],
  blogs: [
    { id: "demo-blog-1", title: "Xây dựng thói quen học tiếng Anh mỗi ngày", author: "Vesta Academy", publishedDate: "01/12/2026", category: "Study tips", description: "Những phương pháp nhỏ giúp bạn duy trì việc học tiếng Anh mỗi ngày.", image: blogStudy },
    { id: "demo-blog-2", title: "Bí quyết cải thiện kỹ năng nghe", author: "Vesta Academy", publishedDate: "25/11/2026", category: "IELTS", description: "Luyện nghe chủ động với tài liệu phù hợp trình độ của bạn.", image: blogListening },
    { id: "demo-blog-3", title: "Tạo môi trường học tập chủ động", author: "Vesta Academy", publishedDate: "18/11/2026", category: "Learning", description: "Tạo môi trường học tập tích cực để tiến bộ bền vững.", image: blogLearning },
    { id: "demo-blog-4", title: "Lập kế hoạch ôn thi IELTS hiệu quả", author: "Vesta Academy", publishedDate: "10/11/2026", category: "Exam preparation", description: "Phân bổ thời gian và chọn tài liệu phù hợp với mục tiêu.", image: blogExam },
  ],
  footer: {
    phone: "+84 838 77 99 88", email: "info@vestaedu.online", year: "2026",
    copyright: "VESTA ACADEMY", followLabel: "Kết nối với Vesta",
    tagline: "Đồng hành cùng bạn trên hành trình chinh phục tri thức và mở rộng tương lai.",
    address: "Việt Nam",
    ctaEyebrow: "BẮT ĐẦU HÀNH TRÌNH CỦA BẠN",
    ctaTitle: "Sẵn sàng nâng tầm tiếng Anh cùng Vesta?",
    ctaButton: "Khám phá khóa học",
    facebook: "https://www.facebook.com/",
    youtube: "https://www.youtube.com/",
  },
};

export default HOME_MOCK_DATA;
