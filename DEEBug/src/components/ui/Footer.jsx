import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const links = [
    { label: "Privacy", path: "/privacy" },
    { label: "Terms", path: "/terms" },
    { label: "Security", path: "/security" },
    { label: "Contact", path: "/contact" }, // <-- your new page
  ];

  return (
    <footer className="bg-[#F1F5F9] border-t border-[#E2E8F0] py-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-6 gap-4 text-[#475569] text-base font-[Manrope]">
        <p className="font-medium">
          © {currentYear} DEE­Bug™. All rights reserved.
        </p>
        <div className="flex flex-wrap justify-center gap-8">
          {links.map(({ label, path }) => (
            <Link
              key={label}
              to={path}
              className="hover:text-[#0EA5E9] transition-colors duration-150 font-medium"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;