import React from 'react'
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const temp_text = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";
const temp_imgSRC = "https://upload.wikimedia.org/wikipedia/commons/b/b6/Image_created_with_a_mobile_phone.png";

const WelcomePage = () => {

    const navigate = useNavigate();  // Initialize useNavigate inside the component

    const redirectToLogin = () => {
        navigate("/login");  // Navigate to the login page
    };

    return (
        <div className="min-h-screen flex flex-col">
            <nav className="bg-[#003153]">
                <div className="flex flex-col sm:flex-row justify-between items-center px-4 sm:px-8 py-4 gap-4 sm:gap-0">
                    <div className="font-bold text-white text-xl sm:text-2xl text-center order-1 sm:order-1">
                        <h1>DEEBug</h1>
                    </div>
                    <div className="bg-[#003153] p-2 sm:p-5 order-2 sm:order-2">
                        <h1 className="text-white font-bold text-center text-2xl sm:text-3xl md:text-4xl lg:text-5xl">Welcome to DEEBug!</h1>
                    </div>
                    <div className="order-3 sm:order-3">
                        <button className="bg-[#E6ECF2] rounded-md p-2 px-4 font-bold text-[#003153] text-sm sm:text-base border border-[#003153] hover:bg-[#E6F3FF] transition delay-050 duration-300 ease-in-out" onClick={redirectToLogin}>Login</button>
                    </div>
                </div>
            </nav>
            
            <main className="flex-1 flex items-center">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 p-4 sm:p-6 lg:p-8 w-full h-full">
                    <div className="flex gap-4 sm:gap-6 lg:gap-8 flex-col h-full">
                        <div className="bg-[#E6F3FF] border border-[#003153] rounded-md flex-1 flex flex-col min-h-[200px]">
                            <p className="p-3 sm:p-4 text-lg sm:text-xl lg:text-2xl text-[#003153] font-bold flex justify-center border-b border-[#003153]">About DEEBug</p>
                            <p className="p-4 sm:p-5 lg:p-6 text-sm sm:text-base lg:text-lg text-gray-700 text-center flex-1 flex items-center justify-center">{temp_text}</p>
                        </div>

                        <div className="bg-[#E6F3FF] border border-[#003153] rounded-md flex-1 flex flex-col min-h-[200px]">
                            <p className="p-3 sm:p-4 text-lg sm:text-xl lg:text-2xl text-[#003153] font-bold flex justify-center border-b border-[#003153]">History Of DEEBug</p>
                            <p className="p-4 sm:p-5 lg:p-6 text-sm sm:text-base lg:text-lg text-gray-700 text-center flex-1 flex items-center justify-center">{temp_text}</p>
                        </div>

                        <div className="bg-[#E6F3FF] border border-[#003153] rounded-md flex-1 flex flex-col min-h-[200px]">
                            <p className="p-3 sm:p-4 text-lg sm:text-xl lg:text-2xl text-[#003153] font-bold flex justify-center border-b border-[#003153]">Getting Started</p>
                            <p className="p-4 sm:p-5 lg:p-6 text-sm sm:text-base lg:text-lg text-gray-700 text-center flex-1 flex items-center justify-center">{temp_text}</p>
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
