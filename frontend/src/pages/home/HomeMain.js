import React, { useEffect } from "react";
import Blog from "./BlogSection";
import HomeStaticShowcase from "./HomeStaticShowcase";
import About from "./AboutSection";
import Service from "./ServiceSection";
import HomeSlider from "./SliderSection";
import Course from "./CourseSection";
import Event from "./EventSection";
import Counter from "./CounterSection";
import ScrollToTop from "../../components/ScrollTop";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import Footer from "../../components/Footer";
import HomeStaticPreview from "./HomeStaticPreview";
import useSmoothScroll from "./useSmoothScroll";
import "./HomeMain.css";

const useScrollReveal = () => {
  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
};

const Reveal = ({ children }) => (
  <div data-reveal className="reveal-block">
    {children}
  </div>
);

const HomeMain = () => {
  useSmoothScroll();
  useScrollReveal();

  return (
    <>
      <div className="react-wrapper">
        <div className="react-wrapper-inner">
          <Header />
          <HomeSlider />
          <Reveal><About /></Reveal>
          <Reveal><Course /></Reveal>
          <Reveal><HomeStaticPreview /></Reveal>
          <Reveal><Service /></Reveal>
          <Reveal><Counter /></Reveal>
          <Reveal><Event /></Reveal>
          <Reveal><Blog /></Reveal>
          <HomeStaticShowcase />
          <ScrollToTop scrollClassName="home react__up___scroll" />
        </div>
      </div>
      <Footer />
    </>
  );
};

export default HomeMain;
