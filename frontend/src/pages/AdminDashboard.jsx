import { useEffect, useState } from "react";
import axios from "../services/api";
import { Link } from "react-router-dom";
// --- ICONS IMPORT ---
import { FaMoneyBillWave, FaShoppingBag, FaChartLine } from "react-icons/fa"; // For Cards
import { CheckCircle, XCircle, Truck, AlertOctagon } from "lucide-react";     // For Table Actions
import { toast } from "react-toastify";

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Stats State
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [activeOrders, setActiveOrders] = useState(0);
  
  // Breakdown Stats
  const [successCount, setSuccessCount] = useState(0);
  const [failCount, setFailCount] = useState(0);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get("/order/admin/all");
      setOrders(data);
      calculateStats(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load dashboard data");
      setLoading(false);
    }
  };

  const calculateStats = (orderList) => {
    // 1. Total Revenue
    const revenue = orderList
      .filter(order => ["CONFIRMED", "SHIPPED", "DELIVERED"].includes(order.orderStatus))
      .reduce((sum, order) => sum + order.totalAmount, 0);

    // 2. Active Orders
    const active = orderList.filter(order => ["CONFIRMED", "SHIPPED"].includes(order.orderStatus)).length;

    // 3. Success (Delivered)
    const success = orderList.filter(order => order.orderStatus === "DELIVERED").length;

    // 4. Failed (Cancelled/Created)
    const failed = orderList.filter(order => ["CREATED", "CANCELLED"].includes(order.orderStatus)).length;

    setTotalRevenue(revenue);
    setTotalOrders(orderList.length);
    setActiveOrders(active);
    setSuccessCount(success);
    setFailCount(failed);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await axios.put(`/order/admin/status/${orderId}?status=${newStatus}`);
      toast.success(`Order #${orderId} marked as ${newStatus}`);
      fetchOrders(); 
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "CREATED": 
      case "CANCELLED": return "bg-red-50 text-red-600 border-red-100";
      case "CONFIRMED": return "bg-blue-100 text-blue-700 border-blue-200";
      case "SHIPPED": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "DELIVERED": return "bg-green-100 text-green-700 border-green-200";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status) => {
    if (status === "CREATED") return "CANCELLED"; 
    return status;
  };

  if (loading) return <div className="p-10 text-center">Loading Admin Dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

      {/* --- STATS CARDS (Restored Style) --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        
        {/* CARD 1: REVENUE (GREEN) */}
        <div className="bg-green-100 p-6 rounded-xl border border-green-200 flex items-center gap-4 shadow-sm">
          <FaMoneyBillWave className="text-3xl text-green-700" />
          <div>
            <p className="text-gray-600 font-medium">Total Revenue</p>
            <h2 className="text-2xl font-bold text-gray-800">₹{totalRevenue.toLocaleString()}</h2>
          </div>
        </div>

        {/* CARD 2: TOTAL ORDERS (BLUE) */}
        <div className="bg-blue-100 p-6 rounded-xl border border-blue-200 shadow-sm">
          <div className="flex items-center gap-4 mb-2">
             <FaShoppingBag className="text-3xl text-blue-700" />
             <div>
               <p className="text-gray-600 font-medium">Total Orders</p>
               <h2 className="text-2xl font-bold text-gray-800">{totalOrders}</h2>
             </div>
          </div>
          {/* Breakdown Stats */}
          <div className="flex gap-3 text-xs font-bold pl-12">
             <span className="text-green-700 bg-white px-2 py-0.5 rounded border border-green-200">
               {successCount} Success
             </span>
             <span className="text-red-600 bg-white px-2 py-0.5 rounded border border-red-200">
               {failCount} Failed
             </span>
          </div>
        </div>

        {/* CARD 3: ACTIVE ORDERS (PURPLE) */}
        <div className="bg-purple-100 p-6 rounded-xl border border-purple-200 flex items-center gap-4 shadow-sm">
          <FaChartLine className="text-3xl text-purple-700" />
          <div>
            <p className="text-gray-600 font-medium">Active Orders</p>
            <h2 className="text-2xl font-bold text-gray-800">{activeOrders}</h2>
          </div>
        </div>

      </div>

      {/* ORDERS TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="font-bold text-gray-700">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Payment Info</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.orderId} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium text-gray-900">#{order.orderId}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{order.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{order.orderDate}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="block font-medium text-gray-700">
                      {order.paymentMethod || "N/A"}
                    </span>
                    <span className="text-xs text-gray-400">
                      {order.razorpayOrderId ? `Txn: ${order.razorpayOrderId}` : ""}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-800">₹{order.totalAmount}</td>
                  
                  {/* STATUS BADGE */}
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center w-fit gap-1 ${getStatusColor(order.orderStatus)}`}>
                       {(order.orderStatus === "CREATED" || order.orderStatus === "CANCELLED") && <AlertOctagon size={12} />}
                       {getStatusLabel(order.orderStatus)}
                    </span>
                  </td>
                  
                  {/* ACTION BUTTONS */}
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                       {order.orderStatus === "CONFIRMED" && (
                         <>
                           <button 
                             onClick={() => handleStatusUpdate(order.orderId, "SHIPPED")}
                             className="p-1.5 text-orange-600 hover:bg-orange-50 rounded"
                             title="Mark as Shipped"
                           >
                             <Truck size={18} />
                           </button>
                           <button 
                             onClick={() => handleStatusUpdate(order.orderId, "CANCELLED")}
                             className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                             title="Cancel Order"
                           >
                             <XCircle size={18} />
                           </button>
                         </>
                       )}

                       {order.orderStatus === "SHIPPED" && (
                           <button 
                             onClick={() => handleStatusUpdate(order.orderId, "DELIVERED")}
                             className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                             title="Mark as Delivered"
                           >
                             <CheckCircle size={18} />
                           </button>
                       )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;