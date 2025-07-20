const Resources = () => {
    return (
        <div className="flex flex-col sm:flex-row min-h-screen overflow-visible">
            {/* Left Sidebar - Documentation Menu */}
            <div className="sm:w-1/6 bg-[#F0F7FF] p-4 border-r-2 border-[#003153]">
                <h2 className="text-lg font-semibold text-[#003153] mb-4">Documentation</h2>
                <nav>
                    <ul className="space-y-2">
                        <li>
                            <a href="#" className="block p-2 text-[#003153] hover:bg-[#E6F3FF] rounded-lg">
                                Introduction
                            </a>
                        </li>
                        <li>
                            <a href="#" className="block p-2 text-[#003153] hover:bg-[#E6F3FF] rounded-lg">
                                Installation
                            </a>
                        </li>
                        <li>
                            <a href="#" className="block p-2 text-[#003153] hover:bg-[#E6F3FF] rounded-lg">
                                Usage Guide
                            </a>
                        </li>
                        <li>
                            <a href="#" className="block p-2 text-[#003153] hover:bg-[#E6F3FF] rounded-lg">
                                API Reference
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>

            {/* Main Content */}
            <main className="sm:w-2/3 p-8">
                <h1 className="text-3xl font-bold text-[#003153] mb-6">Introduction</h1>

                <section className="space-y-8">
                    <div id="overview">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">Overview</h2>
                        <p className="text-gray-600">
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed sed ante eros.
                            Nulla augue ornare ligula, dictum elementum lectus augue in justo.
                        </p>
                    </div>

                    <div id="features">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">Key Features</h2>
                        <p className="text-gray-600">
                            Fusce vehicula dolor eu est dapibus, a blandit nulla tempor.
                            Praesent rutrum tellus non purus tempus, id aliquam magna consequat.
                        </p>
                    </div>

                    <div id="getting-started">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">Getting Started</h2>
                        <p className="text-gray-600">
                            Cras quis nulla commodo, aliquam lectus consectetur, lobortis augue.
                            Integer id quam sit amet magna accumsan tristique.
                        </p>
                    </div>
                    <div id="api-docs">
                        <h2 className="text-xl font-semibold text-[#003153] mb-4">API Documentation</h2>
                        <p className="text-gray-600">Tensor Flow Documentation:    <u><a href="https://www.tensorflow.org/api_docs" className="text-[#003153] hover:text-[#004471]">Link To Documentation Page</a></u></p>   
                    </div>

                </section>
            </main>

            {/* Right Sidebar - Subheadings */}
            <div className="sm:w-1/6 bg-[#F0F7FF] p-4 border-l-2 border-[#003153]">
                <div className="sticky top-20">
                    <h3 className="text-[#003153] font-semibold mb-4">On This Page</h3>
                    <ul className="space-y-2">
                        <li>
                            <a href="#overview" className="block text-sm text-[#003153] hover:underline">
                                Overview
                            </a>
                        </li>
                        <li>
                            <a href="#features" className="block text-sm text-[#003153] hover:underline">
                                Key Features
                            </a>
                        </li>
                        <li>
                            <a href="#getting-started" className="block text-sm text-[#003153] hover:underline">
                                Getting Started
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Resources;