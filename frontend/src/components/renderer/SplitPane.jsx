import React, { useEffect, useRef, useState } from "react";

const clampRatio = (value) => Math.min(75, Math.max(25, Math.round(value)));
const STACK_QUERY = "(max-width: 699px)";

const useStacked = () => {
  const get = () =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(STACK_QUERY).matches
      : false;
  const [stacked, setStacked] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(STACK_QUERY);
    const onChange = () => setStacked(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return stacked;
};

/**
 * Chia đôi màn hình kiểu IELTS thi máy: trái = đề/bài đọc, phải = câu hỏi/bài viết.
 * Luôn hiển thị CẢ HAI khung cùng lúc (không dùng tab):
 *  - từ 700px trở lên: hai cột cạnh nhau, thanh kéo dọc;
 *  - điện thoại dọc (<700px): xếp trên–dưới, thanh kéo ngang.
 * Kéo bằng chuột/cảm ứng hoặc phím mũi tên.
 */
const SplitPane = ({ left, right, leftPaneRef, onLeftScroll }) => {
  const [ratio, setRatio] = useState(50);
  const stacked = useStacked();
  const splitRef = useRef(null);
  const draggingRef = useRef(false);

  const onPointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!draggingRef.current || !splitRef.current) return;
    const rect = splitRef.current.getBoundingClientRect();
    const pct = stacked
      ? ((e.clientY - rect.top) / rect.height) * 100
      : ((e.clientX - rect.left) / rect.width) * 100;
    setRatio(clampRatio(pct));
  };
  const onPointerUp = () => {
    draggingRef.current = false;
  };
  const onKeyDown = (e) => {
    const dec = stacked ? "ArrowUp" : "ArrowLeft";
    const inc = stacked ? "ArrowDown" : "ArrowRight";
    if (e.key === dec) {
      e.preventDefault();
      setRatio((r) => clampRatio(r - 5));
    } else if (e.key === inc) {
      e.preventDefault();
      setRatio((r) => clampRatio(r + 5));
    }
  };

  const template = `${ratio}fr 10px ${100 - ratio}fr`;

  return (
    <div className="ielts-cd-split-wrap">
      <div
        ref={splitRef}
        className="ielts-split-layout ielts-cd-split"
        data-stacked={stacked ? "true" : undefined}
        style={
          stacked
            ? { gridTemplateColumns: "minmax(0, 1fr)", gridTemplateRows: template }
            : { gridTemplateColumns: template }
        }
      >
        <div
          ref={leftPaneRef}
          className="ielts-pane ielts-pane--passage"
          style={{ position: "relative" }}
          onScroll={onLeftScroll}
        >
          {left}
        </div>

        <div
          className="ielts-divider-handle"
          role="separator"
          aria-orientation={stacked ? "horizontal" : "vertical"}
          aria-label="Kéo để đổi kích thước hai khung"
          aria-valuemin={25}
          aria-valuemax={75}
          aria-valuenow={ratio}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        />

        <div className="ielts-pane ielts-pane--question">{right}</div>
      </div>
    </div>
  );
};

export default SplitPane;
