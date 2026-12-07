import { useEffect, useState } from "react";
import { Container, Table, Badge, Button, Modal } from "react-bootstrap";
import { motion } from "framer-motion";
import { FaFileInvoice, FaUndo, FaEye, FaMapMarkerAlt } from "react-icons/fa"; // Added FaMapMarkerAlt
import axios from "axios";

import "./order.css";
import Header from "../../component/header/header";
import Sidebar from "../../component/sidebar/sidebar";

const API = window.location.hostname === "localhost" 
  ? "http://localhost:7000" 
  : "https://admin.soulliqo.com";

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [viewOrder, setViewOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const res = await axios.get(`${API}/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const formatted = res.data.orders.map((order) => {
        const productNames = order.items.map((i) => {
          if (i.type === "box") {
            return i.name || "Custom Box";
          }
          return i.name || i.product?.ProductName || i.product?.name || "Product";
        }).join(", ");

        return {
          _id: order._id,
          customer: order.address
            ? `${order.address.firstName || ""} ${order.address.lastName || ""}`.trim() || "Guest"
            : "Guest",
          email: order.address?.email || "N/A",
          mobile: order.address?.mobile || "N/A", // Added mobile
          address: order.address, // ✅ Saving the full address object
          products: productNames,
          payment: order.payment?.status || "Paid",
          total: `₹${order.totalAmount}`,
          delivery: order.status,
          createdAt: order.createdAt,
          rawItems: order.items, 
        };
      });

      setOrders(formatted);
    } catch (error) {
      console.error("Failed to load orders", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeliveryChange = async (orderId, status) => {
    try {
      const token = localStorage.getItem("adminToken");
      await axios.put(
        `${API}/admin/orders/${orderId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, delivery: status } : order
        )
      );
    } catch (err) {
      alert("Failed to update delivery status");
    }
  };

  // ✅ INVOICE DOWNLOAD FUNCTION
  const handleDownloadInvoice = (order) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${order._id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; }
            h1 { color: #333; }
            .address-block { margin-bottom: 20px; padding: 10px; background: #f9f9f9; border-left: 4px solid #007bff; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>Invoice</h1>
          <p><strong>Order ID:</strong> ${order._id}</p>
          
          <div class="address-block">
            <h3>Shipping Address</h3>
            <p>
              <strong>${order.address?.firstName || ""} ${order.address?.lastName || ""}</strong><br/>
              ${order.address?.street || ""}<br/>
              ${order.address?.city || ""}, ${order.address?.state || ""} ${order.address?.pincode || ""}<br/>
              <strong>Phone:</strong> ${order.address?.mobile || "N/A"}<br/>
              <strong>Email:</strong> ${order.address?.email || "N/A"}
            </p>
          </div>

          <p><strong>Total:</strong> ${order.total}</p>
          <h3>Items</h3>
          <table>
            <tr><th>Item</th><th>Quantity</th></tr>
            ${order.rawItems.map(item => `
              <tr>
                <td>${item.type === 'box' ? item.name : item.product?.name || 'Product'}</td>
                <td>${item.quantity}</td>
              </tr>
            `).join('')}
          </table>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <>
      <Header />
      <div className="admin-layout">
        <Sidebar />
        <main className="admin-content">
          <Container fluid>
            <motion.h4 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
              Orders
            </motion.h4>

            {loading ? (
              <p>Loading orders...</p>
            ) : (
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="table-wrapper">
                <Table responsive bordered hover className="orders-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Products</th>
                      <th>Payment</th>
                      <th>Total</th>
                      <th>Delivery</th>
                      <th>Invoice / Refund</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order, index) => (
                      <motion.tr key={order._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                        <td>{order._id}</td>
                        <td>{order.customer}</td>
                        <td>{order.products}</td>
                        <td><Badge bg="success">{order.payment}</Badge></td>
                        <td>{order.total}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={order.delivery}
                            onChange={(e) => handleDeliveryChange(order._id, e.target.value)}
                            disabled={order.delivery === "Delivered"}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="action-buttons">
                          <Button size="sm" variant="outline-primary" onClick={() => setViewOrder(order)}>
                            <FaEye />
                          </Button>

                          <Button 
                            size="sm" 
                            variant="outline-success"
                            onClick={() => handleDownloadInvoice(order)}
                          >
                            <FaFileInvoice />
                          </Button>

                          <Button size="sm" variant="outline-danger">
                            <FaUndo />
                          </Button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </Table>
              </motion.div>
            )}
          </Container>
        </main>
      </div>

      {/* ===== VIEW ORDER MODAL ===== */}
      <Modal show={!!viewOrder} onHide={() => setViewOrder(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Order Details</Modal.Title>
        </Modal.Header>

        {viewOrder && (
          <Modal.Body>
            <p><strong>Order ID:</strong> {viewOrder._id}</p>
            <p><strong>Status:</strong> <Badge bg="warning">{viewOrder.delivery}</Badge></p>
            <p><strong>Total:</strong> {viewOrder.total}</p>
            
            <hr />

            {/* ✅ ADDED SHIPPING ADDRESS SECTION */}
            <h6><FaMapMarkerAlt className="me-2 text-danger" />Shipping Address</h6>
            <div className="bg-light p-3 rounded mb-4" style={{ fontSize: "0.9rem" }}>
              <div className="fw-bold fs-6">
                {viewOrder.address?.firstName || "Guest"} {viewOrder.address?.lastName || ""}
              </div>
              <div className="text-muted mt-1">
                {viewOrder.address?.street || "No street provided"}<br />
                {viewOrder.address?.city || ""}, {viewOrder.address?.state || ""} - {viewOrder.address?.pincode || ""}
              </div>
              <div className="mt-2">
                <strong>Mobile:</strong> {viewOrder.address?.mobile || "N/A"} <br />
                <strong>Email:</strong> {viewOrder.address?.email || "N/A"}
              </div>
            </div>

            <hr />
            <h6>Items Ordered:</h6>
            <Table borderless size="sm">
              <tbody>
                {viewOrder.rawItems?.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ width: "70%" }}>
                      {item.type === "box" ? (
                        <>
                          <strong>{item.name}</strong>
                          <ul className="mb-0 mt-1 ps-3 text-muted" style={{ fontSize: "0.85rem" }}>
                            {item.products?.map((choc, cIdx) => {
                              const chocolateName = 
                                choc.name || 
                                choc.product?.ProductName || 
                                choc.product?.name || 
                                `Product ID: ${choc.product?._id || choc.product}`;

                              return (
                                <li key={cIdx}>
                                  {chocolateName} <strong>x{choc.quantity}</strong>
                                </li>
                              );
                            })}
                          </ul>
                        </>
                      ) : (
                        <span>
                          {item.name || item.product?.ProductName || item.product?.name || "Product"}
                        </span>
                      )}
                    </td>
                    <td>Qty: {item.quantity}</td>
                    <td>₹{item.price}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Modal.Body>
        )}

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setViewOrder(null)}>
            Close
          </Button>
          <Button variant="success" onClick={() => handleDownloadInvoice(viewOrder)}>
            <FaFileInvoice className="me-2" /> Download Invoice
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Order;