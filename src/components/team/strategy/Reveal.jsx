import { useEffect, useRef, useState } from "react";

// A block that comes in the first time it scrolls into view (data-in drives every transition inside it).
export default function Reveal({ id, className, children, ...rest }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <section ref={ref} id={id} className={className} data-in={on || undefined} {...rest}>{children}</section>;
}