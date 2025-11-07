import React from "react";
import { useNavigate, Link } from "react-router-dom";

const ContactPage = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFC] text-[#0F172A] font-[Manrope]">

      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-5">
          
          {/* Logo + Name + Tagline */}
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

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-8 text-lg font-semibold text-[#334155]">
            <a href="#" className="hover:text-[#0EA5E9] transition">
              Documentation
            </a>
            <a href="#" className="hover:text-[#0EA5E9] transition">
              Resources
            </a>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center gap-2">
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
        </div>
      </header>


      {/* MAIN CONTENT */}
      <main className="flex-1 px-8 py-20 max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-[#0F172A] mb-6">
          Contact Us
        </h1>

        <p className="text-lg text-[#475569] leading-relaxed mb-6">
          We're here to help. If you have any questions, requests, or feedback,
          feel free to contact us anytime.
        </p>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 shadow-sm space-y-4">
          <p className="text-[#0F172A] text-lg font-medium">
            Email:
          </p>
          <p className="text-[#475569] text-lg">
            support@deebug.ai
          </p>

          <p className="text-[#0F172A] text-lg font-medium mt-4">
            Business Inquiries:
          </p>
          <p className="text-[#475569] text-lg">
            partnerships@deebug.ai
          </p>

          <p className="text-[#0F172A] text-lg font-medium mt-4">
            Feedback:
          </p>
          <p className="text-[#475569] text-lg">
            We value your input — help us improve!
          </p>
        </div>
      </main>


      {/* FOOTER */}
      <footer className="bg-[#F1F5F9] border-t border-[#E2E8F0] py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-6 gap-4 text-[#475569] text-base font-[Manrope]">
          <p className="font-medium">
            © {currentYear} DEE­Bug™. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-8">
            <Link to="/privacy" className="hover:text-[#0EA5E9] transition font-medium">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-[#0EA5E9] transition font-medium">
              Terms
            </Link>
            <Link to="/security" className="hover:text-[#0EA5E9] transition font-medium">
              Security
            </Link>
            <Link to="/contact" className="hover:text-[#0EA5E9] transition font-medium">
              Contact
            </Link>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default ContactPage;
