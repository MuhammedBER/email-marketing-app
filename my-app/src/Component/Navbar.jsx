import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { href: "#features", label: "Features" },
    { href: "#pricing", label: "Pricing" },
    { href: "#contact-us", label: "Contact" },
  ];

  return (
    <nav className="bg-white shadow-md p-4 flex justify-between items-center sticky w-full z-20 top-0">
      <div className="flex items-center space-x-6">
        <Link
          to="/"
          className="text-2xl font-bold text-indigo-600 hover:text-indigo-800 transition-colors duration-300"
        >
          MailStream
        </Link>
        <div className="hidden md:flex space-x-6">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-300"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>

      {/* Desktop Buttons */}
      <div className="hidden md:flex items-center space-x-4">
        <Link
          to="/auth/Login"
          className="px-4 py-2 border border-indigo-600 text-indigo-600 rounded-md hover:bg-indigo-50 transition-all duration-300 font-semibold"
        >
          Login
        </Link>
        <Link
          to="/auth/Register"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-all duration-300 font-semibold shadow-md"
        >
          Sign Up Free
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden">
        <button onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
          {isOpen ? (
            <FaTimes className="h-6 w-6 text-gray-700" />
          ) : (
            <FaBars className="h-6 w-6 text-gray-700" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`absolute top-full left-0 w-full bg-white shadow-md md:hidden ${
          isOpen ? "block" : "hidden"
        }`}
      >
        <div className="flex flex-col items-center p-4 space-y-4">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-gray-600 hover:text-indigo-600 font-medium"
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/auth/Login"
            className="w-full text-center px-4 py-2 border border-indigo-600 text-indigo-600 rounded-md hover:bg-indigo-50 font-semibold"
            onClick={() => setIsOpen(false)}
          >
            Login
          </Link>
          <Link
            to="/auth/Register"
            className="w-full text-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-semibold"
            onClick={() => setIsOpen(false)}
          >
            Sign Up Free
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
