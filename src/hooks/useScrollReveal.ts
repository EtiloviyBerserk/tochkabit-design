import { useEffect } from "react";
import type { RefObject } from "react";

// Content stays visible without JavaScript and never waits for an animation.
const blocks = [
  ".section-heading",
  ".benefits-layout",
  ".why-intro",
  ".why-principles",
  ".reviews-grid > *",
  ".news-preview > *",
  ".bento-grid > *",
  ".exchange-steps",
  ".trust-carousel",
  ".mobile-bento > *",
  ".faq-section > *",
  ".info-cards > *",
  ".info-callout",
  ".contact-cards > *",
  ".contact-form-card",
].join(",");

export function useScrollReveal(root: RefObject<HTMLDivElement | null>, route: string) {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    let observer: IntersectionObserver | undefined;
    const stop = () => {
      observer?.disconnect();
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    };
    const frame = requestAnimationFrame(() => {
      if (motion.matches) return;
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer?.unobserve(entry.target);
          if (motion.matches) continue;
          const animation = entry.target.animate(
            [
              { opacity: 0.2, transform: "translateY(10px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        }
      }, { threshold: 0, rootMargin: "0px 0px 24px 0px" });
      root.current?.querySelectorAll(blocks).forEach((element) => {
        // Skip the initial viewport, including a directly opened page anchor.
        if (element.getBoundingClientRect().top >= window.innerHeight)
          observer?.observe(element);
      });
    });
    const onMotionChange = () => { if (motion.matches) stop(); };
    motion.addEventListener("change", onMotionChange);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", onMotionChange);
      stop();
    };
  }, [root, route]);
}
