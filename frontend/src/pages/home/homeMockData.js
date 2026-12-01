import courseSpeaking from "../../assets/images/course/speakingclub.jpg";
import courseExam from "../../assets/images/course/luyende.png";
import courseUniversity from "../../assets/images/course/daihoc.jpg";
import blogStudy from "../../assets/images/blog/1.jpg";
import blogListening from "../../assets/images/blog/2.jpg";
import blogLearning from "../../assets/images/blog/3.jpg";
import service1 from "../../assets/images/service/1.png";
import service2 from "../../assets/images/service/2.png";
import service3 from "../../assets/images/service/3.png";
import service4 from "../../assets/images/service/4.png";
import sliderCover from "../../assets/images/slider/anhcover.jpg";
import sliderLearning from "../../assets/images/slider/image.png";
import sliderMobile from "../../assets/images/slider/12.jpg";
import aboutImage from "../../assets/images/about/ab.png";
import footerLogo from "../../assets/images/logos/logo-footer.png";

// Keep this true while previewing the homepage without depending on backend data.
// Set it to false to use the live course, event and blog APIs.
export const USE_HOME_MOCK_DATA = true;

export const HOME_MOCK_DATA = {
  slider: [
    { image: sliderCover, mobileImage: sliderCover, alt: "Vesta Academy" },
    { image: sliderLearning, mobileImage: sliderMobile, alt: "Lộ trình học tiếng Anh tại Vesta Academy" },
  ],
  about: {
    image: aboutImage,
    badge: footerLogo,
    experience: "14",
    eyebrow: "Chào mừng đến với",
    title: "VESTA",
    subtitle: "ACADEMY",
    lead: "Giáo dục không chỉ là việc truyền đạt kiến thức, mà còn là hành trình khám phá tri thức và chắp cánh ước mơ.",
    description: "Tại đây, chúng tôi cam kết mang đến những bài học đầy cảm hứng, giúp bạn mở rộng tầm nhìn và chuẩn bị cho tương lai thành công.",
    stats: [
      { value: "7.0", label: "IELTS mục tiêu" },
      { value: "4", label: "Tháng / khoá" },
      { value: "100%", label: "Cam kết đầu ra" },
    ],
    supportEmail: "info@vestaedu.online",
  },
  courses: [
    { id: "demo-course-1", title: "Tiếng Anh giao tiếp", name: "Giao tiếp", lesson: 24, price: "1.500.000đ", dis: "2.000.000đ", author: "Vesta Academy", duration: "8 tuần", schedule: "Thứ 2 - 4 - 6", review: 4.8, description: "Củng cố nền tảng và tự tin giao tiếp trong học tập, công việc.", image: courseSpeaking },
    { id: "demo-course-2", title: "Luyện thi IELTS", name: "IELTS", lesson: 36, price: "3.500.000đ", dis: "4.200.000đ", author: "Vesta Academy", duration: "12 tuần", schedule: "Thứ 3 - 5 - 7", review: 4.9, description: "Lộ trình luyện bốn kỹ năng, thực hành và cải thiện band điểm.", image: courseExam },
    { id: "demo-course-3", title: "Tiếng Anh học thuật", name: "Học thuật", lesson: 30, price: "2.800.000đ", dis: "3.500.000đ", author: "Vesta Academy", duration: "10 tuần", schedule: "Cuối tuần", review: 4.7, description: "Chuẩn bị tiếng Anh cho môi trường học tập và làm việc quốc tế.", image: courseUniversity },
  ],
  services: [
    { image: service1, title: "5+ chương trình học" },
    { image: service2, title: "6+ giảng viên" },
    { image: service3, title: "7+ năm phát triển" },
    { image: service4, title: "Speaking Club" },
  ],
  counters: [
    { countNum: 1478, countTitle: "Học viên đã đào tạo", counterSubtext: "LEARNERS" },
    { countNum: 12, countTitle: "Khoá học đang mở", counterSubtext: "AVAILABLE COURSES" },
    { countNum: 28, countTitle: "Sự kiện đã tổ chức", counterSubtext: "SUCCESS EVENTS" },
    { countNum: 95, countTitle: "Tỷ lệ hài lòng", counterSubtext: "SATISFACTION %" },
  ],
  events: [
    { id: "demo-event-1", dayCount: "15", date: "Tháng 12, 2026", startTime: "09:00", endTime: "11:00", category: "Workshop", title: "Workshop: Bí quyết chinh phục IELTS", location: "Vesta Academy" },
    { id: "demo-event-2", dayCount: "20", date: "Tháng 12, 2026", startTime: "14:00", endTime: "16:00", category: "Speaking", title: "English Speaking Day", location: "Online và tại trung tâm" },
    { id: "demo-event-3", dayCount: "05", date: "Tháng 1, 2027", startTime: "08:30", endTime: "10:30", category: "Open day", title: "Trải nghiệm lớp học thử miễn phí", location: "Vesta Academy" },
  ],
  footer: { phone: "+84 83877 99 88", email: "info@vestaedu.online", year: "2026", copyright: "VESTA ACADEMY", followLabel: "Follow us" },
  blogs: [
    { id: "demo-blog-1", title: "Xây dựng thói quen học tiếng Anh mỗi ngày", author: "Vesta Academy", publishedDate: "01/12/2026", category: "Study tips", description: "Những phương pháp nhỏ giúp bạn duy trì việc học tiếng Anh mỗi ngày.", image: blogStudy },
    { id: "demo-blog-2", title: "Bí quyết cải thiện kỹ năng nghe", author: "Vesta Academy", publishedDate: "25/11/2026", category: "IELTS", description: "Luyện nghe chủ động với tài liệu phù hợp trình độ của bạn.", image: blogListening },
    { id: "demo-blog-3", title: "Tạo môi trường học tập chủ động", author: "Vesta Academy", publishedDate: "18/11/2026", category: "Learning", description: "Tạo môi trường học tập tích cực để tiến bộ bền vững.", image: blogLearning },
  ],
};

export default HOME_MOCK_DATA;
