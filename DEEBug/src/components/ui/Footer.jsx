import React from "react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#F1F5F9] border-t border-[#E2E8F0] py-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-6 gap-4 text-[#475569] text-base font-[Manrope]">
        <p className="font-medium">
          © {currentYear} DEE­Bug™. All rights reserved.
        </p>
        <div className="flex flex-wrap justify-center gap-8">
          {["Privacy", "Terms", "Security", "Docs", "GitHub", "Contact"].map(
            (link) => (
              <a
                key={link}
                href="#"
                className="hover:text-[#0EA5E9] transition-colors duration-150 font-medium"
              >
                {link}
              </a>
            )
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
