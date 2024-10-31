import React from 'react'

const Header = () => {
    return (
        <>
                <nav className="bg-purple-700 p-4">
                <div className="container mx-auto flex justify-between items-center">
                    <div className="text-white text-2xl font-bold">DEEBug</div>
                    <ul className="flex space-x-5 text-white">
                        <li><a href="/projects" className="hover:text-gray-300">Home</a></li>
                        {/* <li><a href="/projects" className="hover:text-gray-300">Projects</a></li>  */}
                        <li><a href="/upload" className="hover:text-gray-300">Upload</a></li>
                        <li><a href="/visual" className="hover:text-gray-300">Visual</a></li>
                    </ul>
                </div>
                </nav>
        </>
    )
}


export default Header
