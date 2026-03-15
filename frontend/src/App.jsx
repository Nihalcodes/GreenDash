import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AddPlant from "./pages/AddPlant";
import PlantDetails from "./pages/PlantDetails";

// Components
import Navbar from "./components/Navbar";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import MyOrders from "./pages/MyOrders";         // <--- ADD THIS IMPORT
import SellerDashboard from "./pages/SellerDashboard"; // <--- ADD THIS IMPORT
import AdminDashboard from "./pages/AdminDashboard";   // <--- ADD THIS IMPORT
import EditPlant from "./pages/EditPlant";
import PlantChat from "./pages/PlantChat";

function App() {
  return (
    <Router>
      <Navbar />
      <ToastContainer position="bottom-right" />
      
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/add-plant" element={<AddPlant />} />
        <Route path="/edit-plant/:plantId" element={<EditPlant />} />
        <Route path="/plant/:plantId" element={<PlantDetails />} />
        <Route path="/plant/:plantId/ask-genie" element={<PlantChat />} />

        {/* User Routes */}
        <Route path="/my-orders" element={<MyOrders />} />  {/* <--- THIS WAS MISSING */}

        {/* Role-Based Routes */}
        <Route path="/seller/dashboard" element={<SellerDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;