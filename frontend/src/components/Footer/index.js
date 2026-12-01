import React from "react";
import { Link } from "react-router-dom";
import { HOME_MOCK_DATA } from "../../pages/home/homeMockData";
import "./VestaFooter.css";

const Footer = ({ footerLogo, footerClass }) => {
  const data = HOME_MOCK_DATA.footer;
  const phoneHref = data.phone.replace(/[^+0-9]/g, "");
  return (
    <footer id="react-footer" className={"vesta-footer " + (footerClass || "")}>
      <div className="vesta-footer-inner">
        <section className="vesta-footer-cta">
          <div><p className="vesta-footer-kicker">{data.ctaEyebrow}</p><h2>{data.ctaTitle}</h2></div>
          <Link to="/course">{data.ctaButton}<span aria-hidden="true"> ↗</span></Link>
        </section>
        <div className="vesta-footer-grid">
          <div className="vesta-footer-brand">
            <Link to="/" aria-label="Vesta Academy homepage"><img src={footerLogo || HOME_MOCK_DATA.about.badge} alt="Vesta Academy" /></Link>
            <p>{data.tagline}</p>
            <div className="vesta-footer-contact">
              <a href={"tel:" + phoneHref}><span>☎</span>{data.phone}</a>
              <a href={"mailto:" + data.email}><span>✉</span>{data.email}</a>
              <a href="#react-footer"><span>⌖</span>{data.address}</a>
            </div>
          </div>
          <div><h3 className="vesta-footer-title">Khám phá</h3><ul className="vesta-footer-links">
            <li><Link to="/about">Về Vesta</Link></li><li><Link to="/course">Các khóa học</Link></li><li><Link to="/event">Sự kiện</Link></li><li><Link to="/instructor">Giảng viên</Link></li>
          </ul></div>
          <div><h3 className="vesta-footer-title">Hỗ trợ</h3><ul className="vesta-footer-links">
            <li><Link to="/blog">Tin tức & Blog</Link></li><li><Link to="/contact">Liên hệ</Link></li><li><Link to="/contact">Câu hỏi thường gặp</Link></li><li><Link to="/contact">Tư vấn lộ trình</Link></li>
          </ul></div>
          <div className="vesta-footer-newsletter"><h3 className="vesta-footer-title">{data.followLabel}</h3>
            <p>Theo dõi Vesta để cập nhật khóa học, hoạt động và kiến thức tiếng Anh mới nhất.</p>
            <div className="vesta-footer-socials"><a href={data.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">f</a><a href={data.youtube} target="_blank" rel="noreferrer" aria-label="YouTube">▶</a></div>
          </div>
        </div>
        <div className="vesta-footer-bottom"><div className="vesta-footer-bottom-inner">
          <p>© {data.year} <Link to="/">{data.copyright}</Link>. All rights reserved.</p><p>Designed with care for your learning journey.</p>
        </div></div>
      </div>
    </footer>
  );
};

export default Footer;
