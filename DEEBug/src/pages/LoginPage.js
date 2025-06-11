import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import '../styles/AuthenticationCSS.css';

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
      const response = await fetch("http://127.0.0.1:5000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        console.log(data.message);
    
        // ✅ Store session token & userId
        sessionStorage.setItem("authenticated", "true");
        sessionStorage.setItem("userId", data.userId);  
        sessionStorage.setItem("session_token", data.session_token);  // 🔥 Add This
    
        navigate("/projects");  
    } else {
        setError(data.error || "Invalid credentials, please try again.");
    }
    
    } catch (error) {
      console.error("Login Error:", error.message);
      setError("An error occurred during login. Please try again.");
    }
  };

  return (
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
  );
};

export default LoginPage;