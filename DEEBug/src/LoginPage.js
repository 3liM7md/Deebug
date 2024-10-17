import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginCheck, setLoginCheck } from "./App";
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
        setLoginCheck(true);
        const location = useLocation();
        const redirectTo = location.state?.from;
        navigate(redirectTo);
      } else {
        setError(data.error || "Invalid credentials, please try again.");
      }
    } catch (error) {
      console.error("Login Error:", error.message);
      setError("An error occurred during login. Please try again.");
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <label htmlFor="identifier">Email Address / Username:</label>
          <input
            type="text"
            id="identifier"
            name="identifier"
            value={formData.identifier}
            onChange={handleChange}
            style={styles.input}
            required
          />
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            style={styles.input}
            required
          />
        </div>
        <button type="submit" style={styles.button}>
          Log In
        </button>
        {error && <p style={styles.error}>{error}</p>} {/* Display errors */}
      </form>
      <p>
        Don't have an account?{" "}
        <button onClick={() => navigate("/signup")} style={styles.loginButton}>
          Sign Up
        </button>
      </p>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    fontFamily: "Arial, sans-serif",
  },
  form: {
    width: "300px",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
  },
  input: {
    padding: "10px",
    fontSize: "16px",
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  button: {
    padding: "10px",
    backgroundColor: "#9370DB",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  loginButton: {
    background: "none",
    border: "none",
    color: "#9370DB",
    textDecoration: "underline",
    cursor: "pointer",
  },
  error: {
    color: "red",
    marginTop: "10px",
  },
};

export default LoginPage;
