import React from 'react'
import '../../styles/header.css';
import { ChatContext } from '../editor/ChatContext';
import { useContext } from 'react';
import ReactMarkdown from 'react-markdown';

const Header = () => {
    const {
        chatbox, setChatbox, chatboxStatus,
        chatHistory, handleChatbox, resetChat,
        geminiLoading, isOpen, setIsOpen,
        selectedModel, setSelectedModel, availableModels
    } = useContext(ChatContext);

    return (
        <>
            <nav className="bg-[#003153] p-4 sticky z-20 top-0">
                <div className="container mx-auto flex justify-between items-center">
                    <div className="text-white text-2xl font-bold">DEEBug</div>
                    <ul className="flex space-x-5 text-white">
                        <li><a href="/projects" className="hover:text-gray-300">Home</a></li>
                        {/* <li><a href="/projects" className="hover:text-gray-300">Projects</a></li>  */}
                        <li><a href="/upload" className="hover:text-gray-300">Upload</a></li>
                        <li><a href="/visual" className="hover:text-gray-300">Visual</a></li>
                        <li><a href="/resources" className="hover:text-gray-300">Resources</a></li>
                        <li><a href="/logOut" id="logOut" className="hover:text-gray-300">Logout</a></li>  {/* go to style folder to change color  */}
                        <li>
                            <a onClick={(e) => { 
                                                    e.preventDefault();
                                                    setIsOpen(!isOpen);
                                                 }}
                                href="#" className="hover:text-black-300 bg-[#E6ECF2] text-[#003153] px-3 py-1 rounded transition duration-200 font-bold hover:bg-[#E6F3FF]">
                                Chat
                            </a>
                        </li>
                    </ul>
                </div>
            </nav>

            {isOpen && (
                <div className="fixed top-16 right-6 mt-2 w-96 bg-white shadow-lg rounded-lg z-50 p-4 border border-white">
                    <h4 className="font-semibold mb-2 text-[#003153]">AI Assistant</h4>
                    
                    <div className="mb-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Model:</label>
                        <select
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            className="w-full p-2 border rounded text-sm"
                        >
                            {availableModels.length > 0 ? (
                                availableModels.map((model) => (
                                    <option key={model.id} value={model.id}>
                                        {model.name}
                                    </option>
                                ))
                            ) : (
                                <option value="">Loading models...</option>
                            )}
                        </select>
                    </div>
                    
                    <textarea
                        className="w-full p-2 border rounded"
                        rows="3"
                        value={chatbox}
                        onChange={(e) => setChatbox(e.target.value)}
                        placeholder="Type your query here..."
                    />
                    
                    <div className="flex justify-between items-center mt-2">
                        <div className="flex space-x-2">
                            <button
                                onClick={handleChatbox}
                                className="bg-[#003153] hover:bg-[#a4b1c0] hover:text-black text-white px-4 py-1 rounded"
                            >
                                {geminiLoading ? "Sending..." : "Send"}
                            </button>
                            <button
                                onClick={resetChat}
                                className="bg-gray-200 hover:bg-gray-300 text-sm px-3 py-1 rounded text-gray-700"
                            >
                                Reset
                            </button>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="bg-gray-200 hover:bg-gray-300 text-sm px-3 py-1 rounded text-gray-700"
                        >
                            Close
                        </button>
                    </div>

                    {chatboxStatus && <div className="text-sm mt-1 text-gray-500">{chatboxStatus}</div>}
                    <div className="max-h-48 overflow-y-auto mt-3 text-sm">
                        {[...chatHistory].reverse().map((msg, idx) => (
                            <div key={idx} className="my-1">
                                <strong className={msg.role === 'user' ? 'text-blue-600' : 'text-green-700'}>
                                    {msg.role === 'user' ? 'You' : 'AI'}:
                                </strong> 
                                <div className="mt-1 text-black">
                                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    )
}

export default Header