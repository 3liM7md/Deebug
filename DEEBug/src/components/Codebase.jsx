import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Codebase = () => {
    const [codebases, setCodebases] = useState([]);
    const [counter, setCounter] = useState(1);
    const [loading, setLoading] = useState(true);
    const userId = 3;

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

            <div className="flex flex-wrap mt-4 ml-3 space-x-4">
            {codebases.map((codebase) => (
                    <div 
                        key={codebase.id} 
                        className="bg-slate-100 p-4 shadow-lg rounded-lg mb-3"
                    >
                        {codebase.isEditing ? (
                            <input 
                                type="text" 
                                value={codebase.name} 
                                onChange={(e) => NameChange(codebase.id, e.target.value)}
                                className="p-2 border rounded-lg w-full mb-2"
                            />
                        ) : (
                            <h3 className="text-lg font-bold">{codebase.name}</h3>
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
