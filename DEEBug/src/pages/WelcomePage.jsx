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
        <>
            <nav className="bg-purple-700 ">
                <div className="flex justify-between items-center">
                    <div className="m-2 font-bold text-white text-2xl text-center">
                        <h1>DEEBug</h1>
                    </div>

                    <div className="m-2 button">
                        <button className="bg-fuchsia-600 rounded-md p-2 px-4 font-bold text-white text-base border border-purple-950 hover:bg-purple-950 transition delay-050 duration-300 ease-in-out" onClick={redirectToLogin}>Login</button>
                    </div>
                </div>
            </nav>
            <body>
                <div className="bg-gradient-to-r from-purple-400 to-purple-900 p-5">
                    <h1 className="text-white font-bold flex justify-center text-8xl ">Welcome to DEEBug!</h1>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4">
                    <div className="flex gap-3 flex-col">
                        <div className="bg-gray-400 rounded-md transition delay-050 duration-300 ease-in-out hover:-translate-y-1 hover:scale-102 hover:shadow-lg">
                            <p className="p-2 text-xl text-white font-bold flex justify-center">About DEEBug</p>
                            <p className="p-3 text-white text-center">{temp_text}</p>
                        </div>

                        <div className="bg-gray-400 rounded-md transition delay-050 duration-300 ease-in-out hover:-translate-y-1 hover:scale-102 hover:shadow-lg">
                            <p className="p-2 text-xl text-white font-bold flex justify-center">History Of DEEBug</p>
                            <p className="p-3 text-white text-center">{temp_text}</p>
                        </div>

                        <div className="bg-gray-400 rounded-md transition delay-050 duration-300 ease-in-out hover:-translate-y-1 hover:scale-102 hover:shadow-lg">
                            <p className="p-2 text-xl text-white font-bold flex justify-center">Getting Started</p>
                            <p className="p-3 text-white text-center">{temp_text}</p>
                        </div>
                    </div>
                    

                    <div className="gap-4 p-4  bg-gray-400 col-span-1 rounded-md transition delay-050 duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg ">
                        <p className=" text-xl text-white font-bold flex justify-center">Images</p>
                        <div className="flex flex-col gap-4">
                            <img src={temp_imgSRC} className="rounded-lg " alt="Description" width="200"/>
                            <img src={temp_imgSRC} className="rounded-lg" alt="Description" width="200"/>
                            <img src={temp_imgSRC} className="rounded-lg" alt="Description" width="200"/>
                        </div>
                    </div>
                </div>
            </body>
            <footer>
                <div className="bg-purple-700 p-2 text-center">
                    <p className="p-2 text-white text-l">© 2025 DEEBug. All rights reserved.</p>
                </div>
            </footer>
            
        </>
    )
}

export default WelcomePage
