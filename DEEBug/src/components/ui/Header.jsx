import React, { useContext, useState } from "react";
import "../../styles/header.css";
import { ChatContext } from "../editor/ChatContext";
import ReactMarkdown from "react-markdown";
import { useNavigate, Link } from "react-router-dom";

const Header = () => {
  const {
    chatbox,
    setChatbox,
    chatboxStatus,
    chatHistory,
    handleChatbox,
    resetChat,
    geminiLoading,
    isOpen,
    setIsOpen,
    selectedModel,
    setSelectedModel,
    availableModels,
  } = useContext(ChatContext);

  const navigate = useNavigate();

  // Separate state for profile dropdown vs mobile nav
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
            onClick={() => navigate("/projects")}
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
              <Link
                to="/documentation"
                className="hover:text-[#0EA5E9] transition"
              >
                Documentation
              </Link>
            </li>
            <li>
              <Link to="/resources" className="hover:text-[#0EA5E9] transition">
                Resources
              </Link>
            </li>
          </ul>

          {/* --- Right Side: Profile + Chat + Mobile Toggle --- */}
          <div className="flex items-center gap-3">
            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 p-2 rounded-md hover:bg-[#F1F5F9] transition"
              >
                <img
                  src="/user-icon.png"
                  alt="User"
                  className="h-8 w-8 rounded-full border border-[#94A3B8]"
                />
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

            {/* Chat Button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                setIsOpen(!isOpen);
              }}
              className="hidden sm:inline-flex bg-[#E0F2FE] text-[#0EA5E9] px-5 py-2.5 rounded-md font-semibold hover:bg-[#BAE6FD] transition border border-[#0EA5E9] shadow-sm"
            >
              Chat
            </button>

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

              {/* Mobile-only Chat button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setIsOpen(true);
                  setMobileNavOpen(false);
                }}
                className="mt-2 bg-[#E0F2FE] text-[#0EA5E9] px-4 py-2 rounded-md font-semibold hover:bg-[#BAE6FD] transition border border-[#0EA5E9] shadow-sm text-left"
              >
                Chat
              </button>
            </div>
          </div>
        )}
      </header>

      {/* --- CHATBOX DROPDOWN (unchanged) --- */}
      {isOpen && (
        <div className="fixed top-20 right-6 mt-2 w-96 bg-white shadow-lg rounded-lg z-50 p-4 border border-[#E2E8F0]">
          <h4 className="font-semibold mb-2 text-[#0F172A] text-lg">
            AI Assistant
          </h4>
          <div className="mb-3">
            <label className="block text-sm font-medium text-[#334155] mb-1">
              Select Model:
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full p-2 border border-[#E2E8F0] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/60"
            >
              {availableModels.length > 0 ? (
                availableModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))
              ) : (
                <option value="">Loading models...</option>
              )}
            </select>
          </div>
          <textarea
            className="w-full p-2 border border-[#E2E8F0] rounded focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/60"
            rows="3"
            value={chatbox}
            onChange={(e) => setChatbox(e.target.value)}
            placeholder="Type your query here..."
          />
          <div className="flex justify-between items-center mt-3">
            <div className="flex space-x-2">
              <button
                onClick={handleChatbox}
                className="bg-[#0EA5E9] hover:bg-[#0284C7] text-white px-4 py-1 rounded font-medium transition"
              >
                {geminiLoading ? "Sending..." : "Send"}
              </button>
              <button
                onClick={resetChat}
                className="bg-gray-200 hover:bg-gray-300 text-sm px-3 py-1 rounded text-gray-700 transition"
              >
                Reset
              </button>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="bg-gray-200 hover:bg-gray-300 text-sm px-3 py-1 rounded text-gray-700 transition"
            >
              Close
            </button>
          </div>
          {chatboxStatus && (
            <div className="text-sm mt-2 text-[#475569]">{chatboxStatus}</div>
          )}
          <div className="max-h-48 overflow-y-auto mt-3 text-sm">
            {[...chatHistory].reverse().map((msg, idx) => (
              <div key={idx} className="my-2">
                <strong
                  className={
                    msg.role === "user" ? "text-[#0EA5E9]" : "text-[#22C55E]"
                  }
                >
                  {msg.role === "user" ? "You" : "AI"}:
                </strong>
                <div className="mt-1 text-[#0F172A]">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
