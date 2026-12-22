"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { en } from "@/i18n/en";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (openDropdown) {
          setOpenDropdown(null);
        } else if (mobileOpen) {
          setMobileOpen(false);
          toggleBtnRef.current?.focus();
        }
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [mobileOpen, openDropdown]);

  function closeMenus() {
    setMobileOpen(false);
    setOpenDropdown(null);
  }

  return (
    <nav className="navbar" aria-label="Primary navigation" ref={navRef}>
      <div className="container nav-inner">
        <span className="nav-mobile-label">{en.menu.label}</span>
        <button
          ref={toggleBtnRef}
          type="button"
          className="menu-toggle"
          aria-expanded={mobileOpen}
          aria-controls="primary-navigation"
          aria-label={mobileOpen ? en.menu.close : en.menu.open}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span aria-hidden="true">{mobileOpen ? "✕" : "☰"}</span>
          <span>{en.menu.label}</span>
        </button>

        <ul
          id="primary-navigation"
          className={`nav-links${mobileOpen ? " open" : ""}`}
        >
          {en.nav.map((item) => {
            const hasChildren = "children" in item && item.children.length > 0;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const isExpanded = openDropdown === item.href;

            if (!hasChildren) {
              return (
                <li className="nav-item" key={item.href}>
                  <Link
                    href={item.href}
                    className={`nav-link${isActive ? " active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={closeMenus}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            }

            return (
              <li
                className={`nav-item dropdown${isExpanded ? " expanded" : ""}`}
                key={item.href}
              >
                <div className="nav-link-row">
                  <Link
                    href={item.href}
                    className={`nav-link${isActive ? " active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={closeMenus}
                  >
                    {item.label}
                  </Link>
                  <button
                    type="button"
                    className="dropdown-trigger"
                    aria-expanded={isExpanded}
                    aria-label={en.menu.toggleSubmenu(item.label)}
                    onClick={() =>
                      setOpenDropdown((prev) => (prev === item.href ? null : item.href))
                    }
                  >
                    <span aria-hidden="true">{isExpanded ? "▴" : "▾"}</span>
                  </button>
                </div>
                <ul className="dropdown-menu">
                  {item.children.map((child) => (
                    <li key={child.href}>
                      <Link href={child.href} onClick={closeMenus}>
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
        <Link href="/admissions" className="btn btn-primary btn-sm nav-cta-desktop">
          Admissions
        </Link>
      </div>
    </nav>
  );
}
