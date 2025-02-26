import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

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
        
      };


    return (
        <div className="auth-container">
            <div className="container">
                <form onSubmit={handleSubmit} className="form">
                <div className="input-group">
                    <label htmlFor="identifier">Enter your Email Address / Username:</label>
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