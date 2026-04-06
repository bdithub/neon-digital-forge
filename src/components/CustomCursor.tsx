import { useEffect, useRef, useCallback } from "react";

const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [role="button"], label[for], [data-clickable]';

const CustomCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<HTMLDivElement[]>([]);
  const mouse = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const trailPositions = useRef([
    { x: -100, y: -100 },
    { x: -100, y: -100 },
    { x: -100, y: -100 },
  ]);
  const isHovering = useRef(false);
  const isClicking = useRef(false);
  const rafId = useRef<number>(0);
  const isPointerFine = useRef(false);

  const animate = useCallback(() => {
    const easing = 0.15;
    const trailEasings = [0.1, 0.07, 0.04];

    ringPos.current.x += (mouse.current.x - ringPos.current.x) * easing;
    ringPos.current.y += (mouse.current.y - ringPos.current.y) * easing;

    if (dotRef.current) {
      dotRef.current.style.transform = `translate3d(${mouse.current.x}px, ${mouse.current.y}px, 0)`;
    }
    if (ringRef.current) {
      ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) scale(${isHovering.current ? 1.5 : isClicking.current ? 0.8 : 1})`;
    }

    trailPositions.current.forEach((pos, i) => {
      const target = i === 0 ? mouse.current : trailPositions.current[i - 1];
      pos.x += (target.x - pos.x) * trailEasings[i];
      pos.y += (target.y - pos.y) * trailEasings[i];
      if (trailRefs.current[i]) {
        trailRefs.current[i].style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
    });

    rafId.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const mql = window.matchMedia("(pointer: fine)");
    isPointerFine.current = mql.matches;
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
      trailPositions.current.forEach(p => { p.x = -100; p.y = -100; });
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

  // Don't render on touch devices
  if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) {
    return null;
  }

  return (
    <>
      {/* Trail dots */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          ref={(el) => { if (el) trailRefs.current[i] = el; }}
          className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full"
          style={{
            width: `${4 - i}px`,
            height: `${4 - i}px`,
            marginLeft: `${-(4 - i) / 2}px`,
            marginTop: `${-(4 - i) / 2}px`,
            backgroundColor: "hsl(68 90% 61%)",
            opacity: 0.3 - i * 0.08,
            willChange: "transform",
          }}
        />
      ))}
      {/* Main dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full transition-[width,height,margin,box-shadow] duration-200 ease-out"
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
        className="fixed top-0 left-0 pointer-events-none z-[9998] rounded-full transition-[width,height,margin,border-color,box-shadow,opacity] duration-200 ease-out"
        style={{
          width: "36px",
          height: "36px",
          marginLeft: "-18px",
          marginTop: "-18px",
          border: "1.5px solid hsl(68 90% 61% / 0.5)",
          boxShadow: "0 0 12px hsl(68 90% 61% / 0.15)",
          willChange: "transform",
        }}
      />
    </>
  );
};

export default CustomCursor;
