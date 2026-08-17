import { useState } from "react";
import EstimatorPage from "./pages/EstimatorPage";
import AdminLogin from "./pages/AdminLogin";
import OwnerDashboard from "./pages/OwnerDashboard";

function App() {
  const [currentPage, setCurrentPage] = useState("estimator");

  const [adminToken, setAdminToken] = useState(
    localStorage.getItem("adminToken") || ""
  );

  const handleLoginSuccess = (token) => {
    setAdminToken(token);
    setCurrentPage("admin");
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setAdminToken("");
    setCurrentPage("estimator");
  };

  if (currentPage === "login") {
    return (
      <AdminLogin
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  if (currentPage === "admin" && adminToken) {
    return (
      <OwnerDashboard
        token={adminToken}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <>
      <nav>
        <button onClick={() => setCurrentPage("estimator")}>
          Get Estimate
        </button>

        <button onClick={() => setCurrentPage("login")}>
          Owner Login
        </button>
      </nav>

      <EstimatorPage />
    </>
  );
}

export default App;