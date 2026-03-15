import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { register, reset } from "../redux/authSlice";
import { FaUserPlus } from "react-icons/fa";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    roleSelection: "customer", // Default selection
  });

  const { username, email, password, roleSelection } = formData;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }

    if (isSuccess) {
      toast.success("Registration/Update Successful! Please Login.");
      navigate("/login");
    }

    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch]);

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
      email,
      password,
      role: [roleSelection], // Backend expects a Set/List of strings
    };

    dispatch(register(userData));
  };

  if (isLoading) {
    return <div className="text-center mt-20 text-2xl font-bold">Processing...</div>;
  }

  return (
    <div className="flex justify-center items-center h-[85vh] bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96 border border-gray-100">
        <div className="text-center mb-6">
          <FaUserPlus className="text-4xl text-[var(--primary)] mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-gray-800">Create Account</h1>
          <p className="text-gray-500 text-sm">Join GreenDash today</p>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            name="username"
            value={username}
            placeholder="Username"
            onChange={onChange}
            required
          />
          <input
            type="email"
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            name="email"
            value={email}
            placeholder="Email Address"
            onChange={onChange}
            required
          />
          <input
            type="password"
            className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            name="password"
            value={password}
            placeholder="Password"
            onChange={onChange}
            required
          />

          {/* Role Selection Dropdown */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-bold text-gray-700 ml-1">I want to register as:</label>
            <select
              name="roleSelection"
              value={roleSelection}
              onChange={onChange}
              className="p-3 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="customer">Customer (Buy Plants)</option>
              <option value="seller">Seller (Sell Plants)</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-[var(--primary)] text-white py-3 rounded-lg font-bold hover:bg-green-800 transition shadow-md"
          >
            Register
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-[var(--primary)] font-bold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;