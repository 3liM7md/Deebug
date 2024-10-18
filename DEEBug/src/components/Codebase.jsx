"use client";
import { cn } from "../utils/util";
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Codebase = () => {
    const [codebases, setCodebases] = useState([]);
    const [counter, setCounter] = useState(1);
    const [loading, setLoading] = useState(true);
    const userId = 1;

    useEffect(() => {
        const fetchCodebases = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/get_codebases_for_user/${userId}`);

                const formattedCodebases = response.data.map((codebase) => ({
                    id: codebase.codebaseId,
                    name: `Codebase #${codebase.codebaseId}`,
                    isEditing: false,
                    userId: codebase.userId
                }));                
                setCodebases(formattedCodebases);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching codebases:", error);
                setLoading(false);
            }
        };

        fetchCodebases();
    }, [userId]);

    if (loading) {
        return <p>Loading codebases...</p>;
    }

    const AddCodebase = () => {
        const newCodebase = {
            id: Date.now(),
            name: `Codebase #${counter}`,
            isEditing: false,
        };
        setCodebases([...codebases, newCodebase]);
        setCounter(counter + 1);
    };

    const DeleteCodebase = (id) => {
        const updatedCodebases = codebases.filter((codebase) => codebase.id !== id);
        setCodebases(updatedCodebases);
    };

    const ToggleEdit = (id) => {
        const updatedCodebases = codebases.map((codebase) => {
            if (codebase.id === id) {
                return { ...codebase, isEditing: !codebase.isEditing };
            }
            return codebase;
        });
        setCodebases(updatedCodebases);
    };

    const NameChange = (id, newName) => {
        const updatedCodebases = codebases.map((codebase) => {
            if (codebase.id === id) {
                return { ...codebase, name: newName };
            }
            return codebase;
        });
        setCodebases(updatedCodebases);
    };

    return (
        <>
            <div>
                <button 
                    className="bg-slate-300 p-2 rounded-xl hover:bg-slate-500 mt-3 ml-3 font-bold" 
                    onClick={AddCodebase}
                >
                    Add New Codebase
                </button>
            </div>

            <div className="flex flex-wrap mt-4 ml-24 space-x-6">
            {codebases.map((codebase) => (
                    <div 
                        key={codebase.id} 
                        className="bg-purple-400 p-4 shadow-lg rounded-lg mb-3"
                    >
                        {codebase.isEditing ? (
                            <input 
                                type="text" 
                                value={codebase.name} 
                                onChange={(e) => NameChange(codebase.id, e.target.value)}
                                className="p-2 border rounded-lg w-full mb-2"
                            />
                        ) : (
                            <div className="max-w-full w-full group/card">
                                <div
                                className={cn(
                                    " cursor-pointer overflow-hidden relative card h-72 rounded-md shadow-xl  max-w-60 mx-auto backgroundImage flex flex-col justify-between p-4",
                                    "bg-[url(https://images.unsplash.com/photo-1544077960-604201fe74bc?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1651&q=80)] bg-cover"
                                )}
                                >
                                <div className="absolute w-full h-full top-0 left-0 transition duration-300 group-hover/card:bg-black opacity-60"></div>
                                <div className="flex flex-row items-center space-x-4 z-10">
                                    <div className="flex flex-col">
                                    <p className="font-normal text-base text-gray-50 relative z-10">
                                        User Name
                                    </p>
                                    </div>
                                </div>
                                <div className="text content">
                                    <h1 className="font-bold text-xl md:text-2xl text-gray-50 relative z-10">
                                    {codebase.name}
                                    </h1>
                                    <p className="font-normal text-sm text-gray-50 relative z-10 my-4">
                                    Card with Author avatar, complete name and time to read - most
                                    suitable for blogs.
                                    </p>
                                </div>
                                </div>
                            </div>
                        )}
                        
                        <div className="flex space-x-2 mt-2">
                            <button 
                                className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-700"
                                onClick={() => DeleteCodebase(codebase.id)}
                            >
                                Delete
                            </button>

                            <button 
                                className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700"
                                onClick={() => ToggleEdit(codebase.id)}
                            >
                                {codebase.isEditing ? 'Save' : 'Edit'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
};

export default Codebase;
