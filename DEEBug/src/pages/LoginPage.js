import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import '../styles/AuthenticationCSS.css';
import authService from '../services/authService';
import Footer from '../components/ui/Footer';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    identifier: "", 
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Login Data Submitted:", formData);
    try {
      const { response, data } = await authService.login(formData);

      if (response.ok) {
        console.log(data.message);
        navigate("/projects");  
      } else {
        setError(data.error || "Invalid credentials, please try again.");
      }
    } catch (error) {
      console.error("Login Error:", error.message);
      setError("An error occurred during login. Please try again.");
    }
  };

  const handleHome = () => {
    navigate("/"); 
  };

  return (
    <>
      <nav className="bg-[#003153] p-2 fixed z-20 top-0 left-0 w-full">
          <div className="container mx-auto flex justify-between items-center">
              <div className="m-2 font-bold text-white text-2xl text-center">
                  <h1>DEEBug</h1>
              </div>

              <div className="m-2 button">
                  <button className="bg-[#E6ECF2] rounded-md p-0.5 px-4 font-bold text-[#003153] text-base border border-purple-950 hover:bg-[#A4B3F5] hover:text-[#f0e6ff] transition delay-050 duration-300 ease-in-out" onClick={handleHome}>Home</button>
              </div>
          </div>
      </nav>
      <div className="auth-container">
        <div className="container">
          <form onSubmit={handleSubmit} className="form">
            <div className="input-group">
              <label htmlFor="identifier">Email Address / Username:</label>
              <input
                type="text"
                id="identifier"
                name="identifier"
                value={formData.identifier}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor="password">Password:</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
            <button type="submit" className="button">
              Log In
            </button>
            {error && <p className="error">{error}</p>} 
          </form>
          <p>
            Don't have an account?{" "}
            <button onClick={() => navigate("/signup")} className="login-button">
              Sign Up
            </button>
          </p>
          <p>
            Forgot password?{" "}
            <button onClick={() => navigate("/reset-password-request")} className="login-button">
              Reset Password
            </button>
          </p>
        </div>
      </div>
      <div className="fixed bottom-0 w-full">
        <Footer />
      </div>
    </>
  );
};

export default LoginPage;