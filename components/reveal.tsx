"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

// Bloque (<section> por defecto) que aparece al entrar en pantalla (clases .reveal / .reveal.in).
export function Reveal({
  as: Tag = "section",
  className,
  ...props
}: ComponentPropsWithoutRef<"div"> & { as?: "section" | "div"; className: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <Tag ref={ref} className={`${className} reveal`} {...props} />;
}
