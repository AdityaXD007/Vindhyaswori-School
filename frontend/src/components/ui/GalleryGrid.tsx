"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { en } from "@/i18n/en";
import type { GalleryPhoto } from "@/lib/types";

interface GalleryGridProps {
  photos: GalleryPhoto[];
}

export function GalleryGrid({ photos }: GalleryGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => {
    setActiveIndex(null);
    lastTriggerRef.current?.focus();
  }, []);

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((prev) => {
        if (prev === null || photos.length === 0) return null;
        return (prev + delta + photos.length) % photos.length;
      });
    },
    [photos.length]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    closeBtnRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, close, step]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="gallery-mosaic">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            className="gallery-tile"
            aria-label={`View photo: ${photo.caption || photo.alt_text}`}
            onClick={(event) => {
              lastTriggerRef.current = event.currentTarget;
              setActiveIndex(index);
            }}
          >
            <Image
              src={photo.image}
              alt={photo.alt_text}
              width={600}
              height={450}
              sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            />
            {photo.caption ? (
              <span className="gallery-tile-caption">{photo.caption}</span>
            ) : null}
          </button>
        ))}
      </div>

      {activePhoto !== null && activeIndex !== null ? (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={en.lightbox.dialogLabel}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="lightbox-dialog">
            <div className="lightbox-bar">
              <span>
                {activePhoto.caption || activePhoto.alt_text} ({activeIndex + 1} / {photos.length})
              </span>
              <div className="lightbox-controls">
                {photos.length > 1 ? (
                  <>
                    <button
                      type="button"
                      className="lightbox-btn"
                      onClick={() => step(-1)}
                    >
                      ← {en.lightbox.previous}
                    </button>
                    <button
                      type="button"
                      className="lightbox-btn"
                      onClick={() => step(1)}
                    >
                      {en.lightbox.next} →
                    </button>
                  </>
                ) : null}
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="lightbox-btn"
                  onClick={close}
                >
                  ✕ {en.lightbox.close}
                </button>
              </div>
            </div>
            <div className="lightbox-image-wrap">
              <Image
                src={activePhoto.image}
                alt={activePhoto.alt_text}
                width={1200}
                height={800}
                sizes="95vw"
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
