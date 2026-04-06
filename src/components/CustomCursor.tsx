import { useEffect, useRef, useCallback } from "react";

const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [role="button"], label[for], [data-clickable]';

const CustomCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const isHovering = useRef(false);
  const isClicking = useRef(false);
  const rafId = useRef<number>(0);

  const animate = useCallback(() => {
    const easing = 0.22;

    ringPos.current.x += (mouse.current.x - ringPos.current.x) * easing;
    ringPos.current.y += (mouse.current.y - ringPos.current.y) * easing;

    if (dotRef.current) {
      dotRef.current.style.transform = `translate3d(${mouse.current.x}px, ${mouse.current.y}px, 0)`;
    }
    if (ringRef.current) {
      ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) scale(${isHovering.current ? 1.5 : isClicking.current ? 0.8 : 1})`;
    }

    rafId.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const mql = window.matchMedia("(pointer: fine)");
    if (!mql.matches) return;

    document.body.classList.add("cursor-none-global");

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };

    const onDown = () => {
      isClicking.current = true;
      ringRef.current?.classList.add("cursor-ripple-active");
    };

    const onUp = () => {
      isClicking.current = false;
      ringRef.current?.classList.remove("cursor-ripple-active");
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(INTERACTIVE_SELECTOR)) {
        isHovering.current = true;
        dotRef.current?.classList.add("cursor-hover");
        ringRef.current?.classList.add("cursor-hover");
      }
    };

    const onOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(INTERACTIVE_SELECTOR)) {
        isHovering.current = false;
        dotRef.current?.classList.remove("cursor-hover");
        ringRef.current?.classList.remove("cursor-hover");
      }
    };

    const onLeave = () => {
      mouse.current = { x: -100, y: -100 };
      ringPos.current = { x: -100, y: -100 };
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseout", onOut, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    rafId.current = requestAnimationFrame(animate);

    return () => {
      document.body.classList.remove("cursor-none-global");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(rafId.current);
    };
  }, [animate]);

  if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) {
    return null;
  }

  return (
    <>
      {/* Main dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full"
        style={{
          width: "8px",
          height: "8px",
          marginLeft: "-4px",
          marginTop: "-4px",
          backgroundColor: "hsl(68 90% 61%)",
          willChange: "transform",
          boxShadow: "0 0 6px hsl(68 90% 61% / 0.6)",
        }}
      />
      {/* Outer ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none z-[9998] rounded-full"
        style={{
          width: "36px",
          height: "36px",
          marginLeft: "-18px",
          marginTop: "-18px",
          border: "1.5px solid hsl(68 90% 61% / 0.5)",
          boxShadow: "0 0 12px hsl(68 90% 61% / 0.15)",
          willChange: "transform",
          transition: "transform 0.15s ease-out",
        }}
      />
    </>
  );
};

export default CustomCursor;
