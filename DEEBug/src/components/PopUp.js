import React, { useState } from 'react';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Import useNavigate for redirection
import Swal from "sweetalert2";

export default function PopupGfg({ open, closePopup }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const userId = sessionStorage.getItem("userId");
    const navigate = useNavigate(); // Hook for navigation

    const AddCodebase = async () => {
        if (!title.trim() || !description.trim()) {
            Swal.fire("Error!", "Both fields are required!", "error");
            return;
        }

        const newCodebase = {
            userId: userId,
            codebase_name: title,
            codebase_desc: description
        };

        try {
            const response = await axios.post('/api/add_codebase', newCodebase);

            if (response.status === 201) {
                Swal.fire("Success!", "Codebase added successfully!", "success").then(() => {
                    closePopup(); // Close the popup
                    navigate("/codebase/new/data-preparation"); // Redirect to data preparation page
                });
            }
        } catch (error) {
            Swal.fire("Error!", "Failed to add codebase.", "error");
            console.error("Error adding codebase:", error);
        }
    };

    return (
        <Popup open={open} closeOnDocumentClick onClose={closePopup} modal nested>
            <div style={{ padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '10px' }}>
                <h1 style={{ fontSize: '2em', fontWeight: 'bold', marginBottom: '20px' }}>Add New Codebase</h1>
                <label style={{ display: 'block', marginBottom: '10px' }}>Title: </label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '10px',
                        marginBottom: '20px',
                        borderRadius: '5px',
                        border: '1px solid #ccc'
                    }}
                />
                <label style={{ display: 'block', marginBottom: '10px' }}>Description: </label>
                <textarea
                    rows="4"
                    cols="50"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '10px',
                        marginBottom: '20px',
                        borderRadius: '5px',
                        border: '1px solid #ccc'
                    }}
                />
                <button
                    onClick={AddCodebase}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#007bff',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                    }}
                >
                    Submit
                </button>
            </div>
        </Popup>
    );
}
