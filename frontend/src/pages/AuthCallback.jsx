import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function AuthCallback() {
  useEffect(() => {
    // Retired callbacks must never consume a token supplied in a URL.
    window.history.replaceState(window.history.state, '', '/auth/callback');
  }, []);
  return (
    <div className="bg-white min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-ink/60 mb-4">Please sign in using the Google button on the login page.</p>
        <Link to="/login" className="text-violet font-medium">Back to login</Link>
      </div>
    </div>
  );
}
