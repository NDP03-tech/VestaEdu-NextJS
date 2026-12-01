import React, { useState } from "react";
import Listening from "../../components/Baitest/Listening/index";
import ReadingSection from "../../components/Baitest/ReadingSection/index";
import WritingTask from "../../components/Baitest/Writing/index";
import SpeakingComponent from "../../components/Baitest/Speaking/index";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

const TestSection = ({ userInfo, handleSubmit, loading = false, error = "" }) => {
  const [listeningScore, setListeningScore] = useState(0);
  const [readingScore, setReadingScore] = useState(0);
  const [, setWritingEssay] = useState("");
  const [, setSpeakingVideoUrl] = useState("");
  const [confirming, setConfirming] = useState(false);

  const totalScore = listeningScore + readingScore; // Tính tổng điểm

  const submit = () => handleSubmit(userInfo, totalScore);

  return (
    <div>
      <div
        role="note"
        className="mb-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          ⚠
        </span>
        <p className="m-0">
          {userInfo?.name ? `${userInfo.name}, ` : ""}bạn chỉ được làm bài một
          lần. Hãy hoàn thành cả 4 phần rồi nộp bài ở cuối trang. Đừng đóng tab
          hoặc tải lại trang khi đang làm.
        </p>
      </div>

      {/* Các phần thi */}
      <div className="space-y-8">
        <Listening setBandScore={setListeningScore} />
        <ReadingSection setBandScore={setReadingScore} />
        <WritingTask setEssayState={setWritingEssay} />
        <SpeakingComponent setVideoUrl={setSpeakingVideoUrl} />
      </div>

      {/* Nộp bài */}
      <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {!confirming ? (
          <>
            <p className="m-0 mb-4 text-sm text-slate-600">
              Đã làm xong cả 4 phần? Kiểm tra lại một lượt rồi nộp bài.
            </p>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={loading}
              className={`w-full cursor-pointer rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
            >
              Nộp bài
            </button>
          </>
        ) : (
          <>
            <p className="m-0 mb-4 text-sm font-medium text-slate-900">
              Sau khi nộp, bạn không thể làm lại. Bạn chắc chắn muốn nộp bài?
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={loading}
                className={`flex-1 cursor-pointer rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
              >
                Quay lại làm bài
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={loading}
                className={`flex-1 cursor-pointer rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
              >
                {loading ? "Đang gửi bài…" : "Nộp bài ngay"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TestSection;
