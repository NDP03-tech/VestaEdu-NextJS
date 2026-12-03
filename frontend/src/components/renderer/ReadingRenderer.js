import React, { useState, useEffect, useRef, useCallback } from "react";
import { Tooltip } from "antd";
import "./ReadingRenderer.css";

const ReadingRenderer = ({
  question,
  initialAnswer = {},
  onAnswerChange,
  frozenAnswers = {},
  answerStatus = {},
  correctAnswer = {},
  showCorrectAnswer = false,
  editable = true,
}) => {
  const [answers, setAnswers] = useState(initialAnswer || {});
  const [splitRatio, setSplitRatio] = useState(50);
  const [mobileTab, setMobileTab] = useState("passage");
  const [shuffledOptions, setShuffledOptions] = useState({});
  const [hlTool, setHlTool] = useState(null);
  const splitRef = useRef(null);
  const passagePaneRef = useRef(null);
  const passageRef = useRef(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (
      showCorrectAnswer &&
      frozenAnswers &&
      Object.keys(frozenAnswers).length > 0
    ) {
      console.log("📌 Review mode - using frozenAnswers:", frozenAnswers);
      console.log("📊 Answer status:", answerStatus);
      setAnswers(frozenAnswers);
    } else if (initialAnswer && typeof initialAnswer === "object") {
      console.log("✏️ Edit mode - using initialAnswer:", initialAnswer);
      setAnswers(initialAnswer);
    } else {
      setAnswers({});
    }
  }, [initialAnswer, frozenAnswers, showCorrectAnswer]);

  const handleChange = (index, value) => {
    const updated = { ...answers, [index]: value };
    setAnswers(updated);
    onAnswerChange?.(question.id, updated);
  };

  const getStyle = (index) => {
    if (!showCorrectAnswer) return {};
    if (answerStatus[index] === true) {
      return { backgroundColor: "var(--result-correct-bg)", borderColor: "var(--result-correct-text)" };
    } else if (answerStatus[index] === false) {
      return { backgroundColor: "var(--result-wrong-bg)", borderColor: "var(--result-wrong-text)" };
    }
    return {};
  };

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const parseQuestionText = () => {
    const container = document.createElement("div");
    container.innerHTML = question.question_text;
    let gapIndex = 0;
    let dropdownIndex = 0;
    let hintIndex = 0;

    const walkNodes = (node) => {
      const children = [];

      node.childNodes.forEach((child, i) => {
        if (child.nodeType === Node.TEXT_NODE && child.textContent.trim()) {
          children.push(child.textContent);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          const el = child;
          const tagName = el.tagName.toLowerCase();
          const isVoidTag = [
            "br",
            "img",
            "hr",
            "input",
            "meta",
            "link",
          ].includes(tagName);
          const style = Object.fromEntries(
            [...el.style].map((k) => [k, el.style[k]])
          );

          if (el.classList.contains("cloze")) {
            const isDropdown = el.classList.contains("dropdown");
            const isHint =
              el.closest(".hint-wrapper") ||
              el.classList.contains("hint") ||
              el.classList.contains("hint-word");

            let index;
            let correct = "";
            let hintData = null;

            if (isDropdown) {
              const dIdx = dropdownIndex++;
              index = `dropdown_${dIdx}`;
              correct =
                correctAnswer?.[index] ??
                question?.dropdowns?.[dIdx]?.correctAnswer ??
                question?.dropdowns?.[dIdx]?.correct_answer ??
                "";
            } else if (isHint) {
              const hIdx = hintIndex++;
              index = `hint_${hIdx}`;
              const hw = question?.hintWords?.[hIdx];
              correct = correctAnswer?.[index] ?? hw?.word ?? "";
              hintData = el.dataset?.hint || hw?.hint || null;
            } else {
              const gIdx = gapIndex++;
              index = `gap_${gIdx}`;
              const gapItem = question?.gaps?.[gIdx];
              correct =
                correctAnswer?.[index] ??
                gapItem?.correctAnswers?.[0] ??
                gapItem?.correct_answers?.[0] ??
                "";
            }

            let currentValue = "";
            if (showCorrectAnswer && frozenAnswers?.[index] !== undefined) {
              currentValue = frozenAnswers[index];
            } else {
              currentValue = answers?.[index] ?? "";
            }

            const isIncorrect =
              showCorrectAnswer && answerStatus[index] === false;
            const isCorrect = showCorrectAnswer && answerStatus[index] === true;

            if (isDropdown) {
              let options = [];
              try {
                options = JSON.parse(el.dataset.options || "[]");

                if (!shuffledOptions[index]) {
                  const shuffled = shuffleArray(options);
                  setShuffledOptions((prev) => ({
                    ...prev,
                    [index]: shuffled,
                  }));
                  options = shuffled;
                  console.log(`🔀 Shuffled ${index}:`, shuffled);
                } else {
                  options = shuffledOptions[index];
                }
              } catch (e) {
                console.error(
                  "Invalid dropdown options JSON:",
                  el.dataset.options
                );
              }

              children.push(
                <span
                  key={`dropdown-${index}`}
                  style={{ display: "inline-block", position: "relative" }}
                >
                  <select
                    className={`gap-dropdown ${
                      isCorrect ? "correct-answer" : ""
                    } ${isIncorrect ? "incorrect-answer" : ""}`}
                    style={{
                      margin: "0 4px",
                      padding: "6px 10px",
                      fontSize: "1em",
                      ...getStyle(index),
                    }}
                    disabled={!editable}
                    value={currentValue}
                    onChange={(e) => handleChange(index, e.target.value)}
                  >
                    <option value="" disabled hidden>
                      -- Select --
                    </option>
                    {options.map((opt, idx) => (
                      <option key={idx} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {isIncorrect && correct && (
                    <Tooltip title="Correct answer">
                      <span className="correct-answer-hint">✓ {correct}</span>
                    </Tooltip>
                  )}
                </span>
              );
            } else if (isHint) {
              children.push(
                <span
                  key={`hint-${index}`}
                  style={{ display: "inline-block", position: "relative" }}
                >
                  <Tooltip title={hintData ? `Gợi ý: ${hintData}` : undefined}>
                    <input
                      type="text"
                      className={`gap-input hint-input ${
                        isCorrect ? "correct-answer" : ""
                      } ${isIncorrect ? "incorrect-answer" : ""}`}
                      style={{
                        width: "auto",
                        minWidth: 60,
                        maxWidth: 160,
                        margin: "0 4px",
                        padding: "6px 10px",
                        fontSize: "1em",
                        borderColor: hintData ? "var(--result-unanswered-text)" : undefined,
                        ...getStyle(index),
                      }}
                      disabled={!editable}
                      value={currentValue}
                      onChange={(e) => handleChange(index, e.target.value)}
                      placeholder={hintData ? `💡 ${hintData}` : "..."}
                    />
                  </Tooltip>
                  {isIncorrect && correct && (
                    <Tooltip title="Correct answer">
                      <span className="correct-answer-hint">✓ {correct}</span>
                    </Tooltip>
                  )}
                </span>
              );
            } else {
              children.push(
                <span
                  key={`input-${index}`}
                  style={{ display: "inline-block", position: "relative" }}
                >
                  <input
                    type="text"
                    className={`gap-input ${
                      isCorrect ? "correct-answer" : ""
                    } ${isIncorrect ? "incorrect-answer" : ""}`}
                    style={{
                      width: "auto",
                      minWidth: 50,
                      maxWidth: 150,
                      margin: "0 4px",
                      padding: "6px 10px",
                      fontSize: "1em",
                      ...getStyle(index),
                    }}
                    disabled={!editable}
                    value={currentValue}
                    onChange={(e) => handleChange(index, e.target.value)}
                    placeholder="..."
                  />
                  {isIncorrect && correct && (
                    <Tooltip title="Correct answer">
                      <span className="correct-answer-hint">✓ {correct}</span>
                    </Tooltip>
                  )}
                </span>
              );
            }
          } else if (isVoidTag) {
            children.push(
              React.createElement(tagName, {
                key: `${tagName}-${i}-${gapIndex}`,
                style,
              })
            );
          } else {
            children.push(
              React.createElement(
                tagName,
                { key: `${tagName}-${i}-${gapIndex}`, style },
                walkNodes(el)
              )
            );
          }
        }
      });

      return children;
    };

    return walkNodes(container);
  };

  // ---------- Chia đôi màn hình: kéo thanh phân cách ----------
  const clampRatio = (value) => Math.min(75, Math.max(25, Math.round(value)));
  const onDividerPointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onDividerPointerMove = (e) => {
    if (!draggingRef.current || !splitRef.current) return;
    const rect = splitRef.current.getBoundingClientRect();
    setSplitRatio(clampRatio(((e.clientX - rect.left) / rect.width) * 100));
  };
  const onDividerPointerUp = () => {
    draggingRef.current = false;
  };
  const onDividerKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSplitRatio((r) => clampRatio(r - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSplitRatio((r) => clampRatio(r + 5));
    }
  };

  // ---------- Highlight văn bản trong bài đọc (như bản thi máy) ----------
  const toolPosition = (rect) => {
    const pane = passagePaneRef.current;
    const paneRect = pane.getBoundingClientRect();
    return {
      x: rect.left - paneRect.left + pane.scrollLeft + rect.width / 2,
      y: Math.max(4, rect.top - paneRect.top + pane.scrollTop - 46),
    };
  };

  const handlePassageMouseUp = (e) => {
    const root = passageRef.current;
    const selection = window.getSelection?.();
    if (!root || !selection || !passagePaneRef.current) return;

    if (
      !selection.isCollapsed &&
      selection.rangeCount > 0 &&
      root.contains(selection.anchorNode) &&
      root.contains(selection.focusNode)
    ) {
      const range = selection.getRangeAt(0).cloneRange();
      setHlTool({ mode: "add", range, ...toolPosition(range.getBoundingClientRect()) });
      return;
    }

    const mark = e.target?.closest?.(".ielts-hl");
    if (mark && root.contains(mark)) {
      setHlTool({ mode: "clear", el: mark, ...toolPosition(mark.getBoundingClientRect()) });
      return;
    }
    setHlTool(null);
  };

  const applyHighlight = () => {
    const root = passageRef.current;
    const range = hlTool?.range;
    if (!root || !range) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (range.intersectsNode(node) && !node.parentElement?.closest(".ielts-hl")) {
        nodes.push(node);
      }
    }

    nodes.forEach((node) => {
      let start = 0;
      let end = node.nodeValue.length;
      if (node === range.startContainer) start = range.startOffset;
      if (node === range.endContainer) end = range.endOffset;
      if (start >= end || !node.nodeValue.slice(start, end).trim()) return;

      const middle = start > 0 ? node.splitText(start) : node;
      if (end - start < middle.nodeValue.length) middle.splitText(end - start);

      const mark = document.createElement("mark");
      mark.className = "ielts-hl";
      mark.dataset.color = "yellow";
      middle.parentNode.insertBefore(mark, middle);
      mark.appendChild(middle);
    });

    window.getSelection()?.removeAllRanges();
    setHlTool(null);
  };

  const clearHighlight = () => {
    const mark = hlTool?.el;
    if (mark?.parentNode) {
      const parent = mark.parentNode;
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
      parent.removeChild(mark);
      parent.normalize();
    }
    setHlTool(null);
  };

  const closeToolOnEscape = useCallback((e) => {
    if (e.key === "Escape") setHlTool(null);
  }, []);
  useEffect(() => {
    document.addEventListener("keydown", closeToolOnEscape);
    return () => document.removeEventListener("keydown", closeToolOnEscape);
  }, [closeToolOnEscape]);

  return (
    <div className="ielts-cd-split-wrap">
      <div className="ielts-cd-tabs" role="tablist" aria-label="Chuyển giữa bài đọc và câu hỏi">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "passage"}
          onClick={() => setMobileTab("passage")}
        >
          Bài đọc
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "questions"}
          onClick={() => setMobileTab("questions")}
        >
          Câu hỏi
        </button>
      </div>

      <div
        ref={splitRef}
        className="ielts-split-layout ielts-cd-split"
        style={{ "--cd-cols": `${splitRatio}fr 10px ${100 - splitRatio}fr` }}
      >
        <div
          ref={passagePaneRef}
          className="ielts-pane ielts-pane--passage"
          data-mobile-hidden={mobileTab !== "passage" ? "true" : undefined}
          style={{ position: "relative" }}
          onScroll={() => setHlTool(null)}
        >
          <div
            ref={passageRef}
            className="ielts-passage-body"
            onMouseUp={handlePassageMouseUp}
            dangerouslySetInnerHTML={{ __html: question.readingContent }}
          />
          {hlTool && (
            <div
              className="ielts-hl-toolbar"
              style={{ left: hlTool.x, top: hlTool.y, transform: "translateX(-50%)" }}
              onMouseDown={(e) => e.preventDefault()}
            >
              {hlTool.mode === "add" ? (
                <button type="button" className="ielts-btn" onClick={applyHighlight}>
                  Highlight
                </button>
              ) : (
                <button type="button" className="ielts-btn" onClick={clearHighlight}>
                  Bỏ highlight
                </button>
              )}
            </div>
          )}
        </div>

        <div
          className="ielts-divider-handle"
          role="separator"
          aria-orientation="vertical"
          aria-label="Kéo để đổi độ rộng bài đọc và câu hỏi"
          aria-valuemin={25}
          aria-valuemax={75}
          aria-valuenow={splitRatio}
          tabIndex={0}
          onPointerDown={onDividerPointerDown}
          onPointerMove={onDividerPointerMove}
          onPointerUp={onDividerPointerUp}
          onPointerCancel={onDividerPointerUp}
          onKeyDown={onDividerKeyDown}
        />

        <div
          className="ielts-pane ielts-pane--question"
          data-mobile-hidden={mobileTab !== "questions" ? "true" : undefined}
        >
          <div className="ielts-qpane-body rendered-question">{parseQuestionText()}</div>
        </div>
      </div>
    </div>
  );
};

export const evaluateAnswers = (answers = {}, correctAnswers = {}) => {
  const result = {};
  for (const index in correctAnswers) {
    result[index] =
      (answers[index]?.trim?.() || "") ===
      (correctAnswers[index]?.trim?.() || "");
  }
  return result;
};

export default ReadingRenderer;
