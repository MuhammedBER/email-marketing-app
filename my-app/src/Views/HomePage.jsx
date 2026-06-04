import React from "react";
import Navbar from "../Component/Navbar";
import HeroSection from "../Component/HeroSection";
import WhyUsSection from "../Component/WhyUsSection";
import PricingSection from "../Component/PricingSection"; // Add this line
import ContactUsSection from "../Component/ContactUsSection";
import Footer from "../Component/Footer";
import { Navigate } from "react-router-dom";
import { useStateContext } from "../Context/AuthContext";

const HomePage = () => {
  const { token } = useStateContext();
  if (token) {
    return <Navigate to="/user" replace />;
  }
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <Navbar />
      <main>
        <HeroSection />
        <WhyUsSection />
        <PricingSection /> {/* Add this line */}
        <ContactUsSection />
      </main>
      <Footer />
    </div>
  );
};

export default HomePage;
