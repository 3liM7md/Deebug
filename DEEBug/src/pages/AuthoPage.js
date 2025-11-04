import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";

const AuthoPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
  });

  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { response, data } = await authService.register(formData);
      if (!response.ok) throw new Error(data.error || "Registration failed");
      navigate("/login");
    } catch (error) {
      alert(error.message);
    }
  };

  // ✅ Check login status and navigate appropriately
  const handleCodeEditorClick = () => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      navigate("/codebase");
    } else {
      navigate("/login");
    }
  };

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
              {/* Brand Name */}
              <span className="text-2xl font-extrabold text-[#0EA5E9] tracking-wide">
                DEEBug
              </span>
              {/* Tagline */}
              <span className="text-sm text-[#334155] font-medium">
                <strong>D</strong>etect.<strong>E</strong>xplain.<strong>E</strong>nhance.<strong>B</strong>ug
              </span>
            </div>
          </div>

          {/* Center Nav */}
          <nav className="hidden md:flex items-center gap-10 text-lg font-semibold text-[#334155]">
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
              className="text-[#0F172A] font-semibold text-base hover:text-[#0284C7] transition"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="border border-[#0EA5E9] text-[#0EA5E9] text-base px-5 py-2.5 rounded-md font-semibold hover:bg-[#E0F2FE] transition"
            >
              Sign up
            </button>
          </div>
        </div>
      </header>


      {/* MAIN SIGN-UP CARD */}
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-10">
          <h2 className="text-3xl font-extrabold text-[#0F172A] text-center mb-8">
            Create your DEE­Bug account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-base font-medium text-[#0F172A] mb-2"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-[#E2E8F0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/80 focus:border-[#0EA5E9] transition"
                required
              />
            </div>

            <div>
              <label
                htmlFor="username"
                className="block text-base font-medium text-[#0F172A] mb-2"
              >
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-[#E2E8F0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/80 focus:border-[#0EA5E9] transition"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-base font-medium text-[#0F172A] mb-2"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-[#E2E8F0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/80 focus:border-[#0EA5E9] transition"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#0EA5E9] text-white py-2.5 rounded-md font-semibold hover:bg-[#0284C7] transition disabled:opacity-80"
            >
              Sign Up
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-[#334155]">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-[#0EA5E9] font-medium hover:underline"
              >
                Log In
              </button>
            </p>
          </div>
        </div>
      </main>

      {/* FOOTER (Unified Design) */}
      <footer className="bg-[#F1F5F9] border-t border-[#E2E8F0] py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-6 gap-4 text-[#475569] text-base font-[Manrope]">
          <p className="font-medium">
            © {currentYear} DEE­Bug™. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-8">
            {["Privacy", "Terms", "Security", "Docs", "GitHub", "Contact"].map(
              (link) => (
                <a
                  key={link}
                  href="#"
                  className="hover:text-[#0EA5E9] transition-colors duration-150 font-medium"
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

export default AuthoPage;
