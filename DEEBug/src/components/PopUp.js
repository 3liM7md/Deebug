import React from 'react';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import axios from "axios";
import { useState } from "react";

export default function PopupGfg() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const userId = sessionStorage.getItem("userId");
    const [codebases, setCodebases] = useState([]);


    const fetchCodebases = async () => {
        try {
            const response = await axios.get(`/api/get_codebases_for_user/${userId}`);

            // Formats the codebases with additional data (name, editing status)
            const formattedCodebases = response.data.map((codebase, index) => ({
                id: codebase.codebaseId,
                name: `Codebase #${index + 1}`,
                isEditing: false,
                userId: codebase.userId
            }));
            // Stores formatted codebases in state
            setCodebases(formattedCodebases);
        } catch (error) {
            console.error("Error fetching codebases:", error);
        }
    };

    const AddCodebase = async () => {
        const newCodebase = {
            userId: userId,
            title: title,
            description: description
        };
        console.log(newCodebase);

        try {
            // Add codebase to backend
            const response = await axios.post('/api/add_codebase', newCodebase);

            // Append to the list if successful
            if (response.status === 201) {
                setCodebases([...codebases, newCodebase]);
                await fetchCodebases();// Refreshes codebases list
            }
        } catch (error) {
            console.error("Error adding codebase:", error);
        }
    };
    // create a popup with a field for title for the new codebase and a text field for the description
    return (
        <div style={{ padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '10px' }}>
            <h1 style={{ fontSize: '2em', fontWeight: 'bold', marginBottom: '20px' }}>Popup - test</h1>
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
    )
};