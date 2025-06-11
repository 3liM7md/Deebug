"use client";
import { cn } from "../../utils/util";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import PopupGfg from "../ui/PopUp";
import Popup from 'reactjs-popup';
import Swal from "sweetalert2";


const Codebase = () => {
    // State for holding list of codebases, loading status, and user details
    const [codebases, setCodebases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userDetails, setUserDetails] = useState(null);
    const navigate = useNavigate();
    const [popupOpen, setPopupOpen] = useState(false);
    // Temporary static user ID, modify if needed as of now 4 users exist, [1,2,3,4]
    const userId = sessionStorage.getItem("userId");

    // Fetches user details from the backend
    const fetchUserDetails = async () => {
        const sessionToken = sessionStorage.getItem("session_token");
        const userId = sessionStorage.getItem("userId");
    
        if (!userId || !sessionToken) {
            console.error("User ID or session token is missing.");
            return;
        }
    
        try {
            const response = await axios.get(`/api/get_user_details/${userId}/${sessionToken}`); //  FIXED: Added sessionToken
            setUserDetails(response.data);
        } catch (error) {
            console.error("Error fetching user details:", error);
        }
    };
    
    
    

    // Fetches codebases for the specific user from the backend
    const fetchCodebases = async () => {
        const sessionToken = sessionStorage.getItem("session_token");
        const userId = sessionStorage.getItem("userId");
    
        if (!userId || !sessionToken) {
            console.error("User ID or session token is missing.");
            setLoading(false);
            return;
        }
    
        try {
            const response = await axios.get(`/api/get_codebases_for_user/${userId}/${sessionToken}`);
            console.log("Fetched codebases:", response.data); // Debugging
    
            if (Array.isArray(response.data)) {
                setCodebases(response.data.map(codebase => ({
                    id: codebase.codebaseId,
                    name: codebase.codebase_name,
                    isEditing: false,
                    userId: codebase.userId,
                    description: codebase.codebase_desc
                })));
            } else {
                console.warn("No codebases found.");
                setCodebases([]);
            }
        } catch (error) {
            console.error("Error fetching codebases:", error);
        } finally {
            setLoading(false);
        }
    };
    
    
    

    // Calls fetch functions on component mount
    useEffect(() => {
        fetchUserDetails();
        fetchCodebases();
    }, [userId]);

    // Shows loading message while data is being fetched
    if (loading) {
        return <p>Loading codebases...</p>;
    } 
      

    // Adds a new codebase to the backend and updates the list in state
    // const AddCodebase = async () => {
    //     if (!title.trim() || !description.trim()) {
    //         Swal.fire("Error!", "Both fields are required!", "error");
    //         return;
    //     }
    
    //     const newCodebase = {
    //         userId: userId,
    //         session_token: sessionToken,
    //         title: title,  //  Correct field name
    //         description: description  // Correct field name
    //     };
    
    //     try {
    //         console.log("Sending request data:", newCodebase); // Debugging
    //         const response = await axios.post('/api/add_codebase', newCodebase, {
    //             headers: { "Authorization": `Bearer ${sessionToken}` }
    //         });
    
    //         console.log("Response from add_codebase:", response.data); // Debugging
    
    //         if (response.status === 201) {
    //             const createdCodebaseId = response.data.codebaseId;  //  Get the actual ID from backend
    //             Swal.fire("Success!", "Codebase added successfully!", "success").then(() => {
    //                 closePopup(); // Close the popup
    //                 refreshCodebases(); //  Refresh codebase list in parent component
    //                 navigate(`/codebase/${createdCodebaseId}/data-preparation`); //  Navigate to correct codebase
    //             });
    //         } else {
    //             Swal.fire("Error!", "Unexpected response from server.", "error");
    //         }
    //     } catch (error) {
    //         console.error("Error adding codebase:", error);
    //         Swal.fire("Error!", "Failed to add codebase. Please try again.", "error");
    //     }
    // };
    
    
    
    
    

    // Deletes a codebase by ID after confirming with the user
    const DeleteCodebase = async (id) => {
        const sessionToken = sessionStorage.getItem("session_token");
    
        Swal.fire({
            title: "Are you sure you want to delete this codebase?",
            showCancelButton: true,
            confirmButtonText: "Delete",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    console.log(` Sending DELETE request for codebase ID: ${id}`);
                    
                    const response = await axios.delete(`/api/delete_codebase/${id}/${sessionToken}`, {
                        headers: { "Authorization": `Bearer ${sessionToken}` }
                    });
    
                    console.log(" Response from delete API:", response.data);
    
                    setCodebases((prevCodebases) => prevCodebases.filter((codebase) => codebase.id !== id));
    
                    Swal.fire("Codebase Deleted!", "", "success");
                } catch (error) {
                    console.error(" Error deleting codebase:", error);
                    Swal.fire("Error!", "Failed to delete codebase. Please try again.", "error");
                }
            }
        });
    };
    
    

    const EditCodebase = (codebaseId) => {
        //redirecting to the monaco editor with preloaded codebase content 
        navigate(`/codebase/edit/${codebaseId}/data-preparation`);

    } 
    
    /**
     * TODO: Finish Implementing the Edit Button,below code is for the Edit button
     * 
     * const ToggleEdit = (id) => {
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
     */
    

    

    const openDetailsPage = (codebaseId) => {
        // redirecting to the details page for the codebase.
        navigate(`/codebase/${codebaseId}`);
    };

    return (
        <>
            <div>
    {/* Single button to open popup */}
    <button 
        className="bg-slate-300 p-2 rounded-xl hover:bg-slate-500 mt-3 ml-3 font-bold" 
        onClick={() => setPopupOpen(true)}
    >
        Add New Codebase
    </button>

  
    {/* Popup component */}
    <PopupGfg 
    open={popupOpen} 
    closePopup={() => setPopupOpen(false)} 
    refreshCodebases={fetchCodebases}  //  Pass refreshCodebases as a prop
    />


</div>


            <div className="flex flex-wrap mt-4 ml-24 space-x-6">
            {codebases.map((codebase) => (
                    <div 
                        key={codebase.id} 
                        className="bg-purple-400 p-4 shadow-lg rounded-3xl mb-3"
                    >
                        {/*

                        TODO: Finish Implementing the Edit Button,below code is for the Edit button

                        
                        {codebase.isEditing ? (
                            <input 
                                type="text" 
                                value={codebase.name} 
                                onChange={(e) => NameChange(codebase.id, e.target.value)}
                                className="p-2 border rounded-lg w-full mb-2"
                            />
                        ) : (
                            Card content goes here
                        )} */}


                        {<div className="max-w-full w-64 group/card" key={codebase.id} onClick={() => openDetailsPage(codebase.id)}>
                            
                                <div 
                                className={cn(
                                    " cursor-pointer overflow-hidden relative card h-72 rounded-3xl shadow-xl  max-w-60 mx-auto backgroundImage flex flex-col justify-between p-4",
                                    "bg-[url(https://images.unsplash.com/photo-1544077960-604201fe74bc?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1651&q=80)] bg-cover"
                                )}
                                >
                                <div className="absolute w-full h-full top-0 left-0 transition duration-300 group-hover/card:bg-black opacity-60" ></div>
                                <div className="flex flex-row items-center space-x-4 z-10">
                                    <div className="flex flex-col">
                                    <p className="font-normal text-base text-gray-50 relative z-10">
                                        {userDetails ? userDetails.username : "Loading..."}
                                    </p>
                                    </div>
                                </div>
                                <div className="text content">
                                    <h1 className="font-bold text-xl md:text-2xl text-gray-50 relative z-10">
                                    {codebase.name? codebase.name : `Codebase #${codebase.id}`}
                                    </h1>
                                    <p className="font-normal text-sm text-gray-50 relative z-10 my-4">
                                    
                                    {codebase.description? codebase.description : 'Card with Author avatar, complete name and time to read - most suitable for blogs.'}
                                    </p>
                                </div>
                                </div>
                            </div>}
                        
                        <div className="flex space-x-2 mt-2">
                            {
                            // TODO: Finish Implementing the Edit Button,below code is for the Edit button
                            
                            <button 
                                className="bg-purple-700 text-white w-30px p-2 rounded-lg hover:bg-purple-900"
                                onClick={() => EditCodebase(codebase.id)}  >
                                    Edit
                            </button>}

                            <button 
                                className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-700"
                                onClick={() => DeleteCodebase(codebase.id)}
                            >
                                Delete
                            </button>

                            {/*
                            TODO: Finish Implementing the Edit Button,below code is for the Edit button
                            
                            <button 
                                className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700"
                                onClick={() => ToggleEdit(codebase.id)}
                            >
                                {codebase.isEditing ? 'Save' : 'Edit'}
                            </button> */}
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
};

export default Codebase;
