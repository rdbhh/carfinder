import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import AuthProvider from "./context/AuthProvider";
import FavoritesProvider from "./context/FavoritesProvider";
import CompareProvider from "./context/CompareProvider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CompareTray from "./components/CompareTray";
import RequireRole from "./components/RequireRole";
import Home from "./pages/Home";
import Cars from "./pages/Cars";
import Brand from "./pages/Brand";
import Model from "./pages/Model";
import Favorites from "./pages/Favorites";
import Compare from "./pages/Compare";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import MyCars from "./pages/MyCars";
import NotFound from "./pages/NotFound";
import "./App.css";

/** Start every page at the top when the route changes. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <FavoritesProvider>
          <CompareProvider>
            <ScrollToTop />
            <Navbar />
            <main className="main">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/cars" element={<Cars />} />
                <Route path="/brand/:id" element={<Brand />} />
                <Route path="/models/:id" element={<Model />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/compare" element={<Compare />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/my-cars" element={<RequireRole roles={["seller"]}><MyCars /></RequireRole>} />
                <Route path="/admin" element={<RequireRole roles={["admin"]}><Admin /></RequireRole>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
            <CompareTray />
          </CompareProvider>
        </FavoritesProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
