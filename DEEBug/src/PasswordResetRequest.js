import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from "sweetalert2";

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
        console.log("Login Data Submitted:", formData);

        try {
            // Call the backend API to request a password reset
            const response = await fetch('http://localhost:5000/request-password-reset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: formData.identifier }), // Send the email from formData
            });
    
            const result = await response.json();
    
            if (response.ok) {
                // If the email was sent successfully
                console.log("Password reset email sent successfully!");
                Swal.fire("Password reset email sent successfully!", "", "success");
            } else {
                // If there was an error (e.g., user not found)
                console.error("Error:", result.error);
                setError(result.error);
            }
        } catch (error) {
            // Handle network or other errors
            console.error("Failed to send password reset request:", error);
            setError("Failed to send password reset request. Please try again.");
        }
        
      };


    return (
        <div className="auth-container">
            <div className="container">
                <form onSubmit={handleSubmit} className="form">
                <div className="input-group">
                    <label htmlFor="identifier">Enter your Email Address:</label>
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
                
                <button type="submit" className="button">
                    Send
                </button>
                {error && <p className="error">{error}</p>} 
                </form>
                <p className='my-2'>
                    Go back to
                    <button onClick={() => navigate("/login")} className="login-button ml-1">
                        log in
                    </button>
                </p>
            </div>
        </div>
    );
};

export default PasswordResetRequest;