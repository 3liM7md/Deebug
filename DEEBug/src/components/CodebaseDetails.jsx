// CodebaseDetails.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from "sweetalert2";

const CodebaseDetails = () => {
    const { codebaseId } = useParams();
    const [codebaseDetails, setCodebaseDetails] = useState(null);
    const [formData, setFormData] = useState({ title: "", description: "", modelType: "", modelType: "" });

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value })
        console.log(formData)
    }


    const changeCodebaseDetails = async (e) => {
        e.preventDefault()
        Swal.fire("Codebase Details Updated!", "", "success");

        try {
            const response = await axios.post('/api/change_codebase_details', { ...formData, codebase_id: codebaseId })
        } catch (error) {
            console.error("Error modifying codebase details:", error);
        }
    }

    useEffect(() => {
        const fetchCodebaseDetails = async () => {
            try {
                const response = await axios.get(`/api/get_codebase/${codebaseId}`);
                setCodebaseDetails(response.data);
                setFormData({ title: response.data.codebase_name, description: response.data.codebase_desc })
            } catch (error) {
                console.error("Error fetching codebase details:", error);
            }
        };
        fetchCodebaseDetails();
    }, [codebaseId]);

    if (!codebaseDetails) {
        return <p>Loading details...</p>;
    }

    return (
        <div className="container mx-auto m-4 p-6 rounded-md shadow-md bg-gray-100">

            <div className='bg-white shadow-lg p-6 m-6 rounded-xl h-26 flex  justify-center items-center p-6'>
                <h2 className="text-4xl font-extrabold text-gray-800 text-center">Codebase Details</h2>
            </div>

            <div className='grid grid-cols-2 grid-rows-1 gap-6 p-6 bg-gray-100'>

                <div className='bg-white shadow-lg rounded-xl row-span-1 p-6'>
                    <form className='space-y-4'>
                        <div className='flex flex-col'>
                            <label className='text-lg font-semibold text-gray-700' htmlFor="title">Title</label>
                            <input name='title' className='border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500' type="text" id="title" defaultValue={codebaseDetails.codebase_name} onChange={handleChange} />
                        </div>

                        <div className='flex flex-col'>
                            <label className='text-lg font-semibold text-gray-700' htmlFor="description">Description</label>
                            <textarea name='description' className='border border-gray-300 rounded-lg p-2 w-full h-32 resize-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500' id="description" defaultValue={codebaseDetails.codebase_desc} onChange={handleChange} />
                        </div>

                        <div className='flex flex-col'>
                            <select name='modelType' onChange={handleChange} style={{ width: "100%", padding: "10px", marginBottom: "30px", borderRadius: "5px", border: "1px solid #ccc" }}>
                                
                                
                                {codebaseDetails.modelType == "Unsupervised"? 
                                <>
                                    <option value="Unsupervised">Unsupervised</option>
                                    <option value="Supervised">Supervised</option>
                                </>
                                :
                                <>
                                    <option value="Supervised">Supervised</option>
                                    <option value="Unsupervised">Unsupervised</option>
                                </> 
                                
                                }
                            </select>
                        </div>

                        <input onClick={changeCodebaseDetails} className='w-full text-white font-semibold rounded-lg py-2 bg-purple-600 hover:bg-purple-500 transition-all duration-300 cursor-pointer' type="submit" value="Submit Changes" />
                    </form>
                </div>

                <div className='bg-white shadow-lg rounded-xl p-6'>
                    <div className="space-y-3">
                        <p className="text-lg font-medium text-gray-700"><strong className="text-gray-900">Gemini Content:</strong> {codebaseDetails.geminiContent || 'N/A'}</p>
                        <p className="text-lg font-medium text-gray-700"><strong className="text-gray-900">Python Content:</strong> {codebaseDetails.pythonContent || 'N/A'}</p>
                        <p className="text-lg font-medium text-gray-700"><strong className="text-gray-900">TensorFlow Accuracy:</strong> {codebaseDetails.tensorflowAccuracy || 'N/A'}</p>
                        <p className="text-lg font-medium text-gray-700"><strong>Model Type:</strong> {codebaseDetails.modelType || 'N/A'}</p>

                    </div>

                </div>
                <select value={setModelType} onChange={(e) => setModelType(e.target.value)} style={{ width: "50%", padding: "10px", marginBottom: "30px", borderRadius: "5px", border: "1px solid #ccc" }}>
                    <option value="Supervised">Supervised</option>
                    <option value="Unsupervised">Unsupervised</option>
                </select>
                <br />

            </div>

        </div>
    );
};

export default CodebaseDetails;
