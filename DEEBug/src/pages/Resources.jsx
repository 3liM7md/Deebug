import React from "react";

const Resources = () => {
  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#F7FAFC] text-[#0F172A] font-[Manrope]">
      {/* LEFT SIDEBAR */}
      <aside className="lg:w-1/5 bg-white border-r border-[#E2E8F0] p-6 shadow-sm">
        <h2 className="text-xl font-bold text-[#003153] mb-4">
          Documentation
        </h2>
        <nav>
          <ul className="space-y-2">
            {["Introduction", "Installation", "Usage Guide", "API Reference"].map(
              (item, i) => (
                <li key={i}>
                  <a
                    href={`#${item.toLowerCase().replace(/\s/g, "-")}`}
                    className="block p-2 rounded-md text-[#003153] hover:bg-[#E0F2FE] transition"
                  >
                    {item}
                  </a>
                </li>
              )
            )}
          </ul>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 px-8 py-10">
        <h1 className="text-4xl font-extrabold text-[#003153] mb-10">
          Introduction
        </h1>

        <section className="space-y-12 text-[#334155] leading-relaxed">
          {/* Overview */}
          <div id="overview" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-[#003153] mb-4">Overview</h2>
            <p>
              DEEBug is an AI-driven tool designed to evaluate machine learning
              models and enhance their performance by analyzing model outputs,
              identifying weaknesses, and providing targeted improvements. The
              goal is to make model refinement more efficient and data-driven,
              reducing manual trial and error in ML development.
            </p>
          </div>

          {/* Key Features */}
          <div id="features" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-[#003153] mb-4">
              Key Features
            </h2>
            <ul className="list-disc ml-6 space-y-2">
              <li>
                <strong>Code Editor:</strong> Develop ML models with built-in
                templates.
              </li>
              <li>
                <strong>Callback Functions:</strong> Analyze model performance
                through custom metrics.
              </li>
              <li>
                <strong>Codebase Management:</strong> Securely save and version
                your model code.
              </li>
              <li>
                <strong>Password Reset:</strong> Manage user credentials safely.
              </li>
              <li>
                <strong>Dataset Upload:</strong> Work with structured or custom
                datasets.
              </li>
              <li>
                <strong>Gemini AI Chat:</strong> Debug and optimize models with
                AI-assisted insights.
              </li>
              <li>
                <strong>Multiple LLMs:</strong> Choose from different AI models
                for varied analysis.
              </li>
            </ul>
          </div>

          {/* Getting Started */}
          <div id="getting-started" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-[#003153] mb-4">
              Getting Started
            </h2>
            <ol className="list-decimal ml-6 space-y-2">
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
          </div>

          {/* Tech Stack */}
          <div id="tech-stack" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-[#003153] mb-4">
              Tech Stack
            </h2>
            <ul className="list-disc ml-6 space-y-1">
              <li>Frontend: React.js</li>
              <li>Backend: Python Flask</li>
              <li>Database: MySQL</li>
              <li>Machine Learning: TensorFlow 2.8.0</li>
              <li>Cloud Storage: Google Cloud</li>
            </ul>
          </div>

          {/* API Docs */}
          <div id="api-docs" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-[#003153] mb-4">
              API Documentation
            </h2>
            <a
              href="https://www.tensorflow.org/api_docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0EA5E9] hover:text-[#0284C7] underline"
            >
              TensorFlow API Documentation →
            </a>
          </div>
        </section>
      </main>

      {/* RIGHT SIDEBAR */}
      <aside className="lg:w-1/5 bg-white border-l border-[#E2E8F0] p-6 shadow-sm">
        <div className="sticky top-24">
          <h3 className="text-lg font-bold text-[#003153] mb-4">
            On This Page
          </h3>
          <ul className="space-y-2 text-sm text-[#334155]">
            <li>
              <a href="#overview" className="hover:text-[#0EA5E9] transition">
                Overview
              </a>
            </li>
            <li>
              <a href="#features" className="hover:text-[#0EA5E9] transition">
                Key Features
              </a>
            </li>
            <li>
              <a
                href="#getting-started"
                className="hover:text-[#0EA5E9] transition"
              >
                Getting Started
              </a>
            </li>
            <li>
              <a href="#tech-stack" className="hover:text-[#0EA5E9] transition">
                Tech Stack
              </a>
            </li>
            <li>
              <a href="#api-docs" className="hover:text-[#0EA5E9] transition">
                API Docs
              </a>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
};

export default Resources;
