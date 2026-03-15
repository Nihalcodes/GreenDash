import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, reset } from "../redux/authSlice";
import { getCart } from "../redux/cartSlice";
// --- LUCIDE IMPORTS ---
import { Leaf, ShoppingCart, User, Store, ShieldCheck, LogOut } from "lucide-react";

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Access Global State
  const { user } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  // Helper Variables to Identify Role
  const isSeller = user?.roles?.includes("ROLE_SELLER");
  const isAdmin = user?.roles?.includes("ROLE_ADMIN");

  // Fetch Cart only if user is logged in AND is a Customer (not admin/seller)
  useEffect(() => {
    if (user && !isSeller && !isAdmin) {
      dispatch(getCart());
    }
  }, [user, isSeller, isAdmin, dispatch]);

  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate("/");
  };

  // Calculate Total Quantity of items in cart
  const cartItemCount = cart?.products?.reduce((total, item) => total + item.quantity, 0) || 0;

  return (
    <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center z-50 sticky top-0">
      {/* Logo Section */}
      <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-[var(--primary)] hover:opacity-80 transition">
        <Leaf size={28} /> GreenDash
      </Link>

      {/* Navigation Links */}
      <div className="flex items-center gap-6 text-lg font-medium text-gray-700">
        <Link to="/" className="hover:text-[var(--primary)] transition">Home</Link>
        <Link to="/shop" className="hover:text-[var(--primary)] transition">Shop</Link>

        {/* --- CART ICON (HIDDEN FOR ADMIN & SELLER) --- */}
        {!isAdmin && !isSeller && (
          <Link to="/cart" className="relative hover:text-[var(--primary)] transition">
            <ShoppingCart size={24} />
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                {cartItemCount}
              </span>
            )}
          </Link>
        )}

        {/* Dynamic Auth Section */}
        {user ? (
          <div className="flex items-center gap-4">

            {/* 1. ADMIN LINK (Only for Admins) */}
            {isAdmin && (
              <Link to="/admin/dashboard" className="flex items-center gap-1 text-purple-600 font-bold hover:bg-purple-50 px-3 py-1 rounded transition text-sm border border-purple-200">
                <ShieldCheck size={16} /> Admin
              </Link>
            )}

            {/* 2. SELLER LINK (Only for Sellers) */}
            {isSeller && (
              <Link to="/seller/dashboard" className="flex items-center gap-1 text-orange-600 font-bold hover:bg-orange-50 px-3 py-1 rounded transition text-sm border border-orange-200">
                <Store size={16} /> Inventory
              </Link>
            )}

            {/* 3. MY ORDERS (HIDDEN FOR ADMIN & SELLER) */}
            {!isAdmin && !isSeller && (
              <Link to="/my-orders" className="text-gray-700 hover:text-[var(--primary)] text-sm font-medium transition">
                My Orders
              </Link>
            )}

            {/* User Greeting */}
            <span className="text-sm text-gray-400 hidden lg:block border-l pl-4 border-gray-300">
              Hi, {user.username}
            </span>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="bg-red-500 text-white px-4 py-1.5 rounded-lg hover:bg-red-600 transition text-sm font-bold shadow-sm flex items-center gap-1"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        ) : (
          /* GUEST VIEW */
          <div className="flex gap-4">
            <Link to="/login" className="flex items-center gap-1 hover:text-[var(--primary)] transition">
              <User size={20} /> Login
            </Link>
            <Link to="/register" className="bg-[var(--primary)] text-white px-4 py-1.5 rounded-lg hover:bg-green-800 transition text-sm font-bold shadow-md">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;