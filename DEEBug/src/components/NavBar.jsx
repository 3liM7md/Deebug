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

      {/* Progress Line */}
      <div className="relative w-full max-w-7xl h-5 bg-gray-300 rounded-full">
        {/* Green progress bar */}
        <div
          className="absolute top-0 left-0 h-5 bg-green-500 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        ></div>

        {/* Percentage Text (Centered in Green Part) */}
        <div
          className="absolute pl-8 top-1/2 text-white text-sm font-semibold"
          style={{
            left: `${progressPercentage / 2}%`,
            transform: "translate(-50%, -50%)",
          }}
        >
          {Math.round(progressPercentage)}%
        </div>
      </div>
    </div>
    );
};

export default NavBar;