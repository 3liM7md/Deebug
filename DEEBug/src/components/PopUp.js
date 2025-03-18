import React, { useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Import useNavigate for redirection
import Swal from "sweetalert2";

export default function PopupGfg({ open, closePopup, refreshCodebases }) {  
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const userId = sessionStorage.getItem("userId");
    const sessionToken = sessionStorage.getItem("session_token");
    const [modelType, setModelType] = useState("");
    const navigate = useNavigate();
    
    const AddCodebase = async () => {
        if (!title.trim() || !description.trim()) {
            Swal.fire("Error!", "Both fields are required!", "error");
            return;
        }

        const newCodebase = {
            userId: userId,
            session_token: sessionToken,
            title: title,
            description: description,
            modelType: modelType,
        };

        try {
            console.log("Sending request to add codebase:", newCodebase);
            const response = await axios.post("/api/add_codebase", newCodebase, {
                headers: { Authorization: `Bearer ${sessionToken}` },
            });

            console.log("Full response from add_codebase:", response.data);

            // Ensure backend returns `codebaseId`
            if (!response.data.codebaseId) {
                console.error("❌ Backend did not return codebaseId! Full response:", response.data);
                throw new Error("No codebaseId returned from backend");
            }

            const createdCodebaseId = response.data.codebaseId;

            Swal.fire("Success!", "Codebase added successfully!", "success").then(() => {
                closePopup();
                refreshCodebases();
                navigate(`/codebase/edit/${createdCodebaseId}/data-preparation`);
            });
        } catch (error) {
            console.error("❌ Error adding codebase:", error);

            let errorMessage = "Failed to add codebase. Please try again.";
            if (error.response) {
                errorMessage = error.response.data.message || errorMessage;
            }

            Swal.fire("Error!", errorMessage, "error");
        }
        
    };

    return (
        <Popup open={open} closeOnDocumentClick onClose={closePopup} modal nested>
            <div style={{ padding: "20px", backgroundColor: "#f9f9f9", borderRadius: "10px" }}>
                <h1 style={{ fontSize: "2em", fontWeight: "bold", marginBottom: "20px" }}>
                    Add New Codebase
                </h1>
                <label style={{ display: "block", marginBottom: "10px" }}>Title: </label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={{
                        width: "100%",
                        padding: "10px",
                        marginBottom: "20px",
                        borderRadius: "5px",
                        border: "1px solid #ccc",
                    }}
                />
                <label style={{ display: "block", marginBottom: "10px" }}>Description: </label>
                <textarea
                    rows="4"
                    cols="50"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{
                        width: "100%",
                        padding: "10px",
                        marginBottom: "20px",
                        borderRadius: "5px",
                        border: "1px solid #ccc",
                    }}
                />
                {/* <select value={modelType} onChange={ (e) => setModelType(e.target.value) } style={{ width: "100%", padding: "10px", marginBottom: "30px", borderRadius: "5px", border: "1px solid #ccc" }}>
                    <option value="Supervised">Supervised</option>
                    <option value="Unsupervised">Unsupervised</option>
                </select> */}
                <div style={{ display: "flex", marginBottom: "30px" }}>
                    <div
                        onClick={() => setModelType("Supervised")}
                        style={{
                            padding: "10px 20px",
                            borderRadius: "5px",
                            cursor: "pointer",
                            backgroundColor: modelType === "Supervised" ? "#007bff" : "#ddd",
                            color: modelType === "Supervised" ? "#fff" : "#000",
                            fontWeight: "bold",
                            marginRight: "5px",
                            transition: "background-color 0.3s",
                        }}
                    >
                        Supervised
                    </div>
                    <div
                        onClick={() => setModelType("Unsupervised")}
                        style={{
                            padding: "10px 20px",
                            borderRadius: "5px",
                            cursor: "pointer",
                            backgroundColor: modelType === "Unsupervised" ? "#007bff" : "#ddd",
                            color: modelType === "Unsupervised" ? "#fff" : "#000",
                            fontWeight: "bold",
                            transition: "background-color 0.3s",
                        }}
                    >
                        Unsupervised
                    </div>
                </div>
                
                <button
                    onClick={AddCodebase}
                    style={{
                        padding: "10px 20px",
                        backgroundColor: "#007bff",
                        color: "#fff",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                    }}
                >
                    Submit
                </button>
            </div>
        </Popup>
    );
}
