/**
 * WelcomePage
 *
 * A landing page shown to users before authentication.
 * Displays the product introduction, navigation header, hero section,
 * feature highlights, and footer links.
 *
 * Provides navigation to:
 * - Sign in
 * - Sign up
 * - Documentation
 * - Resources
 *
 * @returns The public welcome page layout.
 */
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const WelcomePage = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFC] text-[#0F172A] font-[Manrope]">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-5">
          {/* Left: Logo + Name + Tagline */}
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

          {/* Center Nav - Desktop */}
          <nav className="hidden md:flex items-center gap-8 text-lg font-semibold text-[#334155]">
            <a href="#" className="hover:text-[#0EA5E9] transition">
              Resources
            </a>
          </nav>

          {/* Right: Auth Buttons + Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            {/* Auth buttons (hidden on very small screens, shown from sm+) */}
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => navigate("/login")}
                className="text-[#0F172A] font-semibold text-base hover:text-[#0284C7] transition"
              >
                Sign in
              </button>
              <button
                onClick={() => navigate("/signup")}
                className="border border-[#0EA5E9] text-[#0EA5E9] text-base px-4 py-2 rounded-md font-semibold hover:bg-[#E0F2FE] transition"
              >
                Sign up
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              className="inline-flex items-center justify-center md:hidden p-2 rounded-md border border-[#E2E8F0] hover:bg-[#F1F5F9] focus:outline-none"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              <svg
                className="h-6 w-6 text-[#0F172A]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMobileMenuOpen ? (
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

        {/* Mobile dropdown menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white">
            <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-4">
              <nav className="flex flex-col gap-2 text-base font-semibold text-[#334155]">
                <a href="#" className="hover:text-[#0EA5E9] transition">
                  Resources
                </a>
              </nav>

              <div className="flex flex-col gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  onClick={() => {
                    navigate("/login");
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left text-[#0F172A] font-semibold text-base hover:text-[#0284C7] transition"
                >
                  Sign in
                </button>
                <button
                  onClick={() => {
                    navigate("/signup");
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full border border-[#0EA5E9] text-[#0EA5E9] text-base px-4 py-2 rounded-md font-semibold hover:bg-[#E0F2FE] transition"
                >
                  Sign up
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1">
        {/* HERO */}
        <section className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between py-20 px-6 gap-10">
          <div className="max-w-xl text-center md:text-left space-y-6">
            <h1 className="text-5xl font-extrabold leading-tight text-[#0F172A]">
              Find and fix AI failures fast.
            </h1>
            <p className="text-lg text-[#334155]">
              Analyze outputs, trace root causes, and apply targeted fixes with
              AI guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start mt-6">
              <button className="bg-[#0EA5E9] text-white font-semibold px-6 py-3 rounded-md hover:bg-[#0284C7] transition">
                Try the demo
              </button>
              <button className="border border-[#0EA5E9] text-[#0EA5E9] font-semibold px-6 py-3 rounded-md hover:bg-[#E0F2FE] transition h-[48px] flex items-center justify-center">
                View docs
              </button>
            </div>
          </div>

          <div className="w-full md:w-[50%]">
            <video
              src="/demo.mp4"
              alt="DEEBug editor and diagnosis panel"
              className="w-full rounded-lg shadow-md"
              controls
              muted
              loop
            />
          </div>
        </section>

        {/* VALUE BLOCKS */}
        <section className="max-w-6xl mx-auto px-6 pb-20 grid sm:grid-cols-3 gap-8 text-center">
          <OutcomeCard
            title="Analyze"
            text="Run evaluations and spot failure patterns."
            iconSrc="/Analyze Icon 1.png"
          />
          <OutcomeCard
            title="Diagnose"
            text="Surface likely root causes with explainable signals."
            iconSrc="/Diagnose Icon.png"
          />
          <OutcomeCard
            title="Fix"
            text="Apply targeted changes and verify gains."
            iconSrc="/Fix Icon.png"
          />
        </section>
      </main>

      {/* FOOTER (UPDATED WITH ROUTER LINKS) */}
      <footer className="bg-[#F1F5F9] border-t border-[#E2E8F0] py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-6 gap-4 text-[#475569] text-base font-[Manrope]">
          <p className="font-medium">
            © {currentYear} DEE­Bug™. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-8">
            <Link
              to="/privacy"
              className="hover:text-[#0EA5E9] transition font-medium"
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className="hover:text-[#0EA5E9] transition font-medium"
            >
              Terms
            </Link>
            <Link
              to="/security"
              className="hover:text-[#0EA5E9] transition font-medium"
            >
              Security
            </Link>
            <Link
              to="/contact"
              className="hover:text-[#0EA5E9] transition font-medium"
            >
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

// OUTCOME CARD COMPONENT
const OutcomeCard = ({ title, text, iconSrc }) => (
  <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 shadow-sm hover:shadow-md transition">
    <div className="flex justify-center mb-2">
      <img src={iconSrc} alt={`${title} icon`} className="h-14 w-auto" />
    </div>
    <h3 className="text-xl font-semibold mb-2 text-[#0F172A]">{title}</h3>
    <p className="text-[#334155]">{text}</p>
  </div>
);

export default WelcomePage;
