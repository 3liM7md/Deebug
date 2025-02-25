// CodebaseDetails.js
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const CodebaseDetails = () => {
    const { codebaseId } = useParams();
    const [codebaseDetails, setCodebaseDetails] = useState(null);

    const session_token = sessionStorage.getItem("session_token");

    useEffect(() => {
        const fetchCodebaseDetails = async () => {
            try {
                const response = await axios.get(`/api/get_codebase/${codebaseId}/${session_token}`);
                setCodebaseDetails(response.data);
                console.log(response.data);
            } catch (error) {
                console.error("Error fetching codebase details:", error);
            }
        };
        fetchCodebaseDetails();
    }, [codebaseId, session_token]);

    if (!codebaseDetails) {
        return <p>Loading details...</p>;
    }

    return (
        <div className="container mx-auto p-6">
            <h2 className="text-2xl font-bold mb-4">Codebase Details</h2>
            <p><strong>Gemini Content:</strong> {codebaseDetails.geminiContent || 'N/A'}</p>
            <p><strong>Python Content:</strong> {codebaseDetails.pythonContent || 'N/A'}</p>
            <p><strong>TensorFlow Accuracy:</strong> {codebaseDetails.tensorflowAccuracy || 'N/A'}</p>
        </div>
    );
};

export default CodebaseDetails;
