import LineChart from "./LineChart.js";
import './App.css';
import React, { useEffect, useState } from 'react';
import './App.css';
import Footer from './components/Footer'; 
import Header from './components/Header';
import WelcomePage from './components/WelcomePage.jsx';
import { Route, Routes, useNavigate } from 'react-router-dom';
import FileUpload from "./components/upload/fileUpload";
import { chartData } from "./ChartConfig.js";
import LogOut from './LogOut';
import Codebase from "./components/Codebase.jsx";
import CodebaseDetails from './components/CodebaseDetails';
import NavBar from "./components/NavBar.jsx";
import Resources from "./components/Resources.jsx";

function Homepage() {
    const [data] = useState(chartData);
    const [authenticated, setAuthenticated] = useState(false);  // Set default as false
    const [loading, setLoading] = useState(true);  // Loading state to track async effect
    const navigate = useNavigate();  // useNavigate for redirection

    // useEffect to check authentication and navigate if needed
    useEffect(() => {
        const checkAuthentication = () => {
            const loggedInUser = sessionStorage.getItem("authenticated");
            console.log("LoggedInUser from LocalStorage: ", loggedInUser);
            if (loggedInUser === "true") {
                setAuthenticated(true);  // Set authenticated to true
            } else {
                setAuthenticated(false);
            }
            setLoading(false);  // Stop loading after authentication check
        };

        checkAuthentication();
    }, [navigate]);

    // While checking authentication, show a loading screen or nothing
    if (loading) {
        return <div>Loading...</div>;  // Show loading while checking auth
    }

    // If not authenticated, don't render anything (redundant since we redirect in useEffect)
    if (!authenticated) {    
        return (
            <>
                <WelcomePage/> 
            </>
        );
    }

    // Once authenticated, render the homepage
    return (
        <>
            <Header />
            <NavBar></NavBar>
            <Routes>
                <Route path="/upload" element={<FileUpload />} />
                <Route path="/visual" element={<LineChart chartData={data} />} />
                <Route path="/logout" element={<LogOut />} />
                <Route path="/upload" element={<div><FileUpload /></div>} />
                <Route path="/visual" element={<div> <LineChart chartData={data} /></div>} />
                <Route path="/projects" element={<div><Codebase/></div>}/>
                <Route path="/codebase/:codebaseId" element={<CodebaseDetails />} />
                <Route path="/resources" element={<Resources />} />
            </Routes>
            <Footer />
        </>
    );
}

export default Homepage;
