import { Link } from "react-router";

const NotFound = () => {
    return (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-white gap-4">
            <h1 className="text-6xl font-extrabold text-gray-900">404</h1>
            <p className="text-gray-500 text-lg">Page not found</p>
            <Link
                to="/dashboard"
                className="mt-4 px-6 py-2.5 bg-[#eab308] text-[#052c14] font-semibold rounded-xl hover:bg-[#d9a307] transition-colors"
            >
                Back to Dashboard
            </Link>
        </div>
    );
};

export default NotFound;
