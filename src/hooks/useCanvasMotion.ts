"use client";

import { useEffect } from "react";

export function useCanvasMotion() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = () => window.innerWidth <= 820;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-s]"));
    let pointerX = 0;
    let pointerY = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (reducedMotion || mobile()) {
        targets.forEach((element) => { element.style.transform = ""; });
        return;
      }
      const height = window.innerHeight;
      targets.forEach((element) => {
        const bounds = element.parentElement?.getBoundingClientRect();
        if (!bounds || bounds.bottom < -300 || bounds.top > height + 300) return;
        const speed = Number(element.dataset.s);
        const offset = bounds.top + bounds.height / 2 - height / 2;
        const rotation = getComputedStyle(element).getPropertyValue("--r") || "0deg";
        element.style.transform = `translate3d(${pointerX * speed * 28}px, ${offset * speed * 0.22 + pointerY * speed * 18}px, 0) rotate(${rotation})`;
      });
    };
    const requestUpdate = () => { if (!frame) frame = requestAnimationFrame(update); };
    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
      requestUpdate();
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -5% 0px" });

    document.documentElement.classList.add("js");
    document.querySelectorAll(".scroll-reveal").forEach((element) => observer.observe(element));
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    requestUpdate();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      document.documentElement.classList.remove("js");
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      window.removeEventListener("pointermove", onPointerMove);
      targets.forEach((element) => { element.style.transform = ""; });
    };
  }, []);
}
