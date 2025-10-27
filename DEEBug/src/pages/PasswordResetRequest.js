import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import authService from "../services/authService";
import Footer from "../components/ui/Footer";

const PasswordResetRequest = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    identifier: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { response, data } = await authService.requestPasswordReset(
        formData.identifier
      );

      if (response.ok) {
        Swal.fire(
          "Password reset email sent successfully!",
          "",
          "success"
        );
        setFormData({ identifier: "" });
        setError("");
      } else {
        setError(data.error || "User not found. Please try again.");
      }
    } catch (error) {
      setError("Failed to send password reset request. Please try again.");
    }
  };

  const handleHome = () => navigate("/");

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

      {/* MAIN FORM CARD */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white/70 backdrop-blur-xl border border-[#B3CFE8] shadow-md rounded-2xl p-8 hover:shadow-xl transition-all duration-200">
            <h2 className="text-3xl font-extrabold text-[#003153] text-center mb-8">
              Reset Password
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="identifier"
                  className="block text-sm font-medium text-[#003153] mb-2"
                >
                  Enter your Email Address
                </label>
                <input
                  type="text"
                  id="identifier"
                  name="identifier"
                  value={formData.identifier}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#003153]/80 focus:border-[#003153] transition-all duration-200"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#003153] text-white py-2.5 px-4 rounded-lg font-medium hover:bg-[#014a80] hover:scale-[1.02] transition-all duration-200 shadow-md"
              >
                Send Reset Email
              </button>

              {error && (
                <p className="text-red-600 text-sm text-center mt-3">{error}</p>
              )}
            </form>

            <div className="mt-8 text-center">
              <p className="text-gray-600">
                Go back to{" "}
                <button
                  onClick={() => navigate("/login")}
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

export default PasswordResetRequest;
