import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const NewPassword = () => {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        newPassword: "",
        confirmPassword: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate if passwords match
        if (formData.newPassword !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        console.log("Password Reset Data Submitted:", formData);
        // Add logic to send new password to backend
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
