import React, { useState } from "react";
import { Editor } from "@tinymce/tinymce-react";

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const EDITOR_INIT = {
  height: 200,
  menubar: false,
  plugins: "link image code lists",
  toolbar:
    "undo redo | bold italic underline | bullist numlist | link image | code",
  content_style: `
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 15px;
      line-height: 1.6;
      padding: 10px;
    }
  `,
};

// "single": chỉ 1 đáp án đúng (radio) | "multiple": nhiều đáp án đúng (checkbox)
const VARIANTS = {
  single: {
    inputType: "radio",
    title: "Đáp án trắc nghiệm",
    description: "Chọn một đáp án đúng.",
    badge: "Đáp án đúng",
    tip: "Bấm vào nút tròn để chọn đáp án đúng. Bấm Sửa nếu cần định dạng văn bản.",
    showCorrectCount: false,
    select: (options, index) =>
      options.map((option, i) => ({ ...option, isCorrect: i === index })),
  },
  multiple: {
    inputType: "checkbox",
    title: "Nhiều đáp án đúng",
    description: "Chọn các đáp án đúng.",
    badge: "Đúng",
    tip: "Tích vào ô vuông để chọn các đáp án đúng; có thể chọn nhiều đáp án.",
    showCorrectCount: true,
    select: (options, index) =>
      options.map((option, i) =>
        i === index ? { ...option, isCorrect: !option.isCorrect } : option,
      ),
  },
};

const inputClass =
  "w-full rounded-md border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-3 py-2.5 text-sm text-[color:var(--va-text)] " +
  "placeholder:text-[color:var(--va-text-subtle)] focus:border-[color:var(--va-brand)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)]";

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const OptionsEditor = ({ variant = "single", options = [], setOptions }) => {
  const v = VARIANTS[variant];
  const [editingIndex, setEditingIndex] = useState(null);

  const list = Array.isArray(options) ? options : [];
  const canRemove = list.length > 2;
  const correctCount = list.filter((option) => option.isCorrect).length;

  const updateText = (index, text) =>
    setOptions(
      list.map((option, i) => (i === index ? { ...option, text } : option)),
    );

  const handleRemoveOption = (index) => {
    setOptions(list.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  const handleAddOption = () => {
    setOptions([...list, { text: "", isCorrect: false }]);
  };

  return (
    <div className="space-y-3 p-4">
      {/* Header */}
      <div className="rounded-lg border border-[color:var(--va-border)] bg-[var(--va-bg-app)] px-4 py-3">
        <div className="text-sm font-semibold text-[color:var(--va-text)]">{v.title}</div>
        <div className="mt-0.5 text-xs text-[color:var(--va-text-subtle)]">
          {v.description} {list.length} đáp án
          {v.showCorrectCount && `, ${correctCount} đáp án đúng`}
        </div>
      </div>

      {/* Options */}
      {list.map((option, index) => {
        const isEditing = editingIndex === index;
        const isCorrect = !!option.isCorrect;

        return (
          <div
            key={option._id || index}
            className={`rounded-xl border bg-[var(--va-bg-surface)] p-4 shadow-sm transition-colors ${
              isCorrect
                ? "border-[color:var(--va-success)]"
                : "border-[color:var(--va-border)] hover:border-[color:var(--va-border-strong)]"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type={v.inputType}
                name={v.inputType === "radio" ? "multiple-choice" : undefined}
                checked={isCorrect}
                onChange={() => setOptions(v.select(list, index))}
                aria-label={`Mark option ${String.fromCharCode(65 + index)} as correct`}
                className="h-5 w-5 shrink-0 cursor-pointer accent-emerald-600"
              />

              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  isCorrect
                    ? "bg-[var(--va-success)] text-[color:var(--va-text-on-brand)]"
                    : "bg-[var(--va-bg-surface-2)] text-[color:var(--va-text-muted)]"
                }`}
              >
                {String.fromCharCode(65 + index)}
              </span>

              {isCorrect && (
                <span className="rounded-full bg-[var(--va-success-soft)] px-2.5 py-0.5 text-xs font-medium text-[color:var(--va-success-text)]">
                  {v.badge}
                </span>
              )}

              <div className="flex-1" />

              <button
                type="button"
                onClick={() => setEditingIndex(isEditing ? null : index)}
                title={isEditing ? "Đóng trình soạn thảo" : "Mở trình soạn thảo"}
                className="cursor-pointer rounded-md border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-3 py-1.5 text-sm font-medium text-[color:var(--va-text-muted)] transition-colors hover:bg-[var(--va-bg-surface-2)]"
              >
                {isEditing ? "Đóng" : "Sửa"}
              </button>

              <button
                type="button"
                onClick={() => handleRemoveOption(index)}
                disabled={!canRemove}
                title="Xoá đáp án"
                className="cursor-pointer rounded-md border border-[color:var(--va-danger)] bg-[var(--va-bg-surface)] px-3 py-1.5 text-sm font-medium text-[color:var(--va-danger)] transition-colors hover:bg-[var(--va-danger-soft)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[var(--va-bg-surface)]"
              >
                Xoá
              </button>
            </div>

            <div className="mt-3">
              {isEditing ? (
                <div className="overflow-hidden rounded-md border border-[color:var(--va-border-strong)]">
                  <Editor
                    apiKey="no-api-key"
                    value={option.text}
                    init={EDITOR_INIT}
                    onEditorChange={(content) => updateText(index, content)}
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={option.text}
                  onChange={(e) => updateText(index, e.target.value)}
                  className={inputClass}
                  placeholder={`Nhập nội dung đáp án ${index + 1}...`}
                />
              )}
            </div>

            {!option.text && !isEditing && (
              <p className="mb-0 mt-2 text-xs text-[color:var(--va-danger)]">
                Đáp án này đang trống
              </p>
            )}
          </div>
        );
      })}

      {/* Add option */}
      <button
        type="button"
        onClick={handleAddOption}
        className="w-full cursor-pointer rounded-lg border border-dashed border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] py-2.5 text-sm font-medium text-[color:var(--va-text-muted)] transition-colors hover:border-[color:var(--va-brand)] hover:text-[color:var(--va-brand-text)]"
      >
        + Thêm đáp án
      </button>

      {/* Tip */}
      <p className="m-0 rounded-lg border border-[color:var(--va-border)] bg-[var(--va-bg-app)] px-4 py-3 text-xs text-[color:var(--va-text-subtle)]">
        {v.tip}
      </p>
    </div>
  );
};

export default OptionsEditor;
