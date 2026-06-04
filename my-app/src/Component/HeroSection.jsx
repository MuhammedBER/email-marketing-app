import React from "react";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section
      id="hero"
      className="relative min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center pt-16"
    >
      <div className="text-center p-8 max-w-3xl">
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
          Effortless Email Marketing, Powerful Results
        </h1>
        <p className="text-lg md:text-xl mb-8 opacity-90">
          Build beautiful campaigns, grow your audience, and drive revenue with
          our intuitive platform. No coding required.
        </p>
        <Link
          to="/auth/register"
          className="inline-block bg-white text-indigo-700 px-8 py-4 rounded-full text-lg font-bold shadow-lg hover:bg-gray-100 hover:scale-105 transition-all duration-300 ease-in-out"
        >
          Start Your Free Trial
        </Link>
      </div>
    </section>
  );
};

export default HeroSection;
