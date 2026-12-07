import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Spinner,
} from "react-bootstrap";
import { motion } from "framer-motion";
import {
  FaTruck,
  FaClock,
  FaBox,
  FaCheckCircle,
  FaClipboardList,
  FaSearch,
  FaCalendarAlt,
} from "react-icons/fa";
import Header from "../../component/header/header";
import Sidebar from "../../component/sidebar/sidebar";
import axios from "axios";
import "./delivery.css";

const API = "https://admin.soulliqo.com/admin/orders";

const Delivery = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Fetch orders from backend - unchanged
  const fetchOrders = async () => {
    try {
      const res = await axios.get(API, { withCredentials: true });
      setOrders(res.data.orders || []);
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;

  const pendingCount = orders.filter((o) => o.status === "Pending").length;

  const filteredOrders = orders.filter((order) => {
    let customerName = "Customer";

    if (order.address) {
      const { firstName = "", lastName = "" } = order.address;
      customerName = `${firstName} ${lastName}`.trim();
    } else if (order.user) {
      const { firstName = "", lastName = "" } = order.user;
      customerName = `${firstName} ${lastName}`.trim();
    }

    const matchesSearch =
      (order._id || "").toLowerCase().includes(search.toLowerCase()) ||
      customerName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getCustomerName = (order) => {
    let customerName = "Customer";

    if (order.address) {
      const { firstName = "", lastName = "" } = order.address;
      customerName = `${firstName} ${lastName}`.trim();
    } else if (order.user) {
      const { firstName = "", lastName = "" } = order.user;
      customerName = `${firstName} ${lastName}`.trim();
    }

    return customerName || "Customer";
  };

  const getOrderDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "N/A";
  };

  const getStatusClass = (status) => {
    if (status === "Delivered") return "delivered";
    if (status === "Pending") return "pending";
    return "other";
  };

  return (
    <div className="delivery-dashboard">
      <Header />
      <Sidebar />

      <div className="admin-layout">
        <main className="admin-content">
          <Container fluid className="delivery-container">
            {/* PAGE HEADER */}
            <motion.div
              className="delivery-page-header"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div>
                <span className="delivery-eyebrow">SOULLIQO ADMIN</span>
                <h3>Delivery Management</h3>
                <p>Monitor your orders and track delivery performance.</p>
              </div>

              <div className="delivery-header-icon">
                <FaTruck />
              </div>
            </motion.div>

            {loading ? (
              <div className="delivery-loading">
                <Spinner animation="border" />
                <span>Loading delivery information...</span>
              </div>
            ) : (
              <>
                {/* STATISTICS */}
                <Row className="g-3 g-xl-4 delivery-stats">
                  <Col xs={12} sm={6} xl={4}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      whileHover={{ y: -4 }}
                    >
                      <Card className="delivery-stat-card">
                        <div className="delivery-stat-top">
                          <div className="delivery-stat-icon total">
                            <FaClipboardList />
                          </div>
                          <span className="delivery-stat-label">
                            ALL ORDERS
                          </span>
                        </div>
                        <h2>{orders.length}</h2>
                        <p>Total orders received</p>
                      </Card>
                    </motion.div>
                  </Col>

                  <Col xs={12} sm={6} xl={4}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      whileHover={{ y: -4 }}
                    >
                      <Card className="delivery-stat-card">
                        <div className="delivery-stat-top">
                          <div className="delivery-stat-icon delivered">
                            <FaCheckCircle />
                          </div>
                          <span className="delivery-stat-label">DELIVERED</span>
                        </div>
                        <h2>{deliveredCount}</h2>
                        <p>Successfully delivered orders</p>
                      </Card>
                    </motion.div>
                  </Col>

                  <Col xs={12} sm={6} xl={4}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                      whileHover={{ y: -4 }}
                    >
                      <Card className="delivery-stat-card">
                        <div className="delivery-stat-top">
                          <div className="delivery-stat-icon pending">
                            <FaClock />
                          </div>
                          <span className="delivery-stat-label">PENDING</span>
                        </div>
                        <h2>{pendingCount}</h2>
                        <p>Orders awaiting delivery</p>
                      </Card>
                    </motion.div>
                  </Col>
                </Row>

                {/* DELIVERY PROGRESS */}
                <Card className="delivery-overview-card">
                  <div className="delivery-overview-heading">
                    <div>
                      <h5>Delivery Overview</h5>
                      <p>Current order delivery summary</p>
                    </div>
                    <div className="delivery-overview-icon">
                      <FaBox />
                    </div>
                  </div>

                  <div className="delivery-progress-info">
                    <span>Delivered orders</span>
                    <strong>
                      {orders.length
                        ? Math.round((deliveredCount / orders.length) * 100)
                        : 0}
                      %
                    </strong>
                  </div>

                  <div className="delivery-progress-track">
                    <motion.div
                      className="delivery-progress-fill"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${
                          orders.length
                            ? (deliveredCount / orders.length) * 100
                            : 0
                        }%`,
                      }}
                      transition={{ duration: 0.9 }}
                    />
                  </div>

                  <div className="delivery-progress-footer">
                    <span>
                      <i className="delivery-dot green" />
                      {deliveredCount} Delivered
                    </span>
                    <span>
                      <i className="delivery-dot orange" />
                      {pendingCount} Pending
                    </span>
                  </div>
                </Card>

                {/* ORDERS TABLE */}
                <Card className="delivery-table-card">
                  <div className="delivery-table-header">
                    <div>
                      <h5>Order Delivery Details</h5>
                      <p>View and monitor all customer delivery records.</p>
                    </div>

                    <Badge className="delivery-record-count">
                      {filteredOrders.length} Records
                    </Badge>
                  </div>

                  {/* SEARCH AND FILTER */}
                  <div className="delivery-toolbar">
                    <div className="delivery-search">
                      <FaSearch />
                      <input
                        type="text"
                        placeholder="Search order ID or customer..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>

                    <div className="delivery-filter">
                      <FaCalendarAlt />
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <option value="All">All Status</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </div>
                  </div>

                  <div className="delivery-table-responsive">
                    <Table className="delivery-table" hover>
                      <thead>
                        <tr>
                          <th>ORDER ID</th>
                          <th>CUSTOMER</th>
                          <th>DELIVERY STATUS</th>
                          <th>ORDER DATE</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredOrders.length > 0 ? (
                          filteredOrders.map((order, index) => {
                            const customerName = getCustomerName(order);
                            const initials = customerName
                              .split(" ")
                              .filter(Boolean)
                              .map((word) => word[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase();

                            return (
                              <motion.tr
                                key={order._id || index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  delay: Math.min(index * 0.025, 0.3),
                                }}
                              >
                                <td>
                                  <span className="delivery-order-id">
                                    #{order._id}
                                  </span>
                                </td>

                                <td>
                                  <div className="delivery-customer">
                                    <div className="delivery-avatar">
                                      {initials || "C"}
                                    </div>
                                    <span>{customerName}</span>
                                  </div>
                                </td>

                                <td>
                                  <Badge
                                    className={`delivery-status-badge ${getStatusClass(
                                      order.status,
                                    )}`}
                                  >
                                    <span />
                                    {order.status || "Unknown"}
                                  </Badge>
                                </td>

                                <td>
                                  <span className="delivery-date">
                                    {getOrderDate(order.createdAt)}
                                  </span>
                                </td>
                              </motion.tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="4">
                              <div className="delivery-empty-state">
                                <div>
                                  <FaTruck />
                                </div>
                                <h6>No orders found</h6>
                                <p>No delivery records match your search.</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </Table>
                  </div>

                  <div className="delivery-table-footer">
                    Showing {filteredOrders.length} of {orders.length} orders
                  </div>
                </Card>
              </>
            )}
          </Container>
        </main>
      </div>
    </div>
  );
};

export default Delivery;
