import React from 'react'
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const aboutText = "DEEBug is an AI-driven tool designed to evaluate machine learning models and enhance their performance by analyzing model outputs, identifying weaknesses, and providing targeted improvements. The goal is to make model refinement more efficient and data-driven, reducing the need for manual trial and error in machine learning development.";

const historyText = "DEEBug has been developed by talented students from Dalhousie University's Faculty of Computer Science across multiple development phases. The platform includes comprehensive functionality such as an online code editor for machine learning models, password reset features, custom callback functions, enhanced security with session tokens, Gemini AI chat integration, and multiple LLM support.";

const gettingStartedText = "Get started with DEEBug by creating an account and accessing the intuitive code editor. Choose from supervised and unsupervised learning model templates, upload your datasets, and leverage custom callback functions to gain deeper insights into your model's performance. Use the integrated Gemini AI chat for enhanced debugging assistance. You can select from different Large Language Models within the chatbox to discuss your model outputs.";
const temp_imgSRC = "https://upload.wikimedia.org/wikipedia/commons/b/b6/Image_created_with_a_mobile_phone.png";

const WelcomePage = () => {

    const navigate = useNavigate();  // Initialize useNavigate inside the component

    const redirectToLogin = () => {
        navigate("/login");  // Navigate to the login page
    };

    return (
        <div className="min-h-screen flex flex-col">
            <nav className="bg-[#003153] p-4 sticky z-20 top-0">
                <div className="container mx-auto flex justify-between items-center">
                    <div className="text-white text-2xl font-bold">DEEBug</div>
                    <div>
                        <button className="bg-[#E6ECF2] text-[#003153] px-3 py-1 rounded transition duration-200 font-bold hover:bg-[#E6F3FF]" onClick={redirectToLogin}>Login</button>
                    </div>
                </div>
            </nav>
            
            <div className="py-6">
                <div className="container mx-auto text-center">
                    <h1 className="text-[#003153] font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl">Welcome to DEEBug!</h1>
                </div>
            </div>
            
            <main className="flex-1 flex items-center">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 px-4 sm:px-6 lg:px-8 pt-0 pb-4 sm:pb-6 lg:pb-8 w-full h-full">
                    <div className="flex gap-4 sm:gap-6 lg:gap-8 flex-col h-full">
                        <div className="bg-[#E6F3FF] border border-[#003153] rounded-md flex-1 flex flex-col min-h-[200px]">
                            <p className="p-3 sm:p-4 text-lg sm:text-xl lg:text-2xl text-[#003153] font-bold flex justify-center border-b border-[#003153]">About DEEBug</p>
                            <p className="p-4 sm:p-5 lg:p-6 text-sm sm:text-base lg:text-lg text-gray-700 text-center flex-1 flex items-center justify-center">{aboutText}</p>
                        </div>

                        <div className="bg-[#E6F3FF] border border-[#003153] rounded-md flex-1 flex flex-col min-h-[200px]">
                            <p className="p-3 sm:p-4 text-lg sm:text-xl lg:text-2xl text-[#003153] font-bold flex justify-center border-b border-[#003153]">History Of DEEBug</p>
                            <p className="p-4 sm:p-5 lg:p-6 text-sm sm:text-base lg:text-lg text-gray-700 text-center flex-1 flex items-center justify-center">{historyText}</p>
                        </div>

                        <div className="bg-[#E6F3FF] border border-[#003153] rounded-md flex-1 flex flex-col min-h-[200px]">
                            <p className="p-3 sm:p-4 text-lg sm:text-xl lg:text-2xl text-[#003153] font-bold flex justify-center border-b border-[#003153]">Getting Started</p>
                            <p className="p-4 sm:p-5 lg:p-6 text-sm sm:text-base lg:text-lg text-gray-700 text-center flex-1 flex items-center justify-center">{gettingStartedText}</p>
                        </div>
                    </div>
                    

                    <div className="gap-4 p-3 sm:p-4 bg-[#E6F3FF] border border-[#003153] rounded-md h-full flex flex-col min-h-[400px] lg:min-h-[600px]">
                        <p className="p-3 sm:p-4 text-lg sm:text-xl lg:text-2xl text-[#003153] font-bold flex justify-center border-b border-[#003153]">Images</p>
                        <div className="flex flex-col sm:flex-row lg:flex-col gap-4 sm:gap-6 lg:gap-8 flex-1 items-center justify-center">
                            <img src={temp_imgSRC} className="rounded-lg border border-gray-300 w-48 sm:w-56 lg:w-72" alt="Description"/>
                            <img src={temp_imgSRC} className="rounded-lg border border-gray-300 w-48 sm:w-56 lg:w-72" alt="Description"/>
                            <img src={temp_imgSRC} className="rounded-lg border border-gray-300 w-48 sm:w-56 lg:w-72" alt="Description"/>
                        </div>
                    </div>
                </div>
            </main> 
            <footer className="bg-[#003153] p-2 text-center mt-auto">
                <p className="p-2 text-white text-l">© 2025 DEEBug. All rights reserved.</p>
            </footer>
        </div>
    )
}

export default WelcomePage
