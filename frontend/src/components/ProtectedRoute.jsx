// frontend/src/components/ProtectedRoute.jsx
// Wraps pages that require login — redirects to /login if not authenticated
// Usage in App.jsx:
//   <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    // User not logged in — send to login page
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
