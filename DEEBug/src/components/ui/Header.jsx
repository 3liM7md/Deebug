/**
 * Header Component
 * 
 * Displays main navigation, branding, and profile actions.
 * Supports:
 *  - Desktop navigation
 *  - Mobile hamburger menu with collapsible items
 *  - Profile dropdown menu
 */

import React, { useState } from "react";
import "../../styles/header.css";
import { useNavigate, Link } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();

  // UI state for dropdown menus
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <>
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0] font-[Manrope]">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-5">
          {/* --- Left: Logo + Name + Tagline --- */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <img
              src="/deebug-logo-light.png"
              alt="DEEBug logo"
              className="h-16 w-auto"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-2xl font-extrabold text-[#0EA5E9] tracking-wide">
                DEEBug
              </span>
              <span className="text-sm text-[#334155] font-medium">
                <strong>D</strong>etect.<strong>E</strong>xplain.
                <strong>E</strong>nhance.<strong>B</strong>ug
              </span>
            </div>
          </div>

          {/* --- Middle Navigation (Desktop) --- */}
          <ul className="hidden md:flex items-center gap-8 text-[#334155] text-lg font-semibold">
            <li>
              <Link to="/projects" className="hover:text-[#0EA5E9] transition">
                Projects
              </Link>
            </li>
            <li>
              <Link to="/codebase/edit/260/data-preparation" className="hover:text-[#0EA5E9] transition">
                Code Editor
              </Link>
            </li>
            <li>
              <Link
                to="/resources"
                className="hover:text-[#0EA5E9] transition"
              >
                Resources
              </Link>
            </li>
          </ul>

          {/* --- Right Side: Profile + Mobile Toggle --- */}
          <div className="flex items-center gap-3">
            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 p-2 rounded-md hover:bg-[#F1F5F9] transition"
              >
                <div className="h-8 w-8 rounded-full border border-[#CBD5E1] overflow-hidden bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="white"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                    />
                  </svg>
                </div>
                <span className="hidden sm:inline text-[#334155] text-sm">
                  ▼
                </span>
              </button>

              {/* Dropdown */}
              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 bg-white border border-[#E2E8F0] rounded-md shadow-lg w-40 text-sm z-50">
                  <Link
                    to="/profile"
                    className="block px-4 py-2 hover:bg-[#F1F5F9] text-[#334155]"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/logout"
                    className="block px-4 py-2 hover:bg-[#F1F5F9] text-[#DC2626] font-medium"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    Logout
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Nav Toggle (Hamburger) */}
            <button
              className="inline-flex items-center justify-center md:hidden p-2 rounded-md border border-[#E2E8F0] hover:bg-[#F1F5F9] focus:outline-none"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              <svg
                className="h-6 w-6 text-[#0F172A]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {mobileNavOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeWidth="1.8"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeWidth="1.8"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* --- Mobile Nav Dropdown --- */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white">
            <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-4 text-base font-semibold text-[#334155]">
              <Link
                to="/projects"
                className="hover:text-[#0EA5E9] transition"
                onClick={() => setMobileNavOpen(false)}
              >
                Projects
              </Link>
              <Link
                to="/codebase/edit/260/data-preparation"
                className="hover:text-[#0EA5E9] transition"
                onClick={() => setMobileNavOpen(false)}
              >
                Code Editor
              </Link>
              <Link
                to="/documentation"
                className="hover:text-[#0EA5E9] transition"
                onClick={() => setMobileNavOpen(false)}
              >
                Documentation
              </Link>
              <Link
                to="/resources"
                className="hover:text-[#0EA5E9] transition"
                onClick={() => setMobileNavOpen(false)}
              >
                Resources
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Header;