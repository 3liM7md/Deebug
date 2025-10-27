import React from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, History, Rocket } from "lucide-react"; // run: npm install lucide-react if needed

const aboutText =
  "DEEBug is an AI-driven tool designed to evaluate machine learning models and enhance their performance by analyzing model outputs, identifying weaknesses, and providing targeted improvements.";

const historyText =
  "Developed across multiple co-op terms at Dalhousie University's Faculty of Computer Science, DEEBug has evolved into a secure, collaborative ML development environment with integrated chat-powered debugging and flexible LLM support.";

const gettingStartedText =
  "Sign up to access the live code editor, upload datasets, run models, and use AI-driven callbacks to analyze performance. Chat with Gemini or other LLMs for guided debugging and insights.";

const WelcomePage = () => {
  const navigate = useNavigate();
  const redirectToLogin = () => navigate("/login");

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#eef6fb] to-[#cfe4f5] text-gray-800">

      {/* GLASS HEADER */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/50 border-b border-[#AFC9DA] shadow-[0_2px_10px_rgba(0,0,0,0.08)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">

            <h1
            onClick={() => navigate("/")}
            className="text-2xl font-semibold text-[#003153] tracking-wide cursor-pointer hover:opacity-80 transition"
            >
            DEEBug
            </h1>

            <button
            onClick={redirectToLogin}
            className="px-6 py-2 rounded-lg font-medium border border-[#003153] text-[#003153] hover:bg-[#003153] hover:text-white transition-all duration-200 shadow-sm hover:shadow-md hover:scale-[1.03]"
            >
            Login / Register
            </button>

        </div>
      </header>


      {/* HERO */}
      <section className="text-center py-16 px-6">
        <h1 className="text-4xl sm:text-6xl font-extrabold text-[#003153] leading-tight">
          Debug Smarter. Build Faster.
        </h1>
        <p className="mt-4 text-gray-600 max-w-2xl mx-auto text-lg sm:text-xl">
          AI-assisted machine learning development — analyze, refine, and optimize your models in one platform.
        </p>

        <button
          className="mt-8 px-10 py-3 text-lg bg-[#003153] text-white rounded-xl shadow-md hover:bg-[#014a80] hover:scale-[1.03] transition-all duration-200"
          onClick={redirectToLogin}
        >
          Get Started
        </button>
      </section>

      {/* INFO CARDS */}
      <main className="max-w-6xl mx-auto px-6 pb-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <SectionCard title="About DEEBug" text={aboutText} icon={<Sparkles className="w-8 h-8 text-[#003153]" />} />
        <SectionCard title="History" text={historyText} icon={<History className="w-8 h-8 text-[#003153]" />} />
        <SectionCard title="Getting Started" text={gettingStartedText} icon={<Rocket className="w-8 h-8 text-[#003153]" />} />
      </main>

      {/* GLASS FOOTER */}
      <footer className="mt-auto py-6 backdrop-blur-xl bg-white/40 border-t border-[#AFC9DA] shadow-[0_-2px_8px_rgba(0,0,0,0.05)] text-center text-sm text-gray-600">
        <p>© 2025 DEEBug — Built at Dalhousie University</p>
      </footer>
    </div>
  );
};

const SectionCard = ({ title, text, icon }) => (
  <div className="bg-white/80 backdrop-blur-xl border border-[#B3CFE8] shadow-sm rounded-2xl p-6 text-center hover:shadow-xl hover:scale-[1.02] transition-all duration-200">
    <div className="flex justify-center mb-3">{icon}</div>
    <h2 className="text-[#003153] text-xl font-semibold mb-2">{title}</h2>
    <p className="text-gray-700 text-sm leading-relaxed">{text}</p>
  </div>
);

export default WelcomePage;
