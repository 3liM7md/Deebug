/**
 * Homepage
 *
 * Main application page that controls routing and user authentication.
 * Displays the Welcome page if the user is not authenticated.
 * Once authenticated, it shows the main layout with header, footer,
 * and routes for features like upload, visualization, projects,
 * and resources.
 *
 * @returns The homepage layout with routing and authentication logic.
 */
import LineChart from "../components/visualization/LineChart.js";
import '../styles/App.css';
import React, { useEffect, useState } from 'react';
import '../styles/App.css';
import Footer from '../components/ui/Footer';
import Header from '../components/ui/Header';
import LandingPage from './LandingPage.jsx';
import WelcomePage from './WelcomePage.jsx';
import { Route, Routes, useNavigate } from 'react-router-dom';
import FileUpload from "../components/upload/fileUpload";
import { chartData } from "../components/visualization/ChartConfig.js";
import LogOut from './LogOut';
import Codebase from "../components/codebase/Codebase.jsx";
import CodebaseDetails from '../components/codebase/CodebaseDetails';
import NavBar from "../components/ui/NavBar.jsx";
import Resources from "./Resources.jsx";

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
                <WelcomePage />
            </>
        );
    }

    // Once authenticated, render the homepage
    return (
        <>
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/upload" element={<FileUpload />} />
                        <Route path="/visual" element={<LineChart chartData={data} />} />
                        <Route path="/logout" element={<LogOut />} />
                        <Route path="/upload" element={<div><FileUpload /></div>} />
                        <Route path="/visual" element={<div> <LineChart chartData={data} /></div>} />
                        <Route path="/projects" element={<div><Codebase /></div>} />
                        <Route path="/codebase/:codebaseId" element={<CodebaseDetails />} />
                        <Route path="/resources" element={<Resources />} />
                    </Routes>
                </main>
                <Footer />
            </div>
        </>
    );
}

export default Homepage;
