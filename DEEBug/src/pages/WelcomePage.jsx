import React from "react";
import { useNavigate } from "react-router-dom";
import { Brain, Search, Wrench } from "lucide-react"; // icons for Analyze / Diagnose / Fix

const WelcomePage = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFC] text-[#0F172A] font-[Manrope]">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          {/* Left: Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <img
              src="/deebug-logo-light.png"
              alt="DEE­Bug logo"
              className="h-16 w-auto"
            />
          </div>

          {/* Center Nav */}
          <nav className="hidden md:flex items-center gap-8 text-lg font-medium text-[#334155]">
            <a href="#" className="hover:text-[#0EA5E9] transition">
              Docs
            </a>
            <a href="#" className="hover:text-[#0EA5E9] transition">
              Pricing
            </a>
            <a href="#" className="hover:text-[#0EA5E9] transition">
              GitHub
            </a>
            <a href="#" className="hover:text-[#0EA5E9] transition">
              Contact
            </a>
          </nav>

          {/* Right: Auth Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/login")}
              className="text-[#0F172A] font-semibold hover:text-[#0284C7] transition"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="border border-[#0EA5E9] text-[#0EA5E9] px-4 py-2 rounded-md font-semibold hover:bg-[#E0F2FE] transition"
            >
              Sign up
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between py-20 px-6 gap-10">
        {/* Left Text */}
        <div className="max-w-xl text-center md:text-left space-y-6">
          <h1 className="text-5xl font-extrabold leading-tight text-[#0F172A]">
            Find and fix AI failures fast.
          </h1>
          <p className="text-lg text-[#334155]">
            Analyze outputs, trace root causes, and apply targeted fixes with AI
            guidance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start mt-6">
            <button className="bg-[#0EA5E9] text-white font-semibold px-6 py-3 rounded-md hover:bg-[#0284C7] transition">
              Try the demo
            </button>
            <button className="border border-[#0EA5E9] text-[#0EA5E9] font-semibold px-6 py-3 rounded-md hover:bg-[#E0F2FE] transition">
              View docs
            </button>
          </div>
        </div>

        {/* Product Screenshot */}
        <div className="w-full md:w-[50%]">
          <img
            src="/assets/deebug-product-shot.png"
            alt="DEE­Bug editor and diagnosis panel"
            className="w-full rounded-lg shadow-md"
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


      {/* FOOTER */}
      <footer className="bg-[#F1F5F9] border-t border-[#E2E8F0] py-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-6 gap-4 text-[#475569] text-base">
          <p>© {currentYear} DEE­Bug™. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-6">
            {["Privacy", "Terms", "Security", "Docs", "GitHub", "Contact"].map(
              (link) => (
                <a
                  key={link}
                  href="#"
                  className="hover:text-[#0EA5E9] transition"
                >
                  {link}
                </a>
              )
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

const OutcomeCard = ({ title, text, iconSrc }) => (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 shadow-sm hover:shadow-md transition">
      <div className="flex justify-center mb-4">
        <img src={iconSrc} alt={`${title} icon`} className="h-14 w-auto" />
      </div>
      <h3 className="text-xl font-semibold mb-2 text-[#0F172A]">{title}</h3>
      <p className="text-[#334155]">{text}</p>
    </div>
  );
  
export default WelcomePage;
