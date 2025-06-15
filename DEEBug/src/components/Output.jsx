import { useState } from "react";



const Output = (props) => {

    const [img, setImg] = useState("")

    return (
        <>
            <img src={img} alt="" />

        </>
    )
}

export default Output