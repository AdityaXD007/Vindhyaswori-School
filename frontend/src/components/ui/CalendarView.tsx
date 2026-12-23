"use client";

import { useMemo, useState } from "react";

import type { CalendarEventItem } from "@/lib/types";

interface CalendarViewProps {
  events: CalendarEventItem[];
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EVENT_TYPES = [
  { key: "all", label: "All Events" },
  { key: "academic", label: "Academic" },
  { key: "exam", label: "Examination" },
  { key: "holiday", label: "Holiday" },
  { key: "eca", label: "Sports & ECA" },
  { key: "meeting", label: "Meetings" },
] as const;

export function CalendarView({ events }: CalendarViewProps) {
  const [view, setView] = useState<{ year: number; month: number }>(() => {
    if (events.length > 0) {
      const [y, m] = events[0].start_date.ad.split("-").map(Number);
      if (y && m) return { year: y, month: m - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const [selectedType, setSelectedType] = useState<string>("all");
  const [activeEvent, setActiveEvent] = useState<CalendarEventItem | null>(null);

  const filteredEvents = useMemo(
    () =>
      selectedType === "all"
        ? events
        : events.filter((item) => item.event_type === selectedType),
    [events, selectedType]
  );

  const { year, month } = view;
  const monthLabel = new Date(year, month, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsByDay = useMemo(() => {
    const map = new Map<number, CalendarEventItem[]>();
    for (const ev of filteredEvents) {
      const [evY, evM, evD] = ev.start_date.ad.split("-").map(Number);
      if (evY === view.year && evM === view.month + 1) {
        const list = map.get(evD) ?? [];
        list.push(ev);
        map.set(evD, list);
      }
    }
    return map;
  }, [filteredEvents, view.year, view.month]);

  function stepMonth(delta: number) {
    setView((prev) => {
      const nextDate = new Date(prev.year, prev.month + delta, 1);
      return { year: nextDate.getFullYear(), month: nextDate.getMonth() };
    });
  }

  return (
    <div>
      <div className="filter-bar" role="group" aria-label="Filter calendar by event type">
        {EVENT_TYPES.map((type) => (
          <button
            key={type.key}
            type="button"
            className={`filter-pill${selectedType === type.key ? " active" : ""}`}
            onClick={() => setSelectedType(type.key)}
          >
            {type.label}
          </button>
        ))}
      </div>

      <div className="calendar-shell">
        <div className="calendar-header">
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              aria-label="Previous month"
              onClick={() => stepMonth(-1)}
            >
              ‹ Prev
            </button>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              aria-label="Next month"
              onClick={() => stepMonth(1)}
            >
              Next ›
            </button>
          </div>
          <h2>{monthLabel}</h2>
          <button
            type="button"
            className="btn btn-blue btn-sm"
            onClick={() => window.print()}
          >
            Print Calendar
          </button>
        </div>

        <div className="calendar-grid">
          {WEEKDAYS.map((day, idx) => (
            <div
              key={day}
              className={`calendar-weekday${idx === 6 ? " weekend" : ""}`}
            >
              {day}
            </div>
          ))}

          {Array.from({ length: firstDay }).map((_, idx) => (
            <div key={`empty-${idx}`} aria-hidden="true" />
          ))}

          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const dow = new Date(year, month, day).getDay();
            const dayEvents = eventsByDay.get(day) ?? [];
            const isSaturday = dow === 6;

            if (dayEvents.length > 0) {
              return (
                <button
                  key={day}
                  type="button"
                  className={`calendar-cell has-event${isSaturday ? " weekend" : ""}`}
                  onClick={() => setActiveEvent(dayEvents[0])}
                  aria-label={`${day} ${monthLabel}: ${dayEvents[0].title}`}
                >
                  <span>{day}</span>
                  <span className="calendar-dot" aria-hidden="true" />
                </button>
              );
            }

            return (
              <div
                key={day}
                className={`calendar-cell${isSaturday ? " weekend" : ""}`}
              >
                <span>{day}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming schedule list with BS + AD dates */}
      <div style={{ marginTop: "2.25rem" }}>
        <h3 style={{ fontFamily: "var(--font-serif)", color: "var(--navy-deep)" }}>
          Scheduled Dates (BS &amp; AD)
        </h3>
        {filteredEvents.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>No calendar events in this category yet.</p>
        ) : (
          <div className="events-timeline" style={{ marginTop: "1rem" }}>
            {filteredEvents.map((ev) => (
              <article className="timeline-event" key={ev.id}>
                <span className="timeline-date">
                  {ev.start_date.bs_formatted} BS · {ev.start_date.ad_formatted}
                  {ev.end_date
                    ? ` — ${ev.end_date.bs_formatted} BS (${ev.end_date.ad_formatted})`
                    : ""}
                </span>
                <h3>
                  {ev.title} <span className="tag">{ev.event_type_label}</span>
                </h3>
                {ev.description ? <p>{ev.description}</p> : null}
              </article>
            ))}
          </div>
        )}
      </div>

      {activeEvent ? (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeEvent.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveEvent(null);
          }}
        >
          <div
            className="form-panel"
            style={{ maxWidth: "480px", width: "100%", margin: "0 1rem" }}
          >
            <span className="tag">{activeEvent.event_type_label}</span>
            <h3 style={{ marginTop: "0.5rem" }}>{activeEvent.title}</h3>
            <p style={{ color: "var(--blue)", fontWeight: 700, fontSize: "0.88rem" }}>
              {activeEvent.start_date.bs_formatted} BS ({activeEvent.start_date.ad_formatted})
              {activeEvent.end_date
                ? ` to ${activeEvent.end_date.bs_formatted} BS (${activeEvent.end_date.ad_formatted})`
                : ""}
            </p>
            {activeEvent.description ? <p>{activeEvent.description}</p> : null}
            <button
              type="button"
              className="btn btn-blue btn-sm"
              onClick={() => setActiveEvent(null)}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
