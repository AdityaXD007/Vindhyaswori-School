"use client";

import Image from "next/image";
import { useState } from "react";

import type { StaffMember } from "@/lib/types";

interface StaffDirectoryProps {
  members: StaffMember[];
}

const GROUPS = [
  { key: "all", label: "All" },
  { key: "leadership", label: "Leadership" },
  { key: "management_committee", label: "Management Committee" },
  { key: "faculty", label: "Teaching Faculty" },
  { key: "administration", label: "Administrative Staff" },
] as const;

export function StaffDirectory({ members }: StaffDirectoryProps) {
  const [group, setGroup] = useState<string>("all");

  const visible =
    group === "all" ? members : members.filter((person) => person.group === group);

  return (
    <div>
      <div className="filter-bar" role="group" aria-label="Filter staff by department">
        {GROUPS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`filter-pill${group === item.key ? " active" : ""}`}
            onClick={() => setGroup(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>No profiles listed in this category yet.</p>
      ) : (
        <div className="staff-grid">
          {visible.map((person) => {
            const initials = person.full_name
              .replace(/[\[\]]/g, "")
              .split(" ")
              .slice(0, 2)
              .map((w) => w[0] || "")
              .join("")
              .toUpperCase();

            return (
              <article className="staff-card" key={person.id}>
                <div className="staff-avatar" aria-hidden={!person.photo}>
                  {person.photo ? (
                    <Image
                      src={person.photo}
                      alt={person.photo_alt || person.full_name}
                      width={68}
                      height={68}
                    />
                  ) : (
                    initials || "S"
                  )}
                </div>
                <div className="staff-info">
                  <h3>{person.full_name}</h3>
                  <p className="staff-role">{person.role_title}</p>
                  <p className="staff-meta">
                    {[person.department, person.qualification].filter(Boolean).join(" · ")}
                  </p>
                  {person.bio ? <p className="staff-meta">{person.bio}</p> : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
