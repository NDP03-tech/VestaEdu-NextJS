import React from "react";
import { Link } from "react-router-dom";
import "./HomeStaticPreview.css";

import universityCourse from "../../assets/images/course/daihoc.jpg";
import examCourse from "../../assets/images/course/luyende.png";
import speakingCourse from "../../assets/images/course/speakingclub.jpg";
import studentBlog from "../../assets/images/blog/1.jpg";
import classroomBlog from "../../assets/images/blog/2.jpg";
import learningBlog from "../../assets/images/blog/3.jpg";

const courses = [
  {
    title: "Tiếng Anh giao tiếp",
    description: "Củng cố nền tảng và tự tin giao tiếp trong học tập, công việc.",
    image: speakingCourse,
    tag: "Giao tiếp",
  },
  {
    title: "Luyện thi IELTS",
    description: "Lộ trình luyện 4 kỹ năng, thực hành và cải thiện band điểm.",
    image: examCourse,
    tag: "IELTS",
  },
  {
    title: "Tiếng Anh học thuật",
    description: "Chuẩn bị kiến thức và kỹ năng tiếng Anh cho môi trường đại học.",
    image: universityCourse,
    tag: "Học thuật",
  },
];

const articles = [
  {
    title: "Xây dựng thói quen học tiếng Anh mỗi ngày",
    description: "Một kế hoạch nhỏ, đều đặn giúp việc học hiệu quả và bền vững hơn.",
    image: studentBlog,
  },
  {
    title: "Bí quyết cải thiện kỹ năng nghe",
    description: "Luyện nghe chủ động với tài liệu phù hợp trình độ của bạn.",
    image: classroomBlog,
  },
  {
    title: "Tạo môi trường học tập chủ động",
    description: "Tăng khả năng ghi nhớ bằng cách kết hợp học, luyện tập và phản hồi.",
    image: learningBlog,
  },
];

const HomeStaticPreview = () => (
  <section className="home-static-preview">
    <div className="container">
      <div className="home-static-heading">
        <span>VESTA ACADEMY</span>
        <h2>Chương trình học nổi bật</h2>
        <p>Dữ liệu mẫu tĩnh để kiểm tra giao diện trong thời gian API chưa có dữ liệu.</p>
      </div>

      <div className="home-static-grid">
        {courses.map((course) => (
          <article className="home-static-card" key={course.title}>
            <img src={course.image} alt={course.title} loading="lazy" />
            <div className="home-static-card-content">
              <span className="home-static-tag">{course.tag}</span>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <Link to="/course">Khám phá khóa học <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        ))}
      </div>

      <div className="home-static-heading home-static-news-heading">
        <span>GÓC CHIA SẺ</span>
        <h2>Kiến thức và cảm hứng học tập</h2>
      </div>
      <div className="home-static-grid">
        {articles.map((article) => (
          <article className="home-static-card home-static-article" key={article.title}>
            <img src={article.image} alt={article.title} loading="lazy" />
            <div className="home-static-card-content">
              <h3>{article.title}</h3>
              <p>{article.description}</p>
              <Link to="/blog">Đọc thêm <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default HomeStaticPreview;
