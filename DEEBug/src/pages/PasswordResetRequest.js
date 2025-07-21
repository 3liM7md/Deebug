import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from "sweetalert2";
import authService from '../services/authService';
import Footer from '../components/ui/Footer';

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
            const { response, data } = await authService.requestPasswordReset(formData.identifier);
    
            if (response.ok) {
                // If the email was sent successfully
                console.log("Password reset email sent successfully!");
                Swal.fire("Password reset email sent successfully!", "", "success");
            } else {
                // If there was an error (e.g., user not found)
                console.error("Error:", data.error);
                setError(data.error);
            }
        } catch (error) {
            // Handle network or other errors
            console.error("Failed to send password reset request:", error);
            setError("Failed to send password reset request. Please try again.");
        }
    };

    const handleHome = () => {
        navigate("/"); 
    };

    return (
        <div className="min-h-screen flex flex-col">
            <nav className="bg-[#003153] p-4 sticky z-20 top-0">
                <div className="container mx-auto flex justify-between items-center">
                    <div className="text-white text-2xl font-bold">DEEBug</div>
                    <div>
                        <button className="bg-[#E6ECF2] text-[#003153] px-3 py-1 rounded transition duration-200 font-bold hover:bg-[#E6F3FF]" onClick={handleHome}>Home</button>
                    </div>
                </div>
            </nav>
            
            <main className="flex-1 flex items-center justify-center px-4">
                <div className="w-full max-w-md">
                    <div className="bg-[#E6F3FF] border border-[#003153] rounded-md p-6 sm:p-8">
                        <h2 className="text-2xl font-bold text-[#003153] text-center mb-6">Reset Password</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label htmlFor="identifier" className="block text-sm font-medium text-[#003153] mb-2">Enter your Email Address:</label>
                                <input
                                    type="text"
                                    id="identifier"
                                    name="identifier"
                                    value={formData.identifier}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003153] focus:border-[#003153]"
                                    required
                                />
                            </div>
                            
                            <button type="submit" className="w-full bg-[#003153] text-white py-2 px-4 rounded-md hover:bg-[#004471] transition duration-200 font-medium">
                                Send Reset Email
                            </button>
                            {error && <p className="text-red-600 text-sm text-center mt-2">{error}</p>} 
                        </form>
                        
                        <div className="mt-6 text-center">
                            <p className="text-gray-600">
                                Go back to{" "}
                                <button onClick={() => navigate("/login")} className="text-[#003153] font-medium hover:underline">
                                    log in
                                </button>
                            </p>
                        </div>
                    </div>
                </div>
            </main>
            
            <Footer />
        </div>
    );
};

export default PasswordResetRequest;