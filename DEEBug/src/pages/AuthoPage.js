import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";
import Footer from "../components/ui/Footer";

const AuthoPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { response, data } = await authService.register(formData);

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      navigate("/login");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleHome = () => navigate("/");
  const handleLogin = () => navigate("/login");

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
            onClick={handleHome}
            className="px-6 py-2 rounded-lg font-medium border border-[#003153] text-[#003153] hover:bg-[#003153] hover:text-white transition-all duration-200 shadow-sm hover:shadow-md hover:scale-[1.03]"
          >
            Home
          </button>
        </div>
      </header>

      {/* MAIN SIGN-UP CARD */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white/70 backdrop-blur-xl border border-[#B3CFE8] shadow-md rounded-2xl p-8 hover:shadow-xl transition-all duration-200">
            <h2 className="text-3xl font-extrabold text-[#003153] text-center mb-8">
              Create an Account
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-[#003153] mb-2"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#003153]/80 focus:border-[#003153] transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-[#003153] mb-2"
                >
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#003153]/80 focus:border-[#003153] transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-[#003153] mb-2"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#003153]/80 focus:border-[#003153] transition-all duration-200"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#003153] text-white py-2.5 px-4 rounded-lg font-medium hover:bg-[#014a80] hover:scale-[1.02] transition-all duration-200 shadow-md"
              >
                Sign Up
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-gray-600">
                Already have an account?{" "}
                <button
                  onClick={handleLogin}
                  className="text-[#003153] font-medium hover:underline"
                >
                  Log In
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* GLASS FOOTER */}
      <footer className="mt-auto py-6 backdrop-blur-xl bg-white/40 border-t border-[#AFC9DA] shadow-[0_-2px_8px_rgba(0,0,0,0.05)] text-center text-sm text-gray-600">
        <p>© 2025 DEEBug — Built at Dalhousie University</p>
      </footer>
    </div>
  );
};

export default AuthoPage;
