import React from "react";
import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaInstagram,
} from "react-icons/fa";

const Footer = () => {
  const socialLinks = [
    { href: "#", icon: <FaFacebookF />, label: "Facebook" },
    { href: "#", icon: <FaTwitter />, label: "Twitter" },
    { href: "#", icon: <FaLinkedinIn />, label: "LinkedIn" },
    { href: "#", icon: <FaInstagram />, label: "Instagram" },
  ];

  return (
    <footer className="bg-gray-800 text-white py-12">
      <div className="container mx-auto px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
        <div>
          <h3 className="text-2xl font-bold mb-4 text-indigo-400">
            MailStream
          </h3>
          <p className="text-gray-400 mb-4">Follow us on social media:</p>
          <div className="flex justify-center md:justify-start space-x-4">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-gray-400 hover:text-white transition-colors duration-300 text-xl"
                aria-label={link.label}
              >
                {link.icon}
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-xl font-bold mb-4">Quick Links</h3>
          <ul className="space-y-2">
            <li>
              <a
                href="#features"
                className="text-gray-400 hover:text-white transition-colors duration-300"
              >
                Features
              </a>
            </li>
            <li>
              <a
                href="#pricing"
                className="text-gray-400 hover:text-white transition-colors duration-300"
              >
                Pricing
              </a>
            </li>
            <li>
              <a
                href="#contact-us"
                className="text-gray-400 hover:text-white transition-colors duration-300"
              >
                Contact Us
              </a>
            </li>
            <li>
              <Link
                to="/auth/login"
                className="text-gray-400 hover:text-white transition-colors duration-300"
              >
                Login
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-xl font-bold mb-4">Stay Updated</h3>
          <p className="text-gray-400 mb-4">
            Subscribe to our newsletter for the latest tips and updates.
          </p>
          <form className="flex">
            <input
              type="email"
              placeholder="Your email"
              className="p-3 rounded-l-md flex-grow focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
            />
            <button
              type="submit"
              className="bg-indigo-600 text-white p-3 rounded-r-md hover:bg-indigo-700 transition-colors duration-300 font-semibold"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
      <div className="text-center text-gray-500 text-sm mt-12 border-t border-gray-700 pt-8">
        &copy; {new Date().getFullYear()} MailStream. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
