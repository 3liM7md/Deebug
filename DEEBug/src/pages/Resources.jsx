const Resources = () => {
    return (
        <div className="flex flex-col sm:flex-row min-h-screen overflow-visible">
            {/* Left Sidebar - Documentation Menu */}
            <div className="sm:w-1/6 bg-purple-50 p-4 border-r-2 border-purple-200">
                <h2 className="text-lg font-semibold text-purple-600 mb-4">Documentation</h2>
                <nav>
                    <ul className="space-y-2">
                        <li>
                            <a href="#" className="block p-2 text-purple-600 hover:bg-purple-100 rounded-lg">
                                Introduction
                            </a>
                        </li>
                        <li>
                            <a href="#" className="block p-2 text-purple-600 hover:bg-purple-100 rounded-lg">
                                Installation
                            </a>
                        </li>
                        <li>
                            <a href="#" className="block p-2 text-purple-600 hover:bg-purple-100 rounded-lg">
                                Usage Guide
                            </a>
                        </li>
                        <li>
                            <a href="#" className="block p-2 text-purple-600 hover:bg-purple-100 rounded-lg">
                                API Reference
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>

            {/* Main Content */}
            <main className="sm:w-2/3 p-8">
                <h1 className="text-3xl font-bold text-purple-600 mb-6">Introduction</h1>

                <section className="space-y-8">
                    <div id="overview" className="scroll-mt-20">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">Overview</h2>
                        <p className="text-gray-600">
                            DEEBug is an AI-driven tool designed to evaluate machine learning models and enhance their 
                            performance by analyzing model outputs, identifying weaknesses, and providing targeted improvements. 
                            The goal is to make model refinement more efficient and data-driven, reducing the need for manual 
                            trial and error in machine learning development.
                        </p>
                    </div>

                    <div id="features" className="scroll-mt-20">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">Key Features</h2>
                        <div className="text-gray-600 space-y-3">
                            <p><strong>• Code Editor:</strong> Online code editor for machine learning model development with templates for supervised and unsupervised learning models</p>
                            <p><strong>• Custom Callback Function:</strong> Get additional insights on model performance with custom callback system</p>
                            <p><strong>• Codebase Management:</strong> Save model code to designated project directories with secure session token authentication</p>
                            <p><strong>• Password Reset:</strong> Secure password management system for user accounts</p>
                            <p><strong>• Dataset Support:</strong> Upload and work with datasets for your machine learning projects</p>
                            <p><strong>• Gemini AI Integration:</strong> Chat with AI using model outputs and deep learning bug documentation for enhanced debugging assistance</p>
                            <p><strong>• Multiple LLM Support:</strong> Select from different Large Language Models within the chatbox for varied AI assistance</p>
                        </div>
                    </div>

                    <div id="getting-started" className="scroll-mt-20">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">Getting Started</h2>
                        <div className="text-gray-600 space-y-4">
                            <p><strong>Quick Start:</strong></p>
                            <ol className="ml-6 space-y-1">
                                <li>1. Create an account and log in to DEEBug</li>
                                <li>2. Navigate to the Code Editor section</li>
                                <li>3. Choose from supervised or unsupervised learning templates</li>
                                <li>4. Upload your dataset</li>
                                <li>5. Customize your model using structured templates</li>
                                <li>6. Run your model and analyze results with custom callbacks</li>
                                <li>7. Open the AI chatbox and select your preferred Large Language Model</li>
                                <li>8. Chat with the AI to discuss model outputs and get debugging suggestions</li>
                            </ol>
                        </div>
                    </div>
                    <div id="tech-stack" className="scroll-mt-20">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">Tech Stack</h2>
                        <div className="text-gray-600 space-y-3">
                            <p><strong>Frontend:</strong> React.js</p>
                            <p><strong>Backend:</strong> Python Flask</p>
                            <p><strong>Database:</strong> MySQL</p>
                            <p><strong>Machine Learning:</strong> TensorFlow 2.8.0</p>
                            <p><strong>Cloud Storage:</strong> Google Cloud</p>
                        </div>
                    </div>

                    <div id="api-docs" className="scroll-mt-20">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">API Documentation</h2>
                        <p className="text-gray-600">Tensor Flow Documentation:    <u><a hef="https://www.tensorflow.org/api_docs" className="text-[#003153] hover:text-[#004471]">Link To Documentation Page</a></u></p>   
                    </div>

                </section>
            </main>

            {/* Right Sidebar - Subheadings */}
            <div className="sm:w-1/6 bg-purple-50 p-4 border-l-2 border-purple-200">
                <div className="sticky top-20">
                    <h3 className="text-purple-600 font-semibold mb-4">On This Page</h3>
                    <ul className="space-y-2">
                        <li>
                            <a href="#overview" className="block text-sm text-purple-600 hover:underline">
                                Overview
                            </a>
                        </li>
                        <li>
                            <a href="#features" className="block text-sm text-purple-600 hover:underline">
                                Key Features
                            </a>
                        </li>
                        <li>
                            <a href="#getting-started" className="block text-sm text-purple-600 hover:underline">
                                Getting Started
                            </a>
                        </li>
                        <li>
                            <a href="#tech-stack" className="block text-sm text-[#003153] hover:underline">
                                Tech Stack
                            </a>
                        </li>
                        <li>
                            <a href="#api-docs" className="block text-sm text-[#003153] hover:underline">
                                API Documentation
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Resources;