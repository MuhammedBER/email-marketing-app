import React from "react";
import { Link } from "react-router-dom";

/**
 * A component to be displayed when a user navigates to a route that does not exist.
 * It shows a 404 error message and provides a link to return to the homepage.
 */
const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center p-4">
      <div className="max-w-md">
        {/* The main 404 error code */}
        <h1 className="text-9xl font-extrabold text-indigo-600 tracking-wider">
          404
        </h1>

        {/* The title of the error message */}
        <h2 className="text-3xl font-semibold text-gray-800 mt-4">
          Page Not Found
        </h2>

        {/* A descriptive message for the user */}
        <p className="text-gray-600 mt-2 mb-8">
          Sorry, we couldn’t find the page you’re looking for. It might have
          been moved or deleted.
        </p>

        {/* A link to navigate the user back to the homepage */}
        <Link
          to="/"
          className="
            px-6 py-3 
            bg-indigo-600 
            text-white 
            font-semibold 
            rounded-full 
            shadow-md 
            hover:bg-indigo-700 
            focus:outline-none 
            focus:ring-4 
            focus:ring-indigo-300 
            focus:ring-opacity-75
            transition-all 
            duration-300 
            ease-in-out
          "
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
