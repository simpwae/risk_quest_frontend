import { Link, useLocation } from "react-router-dom";
import { useAdmin } from "../contexts/AdminContext";

function Header() {
  const location = useLocation();
  const { isAuthenticated, admin, logout } = useAdmin();

  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <header className="bg-white/5 backdrop-blur-lg border-b border-white/10 sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <span className="text-2xl group-hover:animate-bounce">🎯</span>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              QuizMaster
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center space-x-4">
            {!isAdminRoute && (
              <Link
                to="/admin/login"
                className="text-gray-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/10"
              >
                Admin
              </Link>
            )}

            {isAdminRoute && isAuthenticated && (
              <>
                <Link
                  to="/admin"
                  className={`px-3 py-2 rounded-lg transition-all ${
                    location.pathname === "/admin"
                      ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg"
                      : "text-gray-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/questions"
                  className={`px-3 py-2 rounded-lg transition-all ${
                    location.pathname === "/admin/questions"
                      ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg"
                      : "text-gray-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Questions
                </Link>
                <Link
                  to="/admin/history"
                  className={`px-3 py-2 rounded-lg transition-all ${
                    location.pathname === "/admin/history"
                      ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg"
                      : "text-gray-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  History
                </Link>
                <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-white/20">
                  <span className="text-gray-400 text-sm">
                    👤 {admin?.username}
                  </span>
                  <button
                    onClick={logout}
                    className="text-red-400 hover:text-red-300 text-sm px-2 py-1 rounded hover:bg-red-500/20 transition-all"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}

            {isAdminRoute && !isAuthenticated && (
              <Link
                to="/"
                className="text-gray-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/10"
              >
                🎮 Play Game
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;
