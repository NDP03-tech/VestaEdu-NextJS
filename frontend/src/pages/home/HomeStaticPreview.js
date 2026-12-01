import React from "react";
import { Link } from "react-router-dom";
import "./HomeStaticPreview.css";

import { HOME_MOCK_DATA } from "./homeMockData";

const HomeStaticPreview = () => (
  <section className="home-static-preview">
    <div className="container">
      <div className="home-static-heading">
        <span>VESTA ACADEMY</span>
        <h2>Chương trình học nổi bật</h2>
        <p>Dữ liệu mẫu tĩnh để kiểm tra giao diện trong thời gian API chưa có dữ liệu.</p>
      </div>

      <div className="home-static-grid">
        {HOME_MOCK_DATA.courses.map((course) => (
          <article className="home-static-card" key={course.title}>
            <img src={course.image} alt={course.title} loading="lazy" />
            <div className="home-static-card-content">
              <span className="home-static-tag">{course.name}</span>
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
        {HOME_MOCK_DATA.blogs.map((article) => (
          <article className="home-static-card home-static-article" key={article.title}>
            <img src={article.image} alt={article.title} loading="lazy" />
            <div className="home-static-card-content">
              <h3>{article.title}</h3>
              <p>{article.title}</p>
              <Link to="/blog">Đọc thêm <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default HomeStaticPreview;
