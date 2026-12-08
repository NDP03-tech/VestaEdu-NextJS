import React from "react";

export const QUESTION_TYPES = [
  { value: "multiple-choice", label: "Trắc nghiệm (1 đáp án đúng)", short: "Trắc nghiệm", desc: "Chọn một đáp án đúng" },
  { value: "checkboxes", label: "Nhiều đáp án đúng", short: "Nhiều đáp án", desc: "Chọn nhiều đáp án đúng" },
  { value: "blank-boxes", label: "Điền từ vào chỗ trống (ô nhập / dropdown)", short: "Điền từ", desc: "Ô trống, dropdown trong đoạn văn" },
  { value: "generated-dropdowns", label: "Dropdown tự tạo", short: "Dropdown", desc: "Chọn từ danh sách thả xuống" },
  { value: "drag-drop-matching", label: "Kéo thả / Nối cặp", short: "Kéo thả", desc: "Matching headings, nối thông tin" },
  { value: "find-highlight", label: "Tìm và tô sáng từ", short: "Tô sáng", desc: "Học viên tô từ trong đoạn văn" },
  { value: "reading", label: "Bài đọc (Reading Task)", short: "Bài đọc", desc: "Đoạn văn kèm câu hỏi bên cạnh" },
  { value: "essay", label: "Tự luận (Writing)", short: "Tự luận", desc: "Học viên viết câu trả lời dài" },
  { value: "speaking", label: "Nói (ghi âm)", short: "Speaking", desc: "Học viên ghi âm câu trả lời" },
  { value: "description", label: "Mô tả / Hướng dẫn (không chấm điểm)", short: "Mô tả", desc: "Đoạn văn bản hướng dẫn" },
];

export const questionTypeLabel = (value) =>
  QUESTION_TYPES.find((t) => t.value === value)?.short || value || "Chưa chọn loại";

const QuestionType = ({ questionType, setQuestionType }) => {
  const handleChange = (event) => {
    setQuestionType(event.target.value); // Cập nhật loại câu hỏi
  };

  return (
    <div>
      <select
        id="questionType"
        value={questionType}
        onChange={handleChange}
        className="w-full cursor-pointer rounded-md border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-3 py-2 text-sm text-[color:var(--va-text)] focus:border-[color:var(--va-brand)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)]"
      >
        <option value="">-- Chọn loại câu hỏi --</option>
        {QUESTION_TYPES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default QuestionType;
