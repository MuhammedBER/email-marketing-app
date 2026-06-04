import { Outlet, useLocation, useNavigate } from "react-router-dom";

const AuthView = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine if the current page is the login page by checking the URL path.
  // Using toLowerCase() makes the check case-insensitive, fixing the navigation bug.
  const isLoginPage = location.pathname.toLowerCase().includes("/login");

  // Handles navigation between the Login and Register pages.
  const change = () => {
    if (isLoginPage) {
      navigate("/Auth/Register");
    } else {
      navigate("/Auth/login");
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-100 p-4 font-sans">
      <div
        className="
          flex 
          w-full
          max-w-sm
          md:max-w-4xl
          flex-col 
          md:flex-row
          mx-auto 
          bg-white 
          rounded-xl 
          shadow-2xl 
          overflow-hidden
          transform 
          transition-all 
          duration-700 
          ease-in-out
        "
      >
        {/* Main content area for the Login or Register form */}
        <div className="flex-1 p-6 md:p-8">
          <Outlet />
        </div>

        {/* Side panel that toggles between welcome messages */}
        {/* This is hidden on small screens and visible on medium screens and up */}
        <div
          className="
            hidden
            md:flex
            flex-1 
            bg-gradient-to-br from-indigo-600 to-purple-700 
            text-white 
            p-8 
            flex-col 
            items-center 
            justify-center 
            text-center
            transition-all 
            duration-700 
            ease-in-out
            group
          "
        >
          {/* The Title, Subtitle, and Button text are now dynamic based on the current page */}
          <h1
            className="
              text-4xl 
              font-extrabold 
              mb-4 
              tracking-tight 
              group-hover:text-amber-300 
              transition-colors 
              duration-300
            "
          >
            {isLoginPage ? "Hello, Friend!" : "Welcome Back!"}
          </h1>
          <h3
            className="
              text-lg 
              font-light 
              mb-6 
              opacity-90 
              group-hover:opacity-100 
              transition-opacity 
              duration-300
            "
          >
            {isLoginPage
              ? "Enter your personal details and start your journey with us"
              : "To keep connected with us please login with your personal info"}
          </h3>
          <button
            onClick={change}
            className="
              px-8 py-3 
              bg-white 
              text-indigo-700 
              font-semibold 
              rounded-full 
              shadow-md 
              hover:bg-indigo-100 
              hover:shadow-lg 
              transform 
              hover:scale-105 
              transition-all 
              duration-300 
              ease-in-out
              focus:outline-none focus:ring-4 focus:ring-indigo-300 focus:ring-opacity-75
            "
          >
            {isLoginPage ? "Sign Up" : "Log In"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
