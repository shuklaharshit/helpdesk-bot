import { Link } from 'react-router-dom';
import { useAuth } from '../lib/useAuth';

export default function Header() {
  const { user, signIn, signOut } = useAuth();

  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4 max-w-4xl">
        <div className="flex items-center justify-between">
          <nav className="flex gap-6">
            <Link to="/" className="text-lg font-semibold text-gray-900 hover:text-blue-600">
              Chat
            </Link>
            <Link to="/metrics" className="text-lg font-semibold text-gray-900 hover:text-blue-600">
              Metrics
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-gray-600">{user.email}</span>
                <button
                  onClick={signOut}
                  className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={signIn}
                className="px-4 py-2 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-md"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
