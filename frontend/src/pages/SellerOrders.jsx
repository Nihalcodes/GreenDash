import { useEffect, useState } from "react";
import axios from "../services/api";
import { toast } from "react-toastify";
import { FaEdit } from "react-icons/fa";

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch All Orders
  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get("/order/admin/all");
      setOrders(response.data);
      setLoading(false);
    } catch (error) {
      toast.error("Failed to fetch orders");
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`/order/admin/status/${orderId}?status=${newStatus}`);
      toast.success(`Order #${orderId} marked as ${newStatus}`);
      fetchOrders(); // Refresh list
    } catch (error) {
      toast.error("Update failed");
    }
  };

  if (loading) return <div className="text-center mt-20">Loading Dashboard...</div>;

  return (
    <div className="max-w-6xl mx-auto mt-10 px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Seller Dashboard</h1>
      
      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 text-gray-700 text-sm uppercase">
              <th className="p-4 border-b">Order ID</th>
              <th className="p-4 border-b">Customer Email</th>
              <th className="p-4 border-b">Amount</th>
              <th className="p-4 border-b">Status</th>
              <th className="p-4 border-b">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.orderId} className="hover:bg-gray-50 transition border-b last:border-0">
                <td className="p-4 font-bold">#{order.orderId}</td>
                <td className="p-4 text-sm text-gray-600">{order.email}</td>
                <td className="p-4 font-bold text-[var(--primary)]">₹{order.totalAmount}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    order.orderStatus === 'DELIVERED' ? 'bg-green-100 text-green-700' : 
                    order.orderStatus === 'SHIPPED' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {order.orderStatus}
                  </span>
                </td>
                <td className="p-4">
                  <select 
                    className="border rounded p-1 text-sm bg-white"
                    value={order.orderStatus}
                    onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                  >
                    <option value="CREATED">Created</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SellerOrders;