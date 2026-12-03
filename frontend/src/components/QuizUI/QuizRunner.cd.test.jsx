import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import QuizRunner from "./QuizRunner";

jest.mock("../QuestionRenderer", () => ({
  __esModule: true,
  default: ({ question }) =>
    require("react").createElement(
      "div",
      { "data-testid": "rendered-question" },
      String(question.id),
    ),
}));

const reading = (id) => ({
  id,
  question_type: "reading",
  readingContent: "<p>Passage</p>",
});
const mcq = (id) => ({ id, question_type: "multiple-choice" });

const renderRunner = (questions, props = {}) =>
  render(
    <QuizRunner
      questions={questions}
      resultId="attempt-cd"
      onAnswerChange={() => {}}
      onSubmit={() => {}}
      {...props}
    />,
  );

describe("QuizRunner IELTS computer-delivered layout", () => {
  it("groups questions into Parts and collapses the inactive ones", () => {
    renderRunner([mcq(1), mcq(2), reading(3), mcq(4)]);

    const nav = screen.getByRole("navigation", { name: "Danh sách câu hỏi" });
    // Part 1 (câu 1-2) đang mở: hiện đủ số câu
    expect(within(nav).getByText("Part 1")).toBeInTheDocument();
    expect(within(nav).getByRole("button", { name: /^Câu 2/ })).toBeInTheDocument();
    // Part 2 và 3 thu gọn, chỉ hiện "đã làm / tổng"
    expect(
      within(nav).getByRole("button", { name: "Part 2, đã làm 0 trên 1 câu" }),
    ).toBeInTheDocument();
    expect(within(nav).queryByRole("button", { name: /^Câu 3/ })).toBeNull();

    fireEvent.click(
      within(nav).getByRole("button", { name: "Part 2, đã làm 0 trên 1 câu" }),
    );
    expect(screen.getByText("Đọc đoạn văn và trả lời câu hỏi 3.")).toBeInTheDocument();
  });

  it("renders a Reading question full-width without the question card", () => {
    const { container } = renderRunner([reading(7)]);

    expect(container.querySelector('[data-layout="split"]')).not.toBeNull();
    expect(container.querySelector(".ielts-qcard")).toBeNull();
    expect(screen.getByTestId("rendered-question")).toHaveTextContent("7");
    // Nút đánh dấu xem lại chuyển lên thanh phụ
    expect(
      screen.getByRole("button", { name: "Mark question for review" }),
    ).toBeInTheDocument();
  });

  it("keeps the normal question card for non-reading quizzes", () => {
    const { container } = renderRunner([mcq(1), mcq(2)]);

    expect(container.querySelector('[data-layout="split"]')).toBeNull();
    expect(container.querySelectorAll(".ielts-qcard")).toHaveLength(2);
    expect(screen.getByText("Trả lời câu hỏi 1–2.")).toBeInTheDocument();
  });

  it("shows an exit button only when onExit is provided", () => {
    const onExit = jest.fn();
    const { rerender } = renderRunner([mcq(1)]);
    expect(screen.queryByRole("button", { name: "Thoát" })).toBeNull();

    rerender(
      <QuizRunner
        questions={[mcq(1)]}
        resultId="attempt-cd"
        onAnswerChange={() => {}}
        onSubmit={() => {}}
        onExit={onExit}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Thoát" }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
