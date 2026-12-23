"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import type { GalleryAlbum } from "@/lib/types";

interface GalleryAlbumsFilterProps {
  albums: GalleryAlbum[];
}

export function GalleryAlbumsFilter({ albums }: GalleryAlbumsFilterProps) {
  const [category, setCategory] = useState("all");

  const categories = Array.from(
    new Map(albums.map((a) => [a.category, a.category_label])).entries()
  );

  const visible =
    category === "all" ? albums : albums.filter((album) => album.category === category);

  return (
    <div>
      {categories.length > 1 ? (
        <div className="filter-bar" role="group" aria-label="Filter albums by category">
          <button
            type="button"
            className={`filter-pill${category === "all" ? " active" : ""}`}
            onClick={() => setCategory("all")}
          >
            All Albums
          </button>
          {categories.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`filter-pill${category === key ? " active" : ""}`}
              onClick={() => setCategory(key)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="album-grid">
        {visible.map((album) => (
          <Link href={`/gallery/${album.slug}`} className="album-card" key={album.id}>
            <div className="album-card-media">
              {album.cover_image ? (
                <Image
                  src={album.cover_image}
                  alt={album.cover_image_alt || album.title}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                />
              ) : null}
            </div>
            <div className="album-card-body">
              <span className="tag">{album.category_label}</span>
              <h3>{album.title}</h3>
              <p>
                {album.event_date
                  ? `${album.event_date.bs_formatted} BS (${album.event_date.ad_formatted}) · `
                  : ""}
                {album.photo_count} {album.photo_count === 1 ? "photo" : "photos"}
              </p>
              {album.description ? (
                <p style={{ marginTop: "0.45rem" }}>{album.description}</p>
              ) : null}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
