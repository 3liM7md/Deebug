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
            {/* //on login click redirect to login page. -- Must switch to button  */}
            <button className="loginButton" onClick={redirectToLogin}>Login</button>
        
        </>
    )
}

    


export default WelcomePage
