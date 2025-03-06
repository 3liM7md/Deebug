import { useState } from "react";
import axios from 'axios'



const Output = (props) => {

    const [img, setImg] = useState("")

    return (
        <>
            <img src={img} alt="" />

        </>
    )
}

export default Output