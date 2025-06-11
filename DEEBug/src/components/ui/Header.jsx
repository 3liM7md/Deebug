import React from 'react'
import '../../styles/header.css';

const Header = () => {
    return (
        <>
            <nav className="bg-purple-700 p-4 sticky z-20 top-0">
                <div className="container mx-auto flex justify-between items-center">
                    <div className="text-white text-2xl font-bold">DEEBug</div>
                    <ul className="flex space-x-5 text-white">
                        <li><a href="/projects" className="hover:text-gray-300">Home</a></li>
                        {/* <li><a href="/projects" className="hover:text-gray-300">Projects</a></li>  */}
                        <li><a href="/upload" className="hover:text-gray-300">Upload</a></li>
                        <li><a href="/visual" className="hover:text-gray-300">Visual</a></li>
                        <li><a href="/resources" className="hover:text-gray-300">Resources</a></li>
                        <li><a href="/logOut" id="logOut" className="hover:text-gray-300">Logout</a></li>
                    </ul>
                </div>
            </nav>
        </>
    )
}


export default Header
