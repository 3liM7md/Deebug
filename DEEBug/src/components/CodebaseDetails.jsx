// CodebaseDetails.js
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const CodebaseDetails = () => {
    const { codebaseId } = useParams();
    const [codebaseDetails, setCodebaseDetails] = useState(null);
    const [formData, setFormData] = useState({title: "", description: "",modelType: ""});

    function handleChange(e) {
        setFormData({...formData, [e.target.name]: e.target.value})
        console.log(formData)
    }
    const setModelType = (type) => {
        setFormData({ ...formData, modelType: type });
    };

    const changeCodebaseDetails = async (e) => {
        e.preventDefault()

        try {
            const response = await axios.post('/api/change_codebase_details', {...formData, codebase_id: codebaseId})
        } catch (error) {
            console.error("Error modifying codebase details:", error);
        }
    }

    useEffect(() => {
        const fetchCodebaseDetails = async () => {
            try {
                const response = await axios.get(`/api/get_codebase/${codebaseId}`);
                setCodebaseDetails(response.data);
                setFormData({title: response.data.codebase_name, description: response.data.codebase_desc})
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
        <div className="container mx-auto p-6">
            <h2 className="text-2xl font-bold mb-4">Codebase Details</h2>
            <form className='' action="">
                <div className='flex'>
                    <div className='flex flex-col m-3'>
                        <label className='my-2' htmlFor="">Title</label>
                        <input name='title' className='border' type="text" id="" defaultValue={codebaseDetails.codebase_name} onChange={handleChange}/>
                    </div>
                    <div className='flex flex-col m-3'>
                        <label className='my-2' htmlFor="">Description</label>
                        <textarea name='description' className='border w-96 h-24' type="text" id="" defaultValue={codebaseDetails.codebase_desc} onChange={handleChange}/>
                    </div>
                    
                </div>
                <select value={setModelType} onChange={ (e) => setModelType(e.target.value) } style={{ width: "50%", padding: "10px", marginBottom: "30px", borderRadius: "5px", border: "1px solid #ccc" }}>
                    <option value="Supervised">Supervised</option>
                    <option value="Unsupervised">Unsupervised</option>
                </select>
                <br />
                <input onClick={changeCodebaseDetails} className='text-white rounded-lg my-3 p-2 bg-purple-700' type="submit" value="submit changes" />
            </form>
            <p><strong>Gemini Content:</strong> {codebaseDetails.geminiContent || 'N/A'}</p>
            <p><strong>Python Content:</strong> {codebaseDetails.pythonContent || 'N/A'}</p>
            <p><strong>TensorFlow Accuracy:</strong> {codebaseDetails.tensorflowAccuracy || 'N/A'}</p>
            <p><strong>Model Type:</strong> {codebaseDetails.modelType || 'N/A'}</p>
        </div>
    );
}; 

export default CodebaseDetails;
