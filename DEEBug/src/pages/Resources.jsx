import React from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "features", label: "Key Features" },
  { id: "getting-started", label: "Getting Started" },
  { id: "tech-stack", label: "Tech Stack" },
  { id: "api-docs", label: "API Docs" },
];

const Resources = () => {
  const handleMobileChange = (e) => {
    const id = e.target.value;
    if (!id) return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#0F172A] font-[Manrope]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* PAGE HEADER */}
        <header className="mb-6 sm:mb-8">
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#0EA5E9] uppercase mb-2">
            Resources
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#003153] mb-3">
            DEEBug Documentation
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] max-w-2xl">
            Learn how to get started with DEEBug, explore key features, and
            understand the technologies that power the platform.
          </p>
        </header>

        {/* MOBILE JUMP DROPDOWN – STICKY BUT COMPACT */}
        <div className="lg:hidden sticky top-20 z-20 mb-6 bg-[#F7FAFC] pb-2">
          <label className="block text-xs font-semibold text-[#475569] mb-1">
            Jump to section
          </label>
          <select
            onChange={handleMobileChange}
            className="w-full text-sm border border-[#E2E8F0] rounded-lg px-3 py-2 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9] focus:border-[#0EA5E9]"
            defaultValue=""
          >
            <option value="" disabled>
              Select a section...
            </option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.label}
              </option>
            ))}
          </select>
        </div>

        {/* DESKTOP GRID: STICKY LEFT NAV + CONTENT */}
        <div className="lg:grid lg:grid-cols-[260px,minmax(0,1fr)] lg:gap-10">
          {/* DESKTOP STICKY SIDEBAR */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 bg-white/80 backdrop-blur border border-[#E2E8F0] rounded-2xl p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-[#475569] mb-3">
                On this page
              </h2>
              <nav>
                <ul className="space-y-1.5 text-sm text-[#334155]">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="block px-2 py-1 rounded-md hover:text-[#0EA5E9] hover:bg-[#E0F2FE] transition"
                      >
                        {section.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <main className="space-y-8 sm:space-y-10 text-[#334155] leading-relaxed">
            {/* Overview */}
            <section
              id="overview"
              className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-6 sm:p-8 scroll-mt-32"
            >
              <h2 className="text-2xl font-bold text-[#003153] mb-4">
                Overview
              </h2>
              <p>
                DEEBug is an AI-driven tool designed to evaluate machine
                learning models and enhance their performance by analyzing model
                outputs, identifying weaknesses, and providing targeted
                improvements. The goal is to make model refinement more
                efficient and data-driven, reducing manual trial and error in ML
                development.
              </p>
            </section>

            {/* Key Features */}
            <section
              id="features"
              className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-6 sm:p-8 scroll-mt-32"
            >
              <h2 className="text-2xl font-bold text-[#003153] mb-4">
                Key Features
              </h2>
              <ul className="list-disc ml-5 space-y-2">
                <li>
                  <strong>Code Editor:</strong> Develop ML models with built-in
                  templates.
                </li>
                <li>
                  <strong>Callback Functions:</strong> Analyze model performance
                  through custom metrics.
                </li>
                <li>
                  <strong>Codebase Management:</strong> Securely save and
                  version your model code.
                </li>
                <li>
                  <strong>Password Reset:</strong> Manage user credentials
                  safely.
                </li>
                <li>
                  <strong>Dataset Upload:</strong> Work with structured or
                  custom datasets.
                </li>
                <li>
                  <strong>Gemini AI Chat:</strong> Debug and optimize models
                  with AI-assisted insights.
                </li>
                <li>
                  <strong>Multiple LLMs:</strong> Choose from different AI
                  models for varied analysis.
                </li>
              </ul>
            </section>

            {/* Getting Started */}
            <section
              id="getting-started"
              className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-6 sm:p-8 scroll-mt-32"
            >
              <h2 className="text-2xl font-bold text-[#003153] mb-4">
                Getting Started
              </h2>
              <ol className="list-decimal ml-5 space-y-2">
                <li>Create an account and log in to DEEBug.</li>
                <li>Navigate to the Code Editor section.</li>
                <li>Select a model template (supervised or unsupervised).</li>
                <li>Upload your dataset.</li>
                <li>Customize your model structure and run it.</li>
                <li>
                  Analyze results and chat with the integrated Gemini AI for
                  debugging help.
                </li>
              </ol>
            </section>

            {/* Tech Stack */}
            <section
                id="tech-stack"
                className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-6 sm:p-8 scroll-mt-32"
                >
                <h2 className="text-2xl font-bold text-[#003153] mb-4">Tech Stack</h2>

                <p className="mb-4">
                    DEEBug is built using a modern full-stack architecture designed for
                    performance, scalability, and seamless developer experience. Below is an
                    overview of the key technologies and why they were chosen.
                </p>

                <ul className="list-disc ml-5 space-y-3">
                    <li>
                    <strong>Frontend – React.js: </strong>  
                    Provides a fast, component-driven UI with smooth state management and modular
                    structure. TailwindCSS is used for modern, responsive styling across devices.
                    </li>

                    <li>
                    <strong>Backend – Python Flask: </strong>  
                    Lightweight API framework ideal for rapid development of ML-driven services,
                    handling authentication, code execution, data routing, and model evaluation.
                    </li>

                    <li>
                    <strong>Database – MySQL: </strong>  
                    Stores user accounts, saved codebases, execution history, metadata, and model
                    configurations. Optimized with indexing and constraints to ensure fast queries.
                    </li>

                    <li>
                    <strong>Machine Learning – TensorFlow 2.8.0: </strong>  
                    Used to run model training, predictions, profiling callbacks, and error analysis.
                    Supports GPU acceleration and integrates cleanly with Python backend services.
                    </li>

                    <li>
                    <strong>LLM Layer – Google Gemini / Other LLMs: </strong>  
                    Provides AI-assisted debugging, natural-language explanations, code refactoring,
                    and model insight generation.
                    </li>

                    <li>
                    <strong>Cloud Infrastructure – Google Cloud: </strong>  
                    Handles storage (buckets), secure API hosting, background job execution, and
                    dataset handling. Enables autoscaling and stable deployment environments.
                    </li>

                    <li>
                    <strong>Deployment – Netlify + GitHub: </strong>  
                    Frontend is deployed with CI/CD to Netlify. Backend is deployed separately with
                    environment-controlled builds and production keys.
                    </li>
                </ul>
            </section>


            {/* API Docs */}
            <section
                id="api-docs"
                className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-6 sm:p-8 scroll-mt-32"
                >
                <h2 className="text-2xl font-bold text-[#003153] mb-4">
                    API Documentation
                </h2>

                <p className="mb-4">
                    The DEEBug API powers model execution, dataset uploads, authentication, and
                    the LLM-assisted debugging pipeline. Below is an overview of the main API
                    groups and links to relevant reference materials.
                </p>

                <div className="space-y-4">
                    <div>
                    <h3 className="text-lg font-semibold text-[#003153] mb-2">
                        🔐 Authentication API
                    </h3>
                    <ul className="list-disc ml-5 space-y-1 text-sm">
                        <li><strong>POST /login</strong> – User login & session token generation.</li>
                        <li><strong>POST /register</strong> – Creates a new user account.</li>
                        <li><strong>POST /reset-password</strong> – Initiates password reset flow.</li>
                    </ul>
                    </div>

                    <div>
                    <h3 className="text-lg font-semibold text-[#003153] mb-2">
                        📦 Dataset API
                    </h3>
                    <ul className="list-disc ml-5 space-y-1 text-sm">
                        <li><strong>POST /upload-dataset</strong> – Upload CSV files for training.</li>
                        <li><strong>GET /datasets</strong> – Retrieve all datasets linked to a user.</li>
                    </ul>
                    </div>

                    <div>
                    <h3 className="text-lg font-semibold text-[#003153] mb-2">
                        💻 Model Execution API
                    </h3>
                    <ul className="list-disc ml-5 space-y-1 text-sm">
                        <li><strong>POST /run-model</strong> – Executes a model with user code.</li>
                        <li><strong>GET /execution/&lt;id&gt;</strong> – Fetches execution logs & results.</li>
                        <li>
                        <strong>POST /callbacks</strong> – Sends callback metrics for loss,
                        accuracy, and performance insights.
                        </li>
                    </ul>
                    </div>

                    <div>
                    <h3 className="text-lg font-semibold text-[#003153] mb-2">
                        🤖 LLM / Debugging API
                    </h3>
                    <ul className="list-disc ml-5 space-y-1 text-sm">
                        <li><strong>POST /chat</strong> – Sends user queries to Gemini/LLM.</li>
                        <li><strong>POST /explain-error</strong> – AI debugging for stack traces.</li>
                        <li><strong>POST /improve-code</strong> – LLM-based refactoring suggestions.</li>
                    </ul>
                    </div>

                    <div>
                    <h3 className="text-lg font-semibold text-[#003153] mb-2">
                        📚 External API References
                    </h3>
                    <a
                        href="https://www.tensorflow.org/api_docs"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0EA5E9] hover:text-[#0284C7] underline text-sm"
                    >
                        TensorFlow API Documentation →
                    </a>
                    <br />
                    <a
                        href="https://ai.google.dev"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0EA5E9] hover:text-[#0284C7] underline text-sm"
                    >
                        Google Gemini API →
                    </a>
                    </div>
                </div>
            </section>

          </main>
        </div>
      </div>
    </div>
  );
};

export default Resources;
