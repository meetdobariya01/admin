import { useEffect, useMemo, useState } from "react";
import {
  Container,
  Table,
  Badge,
  Button,
  Modal,
  Form,
  Row,
  Col,
  Spinner,
} from "react-bootstrap";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaFileInvoice,
  FaUndo,
  FaEye,
  FaMapMarkerAlt,
  FaSearch,
  FaShoppingBag,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaBoxOpen,
} from "react-icons/fa";
import axios from "axios";

import "./order.css";
import Header from "../../component/header/header";
import Sidebar from "../../component/sidebar/sidebar";

const API =
  window.location.hostname === "localhost"
    ? "http://localhost:7000"
    : "https://admin.soulliqo.com";

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [viewOrder, setViewOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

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
        const productNames = order.items
          .map((item) => {
            if (item.type === "box") {
              return item.name || "Custom Box";
            }

            return (
              item.name ||
              item.product?.ProductName ||
              item.product?.name ||
              "Product"
            );
          })
          .join(", ");

        return {
          _id: order._id,
          customer: order.address
            ? `${order.address.firstName || ""} ${
                order.address.lastName || ""
              }`.trim() || "Guest"
            : "Guest",
          email: order.address?.email || "N/A",
          mobile: order.address?.mobile || "N/A",
          address: order.address,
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
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, delivery: status } : order,
        ),
      );

      setViewOrder((prev) =>
        prev?._id === orderId ? { ...prev, delivery: status } : prev,
      );
    } catch (err) {
      alert("Failed to update delivery status");
    }
  };

  const handleDownloadInvoice = (order) => {
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to download the invoice.");
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${order._id}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 30px;
              color: #333;
            }
            h1 { color: #a00032; }
            .address-block {
              margin-bottom: 20px;
              padding: 15px;
              background: #f9f6f7;
              border-left: 4px solid #a00032;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 10px;
              text-align: left;
            }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>SoulLiqo Invoice</h1>
          <p><strong>Order ID:</strong> ${order._id}</p>

          <div class="address-block">
            <h3>Shipping Address</h3>
            <p>
              <strong>${order.address?.firstName || ""} ${
                order.address?.lastName || ""
              }</strong><br/>
              ${order.address?.street || ""}<br/>
              ${order.address?.city || ""}, ${
                order.address?.state || ""
              } ${order.address?.pincode || ""}<br/>
              <strong>Phone:</strong> ${order.address?.mobile || "N/A"}<br/>
              <strong>Email:</strong> ${order.address?.email || "N/A"}
            </p>
          </div>

          <p><strong>Total:</strong> ${order.total}</p>
          <h3>Items</h3>

          <table>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
            </tr>

            ${order.rawItems
              .map(
                (item) => `
                  <tr>
                    <td>${
                      item.type === "box"
                        ? item.name
                        : item.product?.name ||
                          item.product?.ProductName ||
                          "Product"
                    }</td>
                    <td>${item.quantity}</td>
                  </tr>
                `,
              )
              .join("")}
          </table>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  const getStatusVariant = (status) => {
    switch ((status || "").toLowerCase()) {
      case "delivered":
        return "success";
      case "pending":
        return "warning";
      case "cancelled":
        return "danger";
      case "shipped":
        return "info";
      default:
        return "secondary";
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        order._id?.toLowerCase().includes(query) ||
        order.customer?.toLowerCase().includes(query) ||
        order.email?.toLowerCase().includes(query) ||
        order.products?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        (order.delivery || "").toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (order) => order.delivery?.toLowerCase() === "pending",
  ).length;
  const deliveredOrders = orders.filter(
    (order) => order.delivery?.toLowerCase() === "delivered",
  ).length;
  const cancelledOrders = orders.filter(
    (order) => order.delivery?.toLowerCase() === "cancelled",
  ).length;

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <>
      <Header />

      <div className="admin-layout orders-admin-layout">
        <Sidebar />

        <main className="admin-content orders-admin-content">
          <Container fluid className="orders-page">
            {/* PAGE HEADING */}
            <motion.div
              className="orders-page-heading"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div>
                <span className="orders-eyebrow">SOULLIQO ADMIN</span>
                <h3>Order Management</h3>
                <p>Manage customer orders, delivery status and invoices.</p>
              </div>

              <div className="orders-heading-icon">
                <FaShoppingBag />
              </div>
            </motion.div>

            {/* SUMMARY CARDS */}
            <Row className="g-3 orders-summary-row">
              <Col xs={6} xl={3}>
                <motion.div
                  className="orders-summary-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                >
                  <div className="orders-summary-icon purple">
                    <FaShoppingBag />
                  </div>
                  <div>
                    <span>Total Orders</span>
                    <h3>{totalOrders}</h3>
                    <small>All orders received</small>
                  </div>
                </motion.div>
              </Col>

              <Col xs={6} xl={3}>
                <motion.div
                  className="orders-summary-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="orders-summary-icon orange">
                    <FaClock />
                  </div>
                  <div>
                    <span>Pending Orders</span>
                    <h3>{pendingOrders}</h3>
                    <small>Awaiting delivery</small>
                  </div>
                </motion.div>
              </Col>

              <Col xs={6} xl={3}>
                <motion.div
                  className="orders-summary-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <div className="orders-summary-icon green">
                    <FaCheckCircle />
                  </div>
                  <div>
                    <span>Delivered</span>
                    <h3>{deliveredOrders}</h3>
                    <small>Successfully delivered</small>
                  </div>
                </motion.div>
              </Col>

              <Col xs={6} xl={3}>
                <motion.div
                  className="orders-summary-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="orders-summary-icon red">
                    <FaTimesCircle />
                  </div>
                  <div>
                    <span>Cancelled</span>
                    <h3>{cancelledOrders}</h3>
                    <small>Cancelled orders</small>
                  </div>
                </motion.div>
              </Col>
            </Row>

            {/* ORDERS TABLE CARD */}
            <motion.section
              className="orders-panel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <div className="orders-panel-header">
                <div>
                  <h5>All Orders</h5>
                  <p>View and manage your customer orders</p>
                </div>

                <Badge bg="light" text="dark" className="orders-count-badge">
                  {filteredOrders.length} Orders
                </Badge>
              </div>

              {/* SEARCH AND FILTER */}
              <div className="orders-toolbar">
                <div className="orders-search">
                  <FaSearch />
                  <Form.Control
                    type="text"
                    placeholder="Search order ID, customer or product..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <Form.Select
                  className="orders-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Shipped">Shipped</option>
                </Form.Select>
              </div>

              {loading ? (
                <div className="orders-loading">
                  <Spinner animation="border" />
                  <p>Loading orders...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="orders-empty-state">
                  <div className="orders-empty-icon">
                    <FaBoxOpen />
                  </div>
                  <h5>No orders found</h5>
                  <p>
                    {orders.length === 0
                      ? "Your orders will appear here when customers place them."
                      : "Try changing your search or status filter."}
                  </p>
                </div>
              ) : (
                <div className="orders-table-scroll">
                  <Table className="orders-table align-middle">
                    <thead>
                      <tr>
                        <th>ORDER DETAILS</th>
                        <th>CUSTOMER</th>
                        <th>PRODUCTS</th>
                        <th>PAYMENT</th>
                        <th>AMOUNT</th>
                        <th>DELIVERY STATUS</th>
                        <th className="text-center">ACTIONS</th>
                      </tr>
                    </thead>

                    <tbody>
                      <AnimatePresence>
                        {filteredOrders.map((order, index) => (
                          <motion.tr
                            key={order._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ delay: index * 0.025 }}
                          >
                            <td>
                              <div className="order-id-cell">
                                <strong title={order._id}>
                                  #{order._id.slice(-8).toUpperCase()}
                                </strong>
                                <small>{formatDate(order.createdAt)}</small>
                              </div>
                            </td>

                            <td>
                              <div className="order-customer-cell">
                                <div className="customer-avatar">
                                  {order.customer?.charAt(0)?.toUpperCase() ||
                                    "G"}
                                </div>
                                <div>
                                  <strong>{order.customer}</strong>
                                  <small>{order.mobile}</small>
                                </div>
                              </div>
                            </td>

                            <td>
                              <div
                                className="order-product-cell"
                                title={order.products}
                              >
                                {order.products}
                              </div>
                            </td>

                            <td>
                              <Badge
                                bg="success"
                                className="order-payment-badge"
                              >
                                {order.payment}
                              </Badge>
                            </td>

                            <td>
                              <strong className="order-total">
                                {order.total}
                              </strong>
                            </td>

                            <td>
                              <Form.Select
                                size="sm"
                                className={`order-delivery-select status-${(
                                  order.delivery || "unknown"
                                ).toLowerCase()}`}
                                value={order.delivery || "Pending"}
                                onChange={(e) =>
                                  handleDeliveryChange(
                                    order._id,
                                    e.target.value,
                                  )
                                }
                                disabled={order.delivery === "Delivered"}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </Form.Select>
                            </td>

                            <td>
                              <div className="order-action-buttons">
                                <Button
                                  title="View order"
                                  className="order-action-btn view"
                                  onClick={() => setViewOrder(order)}
                                >
                                  <FaEye />
                                </Button>

                                <Button
                                  title="Download invoice"
                                  className="order-action-btn invoice"
                                  onClick={() => handleDownloadInvoice(order)}
                                >
                                  <FaFileInvoice />
                                </Button>

                                <Button
                                  title="Refund"
                                  className="order-action-btn refund"
                                  onClick={() => {}}
                                >
                                  <FaUndo />
                                </Button>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </Table>
                </div>
              )}
            </motion.section>
          </Container>
        </main>
      </div>

      {/* ORDER DETAILS MODAL */}
      <Modal
        show={!!viewOrder}
        onHide={() => setViewOrder(null)}
        centered
        size="lg"
        className="orders-detail-modal"
      >
        <Modal.Header closeButton>
          <div>
            <span className="orders-modal-eyebrow">ORDER INFORMATION</span>
            <Modal.Title>Order Details</Modal.Title>
          </div>
        </Modal.Header>

        {viewOrder && (
          <Modal.Body>
            <div className="order-modal-top">
              <div>
                <span>Order ID</span>
                <h6>#{viewOrder._id}</h6>
                <small>{formatDate(viewOrder.createdAt)}</small>
              </div>

              <Badge bg={getStatusVariant(viewOrder.delivery)}>
                {viewOrder.delivery || "Pending"}
              </Badge>
            </div>

            <Row className="g-3 order-modal-info">
              <Col sm={6}>
                <div className="order-info-box">
                  <span>Payment Status</span>
                  <strong>{viewOrder.payment}</strong>
                </div>
              </Col>

              <Col sm={6}>
                <div className="order-info-box">
                  <span>Order Total</span>
                  <strong className="order-modal-total">
                    {viewOrder.total}
                  </strong>
                </div>
              </Col>
            </Row>

            <div className="order-modal-section">
              <h6>
                <FaMapMarkerAlt />
                Shipping Address
              </h6>

              <div className="order-address-card">
                <strong>
                  {viewOrder.address?.firstName || "Guest"}{" "}
                  {viewOrder.address?.lastName || ""}
                </strong>

                <p>
                  {viewOrder.address?.street || "No street provided"}
                  <br />
                  {viewOrder.address?.city || ""}
                  {viewOrder.address?.city && viewOrder.address?.state
                    ? ", "
                    : ""}
                  {viewOrder.address?.state || ""}
                  {viewOrder.address?.pincode
                    ? ` - ${viewOrder.address.pincode}`
                    : ""}
                </p>

                <div className="order-address-contact">
                  <span>
                    <strong>Mobile:</strong>{" "}
                    {viewOrder.address?.mobile || "N/A"}
                  </span>
                  <span>
                    <strong>Email:</strong> {viewOrder.address?.email || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="order-modal-section">
              <h6>
                <FaShoppingBag />
                Items Ordered
              </h6>

              <div className="order-items-table">
                <Table responsive className="mb-0">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th className="text-end">Price</th>
                    </tr>
                  </thead>

                  <tbody>
                    {viewOrder.rawItems?.map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          {item.type === "box" ? (
                            <div>
                              <strong>{item.name}</strong>

                              <ul className="order-box-products">
                                {item.products?.map((choc, cIdx) => {
                                  const chocolateName =
                                    choc.name ||
                                    choc.product?.ProductName ||
                                    choc.product?.name ||
                                    `Product ID: ${
                                      choc.product?._id || choc.product
                                    }`;

                                  return (
                                    <li key={cIdx}>
                                      {chocolateName}{" "}
                                      <strong>x{choc.quantity}</strong>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ) : (
                            <strong>
                              {item.name ||
                                item.product?.ProductName ||
                                item.product?.name ||
                                "Product"}
                            </strong>
                          )}
                        </td>

                        <td>{item.quantity}</td>

                        <td className="text-end">₹{item.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>

            <div className="order-modal-grand-total">
              <span>Total Amount</span>
              <strong>{viewOrder.total}</strong>
            </div>
          </Modal.Body>
        )}

        <Modal.Footer>
          <Button
            className="order-modal-close"
            onClick={() => setViewOrder(null)}
          >
            Close
          </Button>

          <Button
            className="order-modal-invoice"
            onClick={() => handleDownloadInvoice(viewOrder)}
          >
            <FaFileInvoice className="me-2" />
            Download Invoice
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Order;
