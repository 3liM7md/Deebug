import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import authService from '../services/authService';

const NewPassword = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        newPassword: "",
        confirmPassword: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    // Extract the session_token from the URL query parameters
    const queryParams = new URLSearchParams(location.search);
    const session_token = queryParams.get('session_token'); // Get the session_token

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate if passwords match
        if (formData.newPassword !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        console.log("Password Reset Data Submitted:", formData);
        
        // Logic to send new password to backend
        try {
            const { response, data } = await authService.resetPassword(session_token, formData.newPassword);

            if (response.ok) {
                // If the password was updated successfully
                console.log("Password successfully updated!");
                Swal.fire("Password successfully updated!", "", "success");
                navigate("/login"); // Redirect to the login page
            } else {
                // If there was an error (e.g., invalid session token)
                console.error("Error:", data.error);
                setError(data.error);
            }
        } catch (error) {
            // Handle network or other errors
            console.error("Failed to reset password:", error);
            setError("Failed to reset password. Please try again.");
        }
    };

    return (
        <div className="auth-container">
            <div className="container">
                <form onSubmit={handleSubmit} className="form">
                    <div className="input-group">
                        <label htmlFor="newPassword">New Password:</label>
                        <input
                            type="password"
                            id="newPassword"
                            name="newPassword"
                            value={formData.newPassword}
                            onChange={handleChange}
                            className="input"
                            required
                        />
                    </div>
                    <div className="input-group">
                        <label htmlFor="confirmPassword">Confirm Password:</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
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
                <p className="my-2">
                    Go back to
                    <button onClick={() => navigate("/login")} className="login-button ml-1">
                        Log In
                    </button>
                </p>
            </div>
        </div>
    );
};

export default NewPassword;
