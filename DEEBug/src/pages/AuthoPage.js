import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from '../services/authService';
import Footer from '../components/ui/Footer';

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
    console.log("Form Data Submitted:", formData);

    try {
      const { response, data } = await authService.register(formData);

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      console.log(data.message);
      navigate("/login");
    } catch (error) {
      console.error("Registration Error:", error.message);
      alert(error.message); 
    }
  };

  const handleHome = () => {
    navigate("/"); 
  };

  const handleLogin = () => {
    navigate("/login"); 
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
            <h2 className="text-2xl font-bold text-[#003153] text-center mb-6">Sign Up</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#003153] mb-2">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003153] focus:border-[#003153]"
                  required
                />
              </div>
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-[#003153] mb-2">Username:</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003153] focus:border-[#003153]"
                  required
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-[#003153] mb-2">Password:</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003153] focus:border-[#003153]"
                  required
                />
              </div>
              <button type="submit" className="w-full bg-[#003153] text-white py-2 px-4 rounded-md hover:bg-[#004471] transition duration-200 font-medium">
                Sign Up
              </button>
            </form>
            
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Already have an account?{" "}
                <button onClick={handleLogin} className="text-[#003153] font-medium hover:underline">
                  Log In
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

export default AuthoPage;