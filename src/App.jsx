import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./Home";
import PersonPage from "./PersonPage";
import Snow from "./Snow";
import { AuthProvider, useAuth } from "./AuthContext";

function ProtectedRoute({ children }) {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-yellow-300 text-2xl font-kerst">
        Even laden…
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Snow />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/list/:name"
            element={
              <ProtectedRoute>
                <PersonPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
