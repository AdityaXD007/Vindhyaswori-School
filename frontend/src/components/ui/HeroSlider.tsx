"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import { en } from "@/i18n/en";
import type { HeroSlide } from "@/lib/types";

interface HeroSliderProps {
  slides: HeroSlide[];
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const count = slides.length;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mediaQuery.matches);
    syncMotion();
    mediaQuery.addEventListener("change", syncMotion);
    return () => mediaQuery.removeEventListener("change", syncMotion);
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (count === 0) return;
      setCurrent(((index % count) + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (count <= 1 || paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [count, paused, reducedMotion]);

  if (count === 0) return null;

  const activeSlide = slides[current];

  return (
    <section
      className="hero-showcase"
      aria-roledescription="carousel"
      aria-label={en.slider.regionLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(current + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(current - 1);
        }
      }}
    >
      <div className="hero-stage">
        {slides.map((slide, index) => {
          const isActive = index === current;
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              aria-hidden={!isActive}
              className={`hero-slide${isActive ? " active" : ""}`}
            >
              {slide.image ? (
                <Image
                  src={slide.image}
                  alt={slide.image_alt || slide.title}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="hero-bg"
                />
              ) : null}
            </div>
          );
        })}

        {count > 1 ? (
          <>
            <button
              type="button"
              className="slider-nav-btn slider-nav-prev"
              aria-label={en.slider.previous}
              onClick={() => goTo(current - 1)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              type="button"
              className="slider-nav-btn slider-nav-next"
              aria-label={en.slider.next}
              onClick={() => goTo(current + 1)}
            >
              <span aria-hidden="true">›</span>
            </button>
          </>
        ) : null}

        <div className="hero-caption-strip">
          <div className="container hero-caption-inner">
            <div className="hero-caption-text">
              {activeSlide.eyebrow ? (
                <span className="hero-caption-eyebrow">{activeSlide.eyebrow}</span>
              ) : null}
              <h1 className="hero-caption-title">{activeSlide.title}</h1>
            </div>
            {count > 1 ? (
              <div className="slider-dots" role="tablist" aria-label="Choose a slide">
                {slides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={index === current}
                    aria-label={en.slider.goToSlide(index + 1)}
                    className="slider-dot"
                    onClick={() => goTo(index)}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
