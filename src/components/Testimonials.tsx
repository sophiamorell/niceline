"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { anchors, proof } from "@/content";
import { mutedClass } from "@/lib/copy";

/**
 * 9 · Testimonials (#testimonials): a sideways-scrolling row of quote cards,
 * each opening with a pink quote mark, with the client's logo in an 84px
 * circle beside the name. Swipe, trackpad or arrow keys scroll it (the row is
 * focusable); above 900px, previous/next buttons by the heading move it one
 * card at a time and grey out at either end.
 * A quote marked `clamp` doesn't set the row's height: it's cut to the other
 * cards' height with a fade and a "Read more" button that opens it in place.
 * Rendered while release.showProof is true.
 */
export function Testimonials() {
  const muted = mutedClass("", proof.status);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateEnds = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    setAtStart(row.scrollLeft <= 2);
    setAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    updateEnds();
    row.addEventListener("scroll", updateEnds, { passive: true });
    window.addEventListener("resize", updateEnds);
    return () => {
      row.removeEventListener("scroll", updateEnds);
      window.removeEventListener("resize", updateEnds);
    };
  }, [updateEnds]);

  // One card's width plus the gap, so each press snaps to the next card
  const step = (dir: 1 | -1) => {
    const row = rowRef.current;
    const card = row?.querySelector("li");
    if (!row || !card) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    row.scrollBy({ left: dir * (card.getBoundingClientRect().width + gap), behavior: "smooth" });
  };

  return (
    <section id={anchors.testimonials} className="section" aria-labelledby="testimonials-heading">
      <p className="kicker">{proof.kicker}</p>
      <div className="testimonials__head">
        <h2 id="testimonials-heading" className="h2 testimonials__heading">
          {proof.heading}
        </h2>
        <div className="quotes__nav">
          <button type="button" className="quotes__arrow" aria-label={proof.prevLabel} disabled={atStart} onClick={() => step(-1)}>
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" className="quotes__arrow" aria-label={proof.nextLabel} disabled={atEnd} onClick={() => step(1)}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <ul
        ref={rowRef}
        className={["quotes", openIndex !== null && "quotes--open"].filter(Boolean).join(" ")}
        tabIndex={0}
        aria-label={proof.heading}
      >
        {proof.testimonials.map((t, i) => {
          const open = openIndex === i;
          const quoteId = `quote-${i}`;
          return (
            <li key={i} className={open ? "is-open" : undefined}>
              <figure className={["quote", t.clamp && !open && "quote--clamped"].filter(Boolean).join(" ")}>
                <span className="quote__mark" aria-hidden="true">
                  &ldquo;
                </span>
                <div className="quote__body">
                  <blockquote id={quoteId} className={muted}>
                    {t.quote}
                  </blockquote>
                  {t.clamp && (
                    <button
                      type="button"
                      className="quote__more"
                      aria-expanded={open}
                      aria-controls={quoteId}
                      onClick={() => setOpenIndex(open ? null : i)}
                    >
                      {open ? proof.readLess : proof.readMore}
                    </button>
                  )}
                </div>
                <figcaption>
                  <div className={["quote__logo", t.logoFill && "quote__logo--fill"].filter(Boolean).join(" ")}>
                    {!t.logo && t.initials && (
                      <span className="quote__initials" aria-hidden="true">
                        {t.initials}
                      </span>
                    )}
                    {t.logo && (
                      <div className="quote__logo-img">
                        <Image
                          src={t.logo}
                          alt=""
                          fill
                          sizes={t.logoFill ? "84px" : "52px"}
                          style={{ objectFit: t.logoFill ? "cover" : "contain" }}
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className={["quote__name", muted].filter(Boolean).join(" ")}>{t.name}</div>
                    <div className="quote__title">
                      {t.title}
                      {t.url && (
                        <>
                          ,{" "}
                          <a href={t.url} target="_blank" rel="noopener">
                            {new URL(t.url).hostname}
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
