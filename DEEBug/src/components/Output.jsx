import { useState } from "react";
import axios from 'axios'



const Output = (props) => {

    const [img, setImg] = useState("")
    
    const userId = props.userId
    const codebaseId = props.codebaseId 

    const fetchImage = async () => {
        try {
            const response = await axios.get(`/api/get_plot?user_id=${userId}&codebase_id=${codebaseId}`);
            console.log(response.data.image)
            setImg(response.data.image)
        } catch (error) {
            console.error("Error fetching user details:", error);
        }
    };

    fetchImage()

    return (
        <>
            <img src={img} alt="" />

        </>
    )
}

export default Output