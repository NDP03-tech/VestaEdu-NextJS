import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import emailjs from "emailjs-com";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import Breadcrumb from "../../components/Breadcrumb";
import ScrollToTop from "../../components/ScrollTop";
import UserForm from "../../components/Baitest/UserTestForm";
import TestSection from ".";

import Logo from "../../assets/images/logos/logo2.png";

const STEPS = [
  { id: "info", label: "Thông tin" },
  { id: "test", label: "Làm bài" },
  { id: "done", label: "Hoàn tất" },
];

const Stepper = ({ current }) => {
  const currentIndex = STEPS.findIndex((step) => step.id === current);

  return (
    <ol
      aria-label="Các bước làm bài test"
      className="m-0 mb-8 flex list-none items-center justify-center gap-2 p-0 sm:gap-4"
    >
      {STEPS.map((step, index) => {
        const isDone = index < currentIndex || current === "done";
        const isActive = index === currentIndex && current !== "done";

        return (
          <li
            key={step.id}
            aria-current={isActive ? "step" : undefined}
            className="flex items-center gap-2 sm:gap-4"
          >
            <span className="flex items-center gap-2">
              <span
                className={
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold " +
                  (isDone
                    ? "bg-emerald-500 text-white"
                    : isActive
                    ? "bg-blue-600 text-white ring-4 ring-blue-100"
                    : "bg-slate-200 text-slate-500")
                }
              >
                {isDone ? "✓" : index + 1}
              </span>
              <span
                className={
                  "text-sm " +
                  (isActive
                    ? "font-semibold text-slate-900"
                    : "font-medium text-slate-500")
                }
              >
                {step.label}
              </span>
            </span>
            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={
                  "h-0.5 w-6 rounded sm:w-12 " +
                  (index < currentIndex ? "bg-emerald-400" : "bg-slate-200")
                }
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};

const IntroNotice = () => (
  <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
    <h2 className="m-0 mb-2 text-base font-semibold text-slate-900">
      Trước khi bắt đầu
    </h2>
    <p className="m-0 text-sm leading-relaxed text-slate-700">
      Bài test gồm 4 phần: Listening, Reading, Writing và Speaking. Bạn chỉ được
      làm bài một lần, nên hãy chuẩn bị tai nghe và một chỗ ngồi yên tĩnh. Điền
      thông tin bên dưới để Vesta Edu liên hệ với bạn sau khi chấm bài.
    </p>
  </div>
);

const SuccessCard = ({ name }) => (
  <div
    role="status"
    className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm"
  >
    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
      ✓
    </div>
    <h2 className="m-0 mb-2 text-xl font-semibold text-slate-900">
      Đã nộp bài thành công
    </h2>
    <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-slate-600">
      Cảm ơn {name ? `${name}, ` : ""}Vesta Edu đã nhận được bài làm của bạn và
      sẽ liên hệ qua email hoặc số điện thoại bạn đã cung cấp.
    </p>
    <Link
      to="/"
      className="inline-block rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      Về trang chủ
    </Link>
  </div>
);

const UserTestComponent = () => {
  const [stage, setStage] = useState("info"); // info | test | done
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Cảnh báo khi thí sinh lỡ đóng tab hoặc tải lại trang giữa lúc đang làm bài
  useEffect(() => {
    if (stage !== "test") return undefined;

    const warnBeforeLeave = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeave);
    return () => window.removeEventListener("beforeunload", warnBeforeLeave);
  }, [stage]);

  const handleFormComplete = (data) => {
    setUserInfo(data);
    setError("");
    setStage("test");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (info, score) => {
    setLoading(true);
    setError("");

    const templateParams = {
      name: info.name,
      email: info.email,
      phone: info.phone,
      course: info.course,
      score,
    };

    try {
      await emailjs.send(
        "service_addy4sj",
        "template_ff0z4pb",
        templateParams,
        "gY_asaAKpxmYdIg29"
      );
      setStage("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("FAILED...", err);
      // Giữ nguyên trang làm bài để thí sinh bấm nộp lại mà không mất bài đã làm
      setError("Chưa gửi được bài làm. Bài của bạn vẫn còn đây, hãy bấm nộp lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header
        parentMenu="test"
        menuCategoryEnable="enable"
        headerNormalLogo={Logo}
        headerStickyLogo={Logo}
      />

      <div className="react-wrapper">
        <div className="react-wrapper-inner">
          <Breadcrumb pageTitle="Bài test đầu vào" />

          <main className="bg-slate-50 py-10 sm:py-14">
            <div className="container">
              <div className="mx-auto max-w-3xl">
                <Stepper current={stage} />

                {stage === "info" && (
                  <>
                    <IntroNotice />
                    <UserForm onFormComplete={handleFormComplete} />
                  </>
                )}

                {stage === "test" && (
                  <TestSection
                    userInfo={userInfo}
                    handleSubmit={handleSubmit}
                    loading={loading}
                    error={error}
                  />
                )}

                {stage === "done" && <SuccessCard name={userInfo?.name} />}
              </div>
            </div>
          </main>

          <ScrollToTop />
        </div>
      </div>

      <Footer />
    </>
  );
};

export default UserTestComponent;
