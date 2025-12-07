/**
 * LandingPage - The main landing page for the application.
 * This page introduces the DEEBug website and encourage users
 * toward trying the demo through Projects.
 * @returns The rendered landing page layout.
 */
const LandingPage = () => {
    return (
        <div className="min-h-screen flex flex-col bg-[#F7FAFC] text-[#0F172A] font-[Manrope]">
            {/* MAIN CONTENT */}
            <main className="flex-1">
                {/* HERO SECTION */}
                <section className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between py-20 px-6 gap-10">
                    <div className="max-w-xl text-center md:text-left space-y-6">
                        <h1 className="text-5xl font-extrabold leading-tight text-[#0F172A]">
                            Find and fix AI failures fast.
                        </h1>
                        <p className="text-lg text-[#334155]">
                            Analyze outputs, trace root causes, and apply targeted fixes with AI guidance.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start mt-6">
                            <button className="bg-[#0EA5E9] text-white font-semibold px-6 py-3 rounded-md hover:bg-[#0284C7] transition">
                                Try the demo
                            </button>
                            <button className="border border-[#0EA5E9] text-[#0EA5E9] font-semibold px-6 py-3 rounded-md hover:bg-[#E0F2FE] transition h-[48px] flex items-center justify-center">
                                View docs
                            </button>
                        </div>
                    </div>

                    <div className="w-full md:w-[50%]">
                        <video
                            src="/demo.mp4"
                            alt="DEEBug editor and diagnosis panel"
                            className="w-full rounded-lg shadow-md"
                            controls
                            muted
                            loop
                        />
                    </div>
                </section>

                {/* VALUE BLOCKS */}
                <section className="max-w-6xl mx-auto px-6 pb-20 grid sm:grid-cols-3 gap-8 text-center">
                    <OutcomeCard
                        title="Analyze"
                        text="Run evaluations and spot failure patterns."
                        iconSrc="/Analyze Icon 1.png"
                    />
                    <OutcomeCard
                        title="Diagnose"
                        text="Surface likely root causes with explainable signals."
                        iconSrc="/Diagnose Icon.png"
                    />
                    <OutcomeCard
                        title="Fix"
                        text="Apply targeted changes and verify gains."
                        iconSrc="/Fix Icon.png"
                    />
                </section>
            </main>
        </div>
    );
};

const OutcomeCard = ({ title, text, iconSrc }) => (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 shadow-sm hover:shadow-md transition">
        <div className="flex justify-center mb-2">
            <img src={iconSrc} alt={`${title} icon`} className="h-14 w-auto" />
        </div>
        <h3 className="text-xl font-semibold mb-2 text-[#0F172A]">{title}</h3>
        <p className="text-[#334155]">{text}</p>
    </div>
);

export default LandingPage;
