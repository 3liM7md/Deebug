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
  const [menuOpen, setMenuOpen] = useState(false);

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

          {/* --- Middle Navigation --- */}
          <ul className="hidden md:flex items-center gap-8 text-[#334155] text-lg font-semibold">
            <li>
              <Link to="/projects" className="hover:text-[#0EA5E9] transition">
                Projects
              </Link>
            </li>
            <li>
              <Link to="/documentation" className="hover:text-[#0EA5E9] transition">
                Documentation
              </Link>
            </li>
            <li>
              <Link to="/resources" className="hover:text-[#0EA5E9] transition">
                Resources
              </Link>
            </li>
          </ul>

          {/* --- Right Side: Profile + Chat --- */}
          <div className="flex items-center gap-4">

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 p-2 rounded-md hover:bg-[#F1F5F9] transition"
              >
                <img
                  src="/user-icon.png"
                  alt="User"
                  className="h-8 w-8 rounded-full border border-[#94A3B8]"
                />
                <span className="text-[#334155] text-sm">▼</span>
              </button>

              {/* Dropdown */}
              {menuOpen && (
                <div className="absolute right-0 mt-2 bg-white border border-[#E2E8F0] rounded-md shadow-lg w-40 text-sm z-50">
                  <Link
                    to="/profile"
                    className="block px-4 py-2 hover:bg-[#F1F5F9] text-[#334155]"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/logout"
                    className="block px-4 py-2 hover:bg-[#F1F5F9] text-[#DC2626] font-medium"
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
              className="bg-[#E0F2FE] text-[#0EA5E9] px-5 py-2.5 rounded-md font-semibold hover:bg-[#BAE6FD] transition border border-[#0EA5E9] shadow-sm"
            >
              Chat
            </button>

          </div>
        </div>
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
