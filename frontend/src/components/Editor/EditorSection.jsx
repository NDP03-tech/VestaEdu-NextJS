import React from "react";

// Khung có nhãn dùng chung cho các editor (Question text, Explanation, Bài đọc...)
const EditorSection = ({ label, children }) => (
  <section className="overflow-hidden rounded-lg border border-[color:var(--va-border)] bg-[var(--va-bg-surface)]">
    <div className="border-b border-[color:var(--va-border)] bg-[var(--va-bg-app)] px-4 py-2.5 text-sm font-semibold text-[color:var(--va-text-muted)]">
      {label}
    </div>
    {children}
  </section>
);

export default EditorSection;
