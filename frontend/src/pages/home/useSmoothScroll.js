import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Cuộn mượt có quán tính cho trang chủ (con lăn chuột và touchpad).
 * - Chỉ bật khi đang ở trang chủ, rời trang thì tự tắt.
 * - Tôn trọng cài đặt "giảm chuyển động" của hệ điều hành.
 * - Điện thoại/máy tính bảng giữ cuộn cảm ứng gốc của trình duyệt.
 * - Vùng tự có thanh cuộn riêng (popup, menu) thêm thuộc tính data-lenis-prevent
 *   để không bị cuộn mượt can thiệp.
 */
const useSmoothScroll = () => {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.2,
      // easeOutExpo: lướt nhanh lúc đầu, giảm tốc êm ở cuối
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: true,
    });

    // Cho phép nút "lên đầu trang" cuộn bằng cùng một hiệu ứng
    window.lenis = lenis;

    return () => {
      lenis.destroy();
      if (window.lenis === lenis) delete window.lenis;
    };
  }, []);
};

export default useSmoothScroll;
