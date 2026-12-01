import React from "react";
import { Link } from "react-router-dom";
import "./HomeStaticShowcase.css";
import courseEnglish from "../../assets/images/course/1.jpg";
import courseSpeaking from "../../assets/images/course/speakingclub.jpg";
import courseExam from "../../assets/images/course/luyende.png";
import blogStudy from "../../assets/images/blog/1.jpg";
import blogIelts from "../../assets/images/blog/2.jpg";
import blogSkills from "../../assets/images/blog/3.jpg";

const courses = [
 { title: "IELTS Foundation", level: "Cơ bản", duration: "12 tuần", image: courseEnglish, description: "Xây dựng nền tảng từ vựng, ngữ pháp và bốn kỹ năng IELTS." },
 { title: "Speaking Club", level: "Mọi trình độ", duration: "8 tuần", image: courseSpeaking, description: "Luyện phản xạ giao tiếp và sự tự tin khi nói tiếng Anh." },
 { title: "IELTS Intensive", level: "Trung cấp", duration: "10 tuần", image: courseExam, description: "Luyện chiến thuật làm bài và cải thiện band điểm mục tiêu." }
];
const articles = [
 { title: "Bắt đầu hành trình học tiếng Anh hiệu quả", category: "Study tips", image: blogStudy },
 { title: "Cách luyện IELTS mỗi ngày", category: "IELTS", image: blogIelts },
 { title: "Phát triển kỹ năng tiếng Anh toàn diện", category: "Learning", image: blogSkills }
];
export default function HomeStaticShowcase() {
 return <section className="home-static-showcase" aria-label="Nội dung mẫu Vesta Academy"><div className="container">
  <div className="home-static-heading"><span>NỘI DUNG MẪU · STATIC DATA</span><h2>Khóa học nổi bật</h2><p>Dữ liệu tĩnh để kiểm tra giao diện trong khi API đang được hoàn thiện.</p></div>
  <div className="home-static-grid">{courses.map(course => <article className="home-static-card" key={course.title}><img src={course.image} alt={course.title} loading="lazy"/><div className="home-static-card-body"><span className="home-static-meta">{course.level} · {course.duration}</span><h3>{course.title}</h3><p>{course.description}</p><Link to="/course">Khám phá khóa học <span aria-hidden="true">→</span></Link></div></article>)}</div>
  <div className="home-static-heading home-static-articles-heading"><span>GÓC HỌC TẬP</span><h2>Bài viết dành cho bạn</h2></div>
  <div className="home-static-grid home-static-article-grid">{articles.map(article => <article className="home-static-card home-static-article" key={article.title}><img src={article.image} alt={article.title} loading="lazy"/><div className="home-static-card-body"><span className="home-static-meta">{article.category}</span><h3>{article.title}</h3><Link to="/blog">Đọc thêm <span aria-hidden="true">→</span></Link></div></article>)}</div>
 </div></section>;
}
