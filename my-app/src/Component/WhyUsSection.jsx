import React from "react";
import { FaPaintBrush, FaRobot, FaChartLine } from "react-icons/fa";

const WhyUsSection = () => {
  const features = [
    {
      icon: <FaPaintBrush />,
      title: "Drag & Drop Builder",
      description:
        "Create stunning, responsive emails in minutes with our easy-to-use drag-and-drop editor.",
    },
    {
      icon: <FaRobot />,
      title: "Powerful Automation",
      description:
        "Set up automated workflows for welcome series, abandoned carts, and more to engage subscribers 24/7.",
    },
    {
      icon: <FaChartLine />,
      title: "Insightful Analytics",
      description:
        "Track your performance with detailed reports on open rates, click-throughs, and revenue.",
    },
  ];

  return (
    <section id="features" className="py-20 bg-white text-center">
      <h2 className="text-4xl font-bold text-gray-800 mb-12">
        Everything You Need to Succeed
      </h2>
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 px-8">
        {features.map((feature, index) => (
          <div
            key={index}
            className="p-8 bg-gray-50 rounded-lg shadow-lg transform hover:scale-105 transition-transform duration-300"
          >
            <div className="text-indigo-600 text-5xl mb-4 inline-block">
              {feature.icon}
            </div>
            <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
            <p className="text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WhyUsSection;
