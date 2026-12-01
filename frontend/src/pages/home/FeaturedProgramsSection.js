import React from "react";
import { Link } from "react-router-dom";
import SectionTitle from "../../components/SectionTitle";
import { HOME_MOCK_DATA } from "./homeMockData";
import "./FeaturedProgramsSection.css";

const FeaturedProgramsSection = () => (
  <section className="vesta-programs-section">
    <div className="container">
      <SectionTitle Title="Chương trình học nổi bật" />
      <p className="vesta-programs-intro">Lộ trình được thiết kế theo mục tiêu và trình độ, giúp bạn học đúng trọng tâm và tiến bộ rõ ràng.</p>
      <div className="vesta-programs-grid">
        {HOME_MOCK_DATA.featuredPrograms.map((program) => (
          <article className="vesta-program-card" key={program.id}>
            <div className="vesta-program-image"><img src={program.image} alt={program.title} loading="lazy" /><span>{program.level}</span></div>
            <div className="vesta-program-content">
              <p className="vesta-program-eyebrow">{program.audience}</p>
              <h3>{program.title}</h3>
              <p>{program.description}</p>
              <div className="vesta-program-meta"><span>{program.duration}</span><span>{program.format}</span></div>
              <Link to="/course">Khám phá chương trình <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturedProgramsSection;
