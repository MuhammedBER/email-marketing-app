import React from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import { Link } from "react-router-dom";

const PricingSection = () => {
  const plans = [
    {
      name: "Starter",
      price: "Free",
      period: "forever",
      features: [
        { text: "Up to 30 automated emails/day", included: true },
        { text: "1 sender email address", included: true },
        { text: "1 email template", included: true },
        { text: "Fixed sending interval (every 5 mins)", included: true },
        { text: "Max 50 contacts", included: true },
        { text: "Basic tracking (sent status only)", included: true },
        { text: "Email support (48h response)", included: true },
        { text: '"Sent with MailStream" watermark', included: true },
        { text: "API Access", included: false },
        { text: "A/B Testing", included: false },
      ],
      cta: "Get Started",
      ctaLink: "/auth/register",
      highlighted: false,
    },
    {
      name: "Pro",
      price: "$19.99",
      period: "per month",
      features: [
        { text: "Unlimited automated emails", included: true },
        { text: "Up to 10 sender email addresses", included: true },
        { text: "Unlimited templates", included: true },
        {
          text: "Custom sending interval (1-10 mins) or scheduled",
          included: true,
        },
        { text: "Unlimited contacts", included: true },
        { text: "Advanced tracking (opens, clicks, bounces)", included: true },
        { text: "Dynamic fields (e.g., {FirstName})", included: true },
        { text: "Priority support (email + live chat <1h)", included: true },
        { text: "No watermark (white-label)", included: true },
        { text: "API Access", included: true },
        { text: "A/B Testing", included: true },
      ],
      cta: "Upgrade Now",
      ctaLink: null,
      highlighted: true,
    },
  ];

  return (
    <section id="pricing" className="py-12 md:py-20 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3">
            Choose Your Plan
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            Start free, upgrade anytime.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row justify-center gap-6 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`flex-1 min-w-0 rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl ${
                plan.highlighted
                  ? "border-2 border-indigo-600 transform lg:-translate-y-2"
                  : "border border-gray-200"
              }`}
            >
              <div
                className={`p-6 sm:p-8 ${
                  plan.highlighted
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-gray-800"
                }`}
              >
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold">{plan.price}</span>
                  <span className="text-lg opacity-80 ml-1">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start">
                      {feature.included ? (
                        <FaCheck
                          className={`mt-1 mr-2 flex-shrink-0 ${
                            plan.highlighted ? "text-white" : "text-green-500"
                          }`}
                        />
                      ) : (
                        <FaTimes className="mt-1 mr-2 flex-shrink-0 text-red-500" />
                      )}
                      <span className="text-sm sm:text-base">
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>

                {plan.ctaLink ? (
                  <Link
                    to={plan.ctaLink}
                    className={`block w-full py-3 px-6 rounded-lg font-bold text-center ${
                      plan.highlighted
                        ? "bg-white text-indigo-600 hover:bg-gray-100"
                        : "bg-indigo-600 text-white hover:bg-indigo-700"
                    } transition-colors duration-300 shadow-md`}
                  >
                    {plan.cta}
                  </Link>
                ) : (
                  <button
                    className={`w-full py-3 px-6 rounded-lg font-bold ${
                      plan.highlighted
                        ? "bg-white text-indigo-600"
                        : "bg-indigo-600 text-white"
                    } shadow-md cursor-default`}
                  >
                    {plan.cta}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
