import React, { useState } from "react";
import { use } from "react";
import { useNavigate, Link } from "react-router-dom";

const ContactPage = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const [form, setForm] = useState({name: "", email: "", subject: "", message: ""});
  const [status, setStatus] = useState("");

  const handleChange = (e) => {
    setForm({...form, [e.target.name]: e.target.value});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus("Sending...");
    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    .then((r) => {
        if (!r.ok) throw new Error("Network error");
        return r.json();
      })
      .then(() => {
        setStatus("Message sent — thank you!");
        setForm({ name: "", email: "", subject: "", message: "" });
      })
      .catch(() => setStatus("Failed to send. Try again later."));
  };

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
      <main className="flex-1 px-6 py-16 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <section>
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#0F172A] mb-4">
              Contact Us
            </h1>
            <p className="text-lg text-[#475569] leading-relaxed mb-6">
              We're here to help. If you have any questions, requests, or feedback,
              feel free to reach out — we'll get back to you as soon as possible.
            </p>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm space-y-4">
              <div>
                <p className="text-[#0F172A] text-base font-medium">Support</p>
                <p className="text-[#475569] text-sm">support@deebug.ai</p>
              </div>

              <div>
                <p className="text-[#0F172A] text-base font-medium">Business</p>
                <p className="text-[#475569] text-sm">partnerships@deebug.ai</p>
              </div>

              <div>
                <p className="text-[#0F172A] text-base font-medium">Feedback</p>
                <p className="text-[#475569] text-sm">We welcome suggestions to improve DEEBug.</p>
              </div>
            </div>
          </section>

          <section>
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-[#0F172A]">Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="mt-2 block w-full rounded-md border border-[#E2E8F0] px-3 py-2 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#A0E7FF]"
                  placeholder="Your name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A]">Email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className="mt-2 block w-full rounded-md border border-[#E2E8F0] px-3 py-2 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#A0E7FF]"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A]">Subject</label>
                <input
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  className="mt-2 block w-full rounded-md border border-[#E2E8F0] px-3 py-2 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#A0E7FF]"
                  placeholder="Subject"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A]">Message</label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={6}
                  className="mt-2 block w-full rounded-md border border-[#E2E8F0] px-3 py-2 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#A0E7FF]"
                  placeholder="How can we help?"
                  required
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-semibold px-4 py-2 rounded-md transition"
                >
                  Send Message
                </button>

                <span className="text-sm text-[#475569]">{status}</span>
              </div>
            </form>
          </section>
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
