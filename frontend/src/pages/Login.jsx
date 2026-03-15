import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { login, logout, reset } from "../redux/authSlice";
import { FaSignInAlt } from "react-icons/fa";

const Login = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    loginAs: "ROLE_CUSTOMER", // Default login role
  });

  const { username, password, loginAs } = formData;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }

    // Role Enforcement Logic
    if (isSuccess || user) {
      // 1. Check if the user actually has the role they tried to login as
      if (user.roles && user.roles.includes(loginAs)) {
        
        // 2. Redirect based on the selected role
        if (loginAs === "ROLE_ADMIN") {
          navigate("/admin/dashboard");
        } else if (loginAs === "ROLE_SELLER") {
          navigate("/seller/dashboard");
        } else {
          navigate("/shop");
        }
        
      } else {
        // 3. If they don't have the role, log them out immediately
        toast.error(`You do not have a ${loginAs.replace('ROLE_', '')} account.`);
        dispatch(logout());
        dispatch(reset());
      }
    }

    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch, loginAs]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const userData = {
      username,
      password,
    };
    dispatch(login(userData));
  };

  if (isLoading) {
    return <div className="text-center mt-20 text-2xl font-bold text-[var(--primary)]">Authenticating...</div>;
  }

  return (
    <div className="flex justify-center items-center h-[80vh] bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96 border border-gray-100">
        <div className="text-center mb-6">
          <FaSignInAlt className="text-4xl text-[var(--primary)] mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-gray-800">Welcome Back</h1>
          <p className="text-gray-500 text-sm">Login to your account</p>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            id="username"
            name="username"
            value={username}
            placeholder="Enter your username"
            onChange={onChange}
            required
          />
          <input
            type="password"
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            id="password"
            name="password"
            value={password}
            placeholder="Enter password"
            onChange={onChange}
            required
          />

          {/* Login As Selection */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-bold text-gray-700 ml-1">Login as:</label>
            <select
              name="loginAs"
              value={loginAs}
              onChange={onChange}
              className="p-3 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="ROLE_CUSTOMER">Customer</option>
              <option value="ROLE_SELLER">Seller</option>
              <option value="ROLE_ADMIN">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-[var(--primary)] text-white py-3 rounded-lg font-bold hover:bg-green-800 transition shadow-md"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600 text-sm">
          New here?{" "}
          <Link to="/register" className="text-[var(--primary)] font-bold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;