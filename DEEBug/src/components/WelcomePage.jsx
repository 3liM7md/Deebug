import React from 'react'
import './welcomePage.css';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const WelcomePage = () => {

    const navigate = useNavigate();  // Initialize useNavigate inside the component
    
    const redirectToLogin = () => {
        navigate("/login");  // Navigate to the login page
    };

    return (
        <>
            <nav className="navBar">
                <div className="navbar-logo">
                    <h1>DEEBug | Welcome Page!</h1>
                </div>

                <div className="loginButton">
                    <button  onClick={redirectToLogin}>Login</button>
                </div>
            </nav>

            <div className="Main-Content">
                <div className="Welcome-Message">
                    <h1>Welcome to DEEBug!</h1>
                </div>

                <div className="About-Deebug">
                    <p>About DEEBug</p>
                </div>

                <div className="Deebug-History">
                    <p>History Of DEEBug</p>
                </div>

                <div className="Getting-Started">
                    <p>Getting Started</p>
                </div>

                <div className="Images">
                    <p>Images</p>
                </div>
                <div className="Footer">
                    <p>© 2024 DEEBug. All rights reserved.</p>
                </div>
            </div>
        </>
    )
}

    


export default WelcomePage
