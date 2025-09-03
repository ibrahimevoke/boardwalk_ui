import React from "react";
import { Link } from "react-router-dom";

const PageNotFound = () => {
  return (
    <div className="h-screen text-center default-page-container p-4">
      <h1 className="text-6xl font-bold status-text">404</h1>
      <h2 className="text-2xl font-semibold mt-2 page-not-found-text">
        Page Not Found
      </h2>
      <p className="mt-2 default-not-found">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="mt-4 px-6 py-2">
        Go to Home
      </Link>
    </div>
  );
};

export default PageNotFound;
