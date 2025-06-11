import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const NavBar = ({ currentStep, progress }) => {
      // const [currentStep, setCurrentStep] = useState(1);

    const {hash} = useLocation();

    useEffect(() => {
      if (hash) {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }
      console.log("effect")
    }, [hash])

      const progressPercentage = currentStep * 20 || progress; 

    return (
        <div className="flex flex-col items-center w-full  pb-4 pt-5">
      {/* Labels Above */}
      <div className="flex justify-between w-full max-w-7xl mb-2">
        <div className="flex justify-between w-full max-w-7xl mb-2">
            <Link 
                to="#data-preparation" 
                className={`w-1/5 text-center navbar-btn ${currentStep === 0 ? 'bg-[#4b0082]' : 'bg-[#7E22CE]'}`}>
                <button className="">Data Preparation</button>
            </Link>
            <Link 
                to={'#model-definition'} 
                className={`w-1/5 text-center navbar-btn ${currentStep === 1 ? 'bg-[#4b0082]' : 'bg-[#7E22CE]'}`}>
                <button className="">Model Definition</button>
            </Link>
            <Link 
                to={'#training-configuration'} 
                className={`w-1/5 text-center navbar-btn ${currentStep === 2 ? 'bg-[#4b0082]' : 'bg-[#7E22CE]'}`}>
                <button className="">Training Config</button>
            </Link>
            <Link 
                to={'#evaluation'} 
                className={`w-1/5 text-center navbar-btn ${currentStep === 3 ? 'bg-[#4b0082]' : 'bg-[#7E22CE]'}`}>
                <button className="">Evaluation</button>
            </Link>
            <Link 
                to={'#visualization'} 
                className={`w-1/5 text-center navbar-btn ${currentStep === 4 ? 'bg-[#4b0082]' : 'bg-[#7E22CE]'}`}>
                <button className="">Visualization</button>
            </Link>
        </div>
      </div>
    </div>
    );
};

export default NavBar;