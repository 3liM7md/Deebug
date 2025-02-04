import React from 'react';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';

export default function PopupGfg() {
    // create a popup with a field for title for the new codebase and a text field for the description
    return (
        <div style={{padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '10px'}}>
            <h1 style={{fontSize: '2em', fontWeight: 'bold', marginBottom: '20px'}}>Popup - test</h1>
            <label style={{display: 'block', marginBottom: '10px'}}>Title: </label>
            <input type="text" style={{
                width: '100%',
                padding: '10px',
                marginBottom: '20px',
                borderRadius: '5px',
                border: '1px solid #ccc'
            }}/>
            <label style={{display: 'block', marginBottom: '10px'}}>Description: </label>
            <textarea rows="4" cols="50" style={{
                width: '100%',
                padding: '10px',
                marginBottom: '20px',
                borderRadius: '5px',
                border: '1px solid #ccc'
            }}/>
            <button style={{
                padding: '10px 20px',
                backgroundColor: '#007bff',
                color: '#fff',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
            }}>Submit
            </button>
        </div>
    )
};