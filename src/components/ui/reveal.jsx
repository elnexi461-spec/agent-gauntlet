import { useEffect, useRef, useState } from "react";

/**
 * Fades and lifts its children into view every time they are scrolled to, and
 * fades them back out once they leave the viewport, so the motion replays.
 */
export default function Reveal({ delay = 0, className = "", children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    // Show as soon as the top of it crosses into view, hide once it has fully
    // left. No ratio check, so very tall blocks still reveal on a phone.
    const io = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), {
      threshold: 0,
      rootMargin: "0px 0px -60px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}