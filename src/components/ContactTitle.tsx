import { useRef } from "react";
import { useDrawOnce, usePointerGlow } from "@/hooks/use-title-effects";

const TITLE = "Vamos construir algo relevante?";

/**
 * Título do Contato (specs 0008 e 0012): o h2 tem uma única cópia textual; outline e glow ficam
 * fora do h2 (irmãos no mesmo root tipográfico), para o textContent indexável ser limpo.
 */
const ContactTitle = () => {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOnce(ref);
  usePointerGlow(ref);

  return (
    <div
      ref={ref}
      className="contact-title-root relative font-display text-[2.5rem] font-bold uppercase leading-[0.98] tracking-tight md:text-6xl lg:text-8xl"
    >
      <h2 id="contact-title" className="contact-title relative z-[1]">
        {TITLE}
      </h2>
      <span aria-hidden="true" className="contact-title-outline">
        {TITLE}
      </span>
      <span aria-hidden="true" className="contact-title-glow">
        {TITLE}
      </span>
    </div>
  );
};

export default ContactTitle;
