import React from "react";

export const OptionItem = ({
  selected = false,
  isCorrect = false,
  isWrong = false,
  disabled = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  type = "radio",
  name,
  label,
  indexBadge,
  children,
  className = "",
}) => {
  const state = isCorrect ? "correct" : isWrong ? "wrong" : selected ? "selected" : undefined;

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-pressed={selected}
      data-state={state}
      onClick={!disabled ? onClick : undefined}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick?.(e);
        }
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`ielts-option ${className}`}
      style={disabled ? { cursor: "default" } : undefined}
    >
      <input
        type={type}
        name={name}
        checked={selected}
        disabled={disabled}
        tabIndex={-1}
        onChange={() => {}} // điều khiển bởi click của wrapper
        style={{ width: 18, height: 18, accentColor: "var(--brand-primary)", flex: "none" }}
      />
      {indexBadge && <span className="ielts-option__badge">{indexBadge}</span>}
      <div style={{ flex: 1 }}>{label || children}</div>
      {isCorrect && <span aria-label="Đúng" style={{ color: "var(--result-correct-text)", fontWeight: 700 }}>✓</span>}
      {isWrong && <span aria-label="Sai" style={{ color: "var(--result-wrong-text)", fontWeight: 700 }}>✕</span>}
    </div>
  );
};
