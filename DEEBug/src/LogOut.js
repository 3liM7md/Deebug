import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function LogOut() {
    const navigate = useNavigate();

    useEffect(() => {
        sessionStorage.removeItem("authenticated");
        sessionStorage.removeItem("userId");

        navigate("/");
    }, [navigate]);
}

export default LogOut;