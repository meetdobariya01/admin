import { useEffect, useMemo, useState } from "react";
import {
  Container,
  Table,
  Spinner,
  Row,
  Col,
  Form,
  Badge,
} from "react-bootstrap";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaUsers,
  FaShoppingBag,
  FaRupeeSign,
  FaSearch,
  FaUserCircle,
  FaUserCheck,
} from "react-icons/fa";

import Header from "../../component/header/header";
import Sidebar from "../../component/sidebar/sidebar";
import "./customer.css";

const API =
  window.location.hostname === "localhost"
    ? "http://localhost:7000/api/stats"
    : "https://admin.soulliqo.com/stats";

const Customer = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        const res = await fetch(API, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch");

        const data = await res.json();

        const formatted = data.map((user) => ({
          name: user.name || "Unknown",
          email: user.email || "N/A",
          phone: user.phone || user.mobile || "N/A",
          orders: user.orderCount || 0,
          spend: `₹${(user.totalSpent || 0).toLocaleString("en-IN")}`,
          totalSpent: user.totalSpent || 0,
        }));

        setCustomers(formatted);
      } catch (error) {
        console.error("Error fetching customers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.phone.toLowerCase().includes(query),
    );
  }, [customers, searchQuery]);

  const totalOrders = customers.reduce(
    (total, customer) => total + Number(customer.orders || 0),
    0,
  );

  const totalRevenue = customers.reduce(
    (total, customer) => total + Number(customer.totalSpent || 0),
    0,
  );

  const averageSpend =
    customers.length > 0 ? totalRevenue / customers.length : 0;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    })}`;

  return (
    <>
      <Header />

      <div className="admin-layout customers-admin-layout">
        <Sidebar />

        <main className="admin-content customers-admin-content">
          <Container fluid className="customers-page">
            {/* PAGE HEADER */}
            <motion.div
              className="customers-page-heading"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div>
                <span className="customers-eyebrow">SOULLIQO ADMIN</span>
                <h3>Customer Management</h3>
                <p>
                  Understand your customers and track their shopping activity.
                </p>
              </div>

              <div className="customers-heading-icon">
                <FaUsers />
              </div>
            </motion.div>

            {/* SUMMARY CARDS */}
            <Row className="g-3 customers-summary-row">
              <Col xs={6} xl={3}>
                <motion.div
                  className="customers-summary-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                >
                  <div className="customers-summary-icon purple">
                    <FaUsers />
                  </div>

                  <div>
                    <span>Total Customers</span>
                    <h3>{customers.length}</h3>
                    <small>Registered customers</small>
                  </div>
                </motion.div>
              </Col>

              <Col xs={6} xl={3}>
                <motion.div
                  className="customers-summary-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="customers-summary-icon orange">
                    <FaShoppingBag />
                  </div>

                  <div>
                    <span>Total Orders</span>
                    <h3>{totalOrders.toLocaleString("en-IN")}</h3>
                    <small>Orders placed by customers</small>
                  </div>
                </motion.div>
              </Col>

              <Col xs={6} xl={3}>
                <motion.div
                  className="customers-summary-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <div className="customers-summary-icon green">
                    <FaRupeeSign />
                  </div>

                  <div>
                    <span>Total Revenue</span>
                    <h3>{formatCurrency(totalRevenue)}</h3>
                    <small>Customer spending combined</small>
                  </div>
                </motion.div>
              </Col>

              <Col xs={6} xl={3}>
                <motion.div
                  className="customers-summary-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="customers-summary-icon red">
                    <FaUserCheck />
                  </div>

                  <div>
                    <span>Average Spend</span>
                    <h3>{formatCurrency(averageSpend)}</h3>
                    <small>Per customer</small>
                  </div>
                </motion.div>
              </Col>
            </Row>

            {/* CUSTOMER TABLE PANEL */}
            <motion.section
              className="customers-panel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <div className="customers-panel-header">
                <div>
                  <h5>All Customers</h5>
                  <p>View customer contact details and purchase history.</p>
                </div>

                <Badge bg="light" text="dark" className="customers-count-badge">
                  {filteredCustomers.length} Customers
                </Badge>
              </div>

              {/* SEARCH */}
              <div className="customers-toolbar">
                <div className="customers-search">
                  <FaSearch />

                  <Form.Control
                    type="text"
                    placeholder="Search by name, email or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* LOADING */}
              {loading ? (
                <div className="customers-loading">
                  <Spinner animation="border" />
                  <p>Loading customers...</p>
                </div>
              ) : filteredCustomers.length === 0 ? (
                <div className="customers-empty-state">
                  <div className="customers-empty-icon">
                    <FaUserCircle />
                  </div>

                  <h5>No customers found</h5>

                  <p>
                    {customers.length === 0
                      ? "Customer information will appear here when available."
                      : "Try searching with a different name, email or phone number."}
                  </p>
                </div>
              ) : (
                <div className="customers-table-scroll">
                  <Table className="customers-table align-middle">
                    <thead>
                      <tr>
                        <th>CUSTOMER</th>
                        <th>EMAIL ADDRESS</th>
                        <th>PHONE NUMBER</th>
                        <th>TOTAL ORDERS</th>
                        <th>TOTAL SPEND</th>
                        <th className="text-center">CUSTOMER TYPE</th>
                      </tr>
                    </thead>

                    <tbody>
                      <AnimatePresence>
                        {filteredCustomers.map((customer, index) => (
                          <motion.tr
                            key={`${customer.email}-${index}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ delay: index * 0.025 }}
                          >
                            <td>
                              <div className="customer-name-cell">
                                <div className="customer-avatar">
                                  {customer.name.charAt(0).toUpperCase()}
                                </div>

                                <div>
                                  <strong>{customer.name}</strong>
                                  <small>Customer #{index + 1}</small>
                                </div>
                              </div>
                            </td>

                            <td>
                              <span className="customer-email">
                                {customer.email}
                              </span>
                            </td>

                            <td>
                              <span className="customer-phone">
                                {customer.phone}
                              </span>
                            </td>

                            <td>
                              <div className="customer-orders-count">
                                <FaShoppingBag />
                                <strong>{customer.orders}</strong>
                              </div>
                            </td>

                            <td>
                              <strong className="customer-spend">
                                {customer.spend}
                              </strong>
                            </td>

                            <td className="text-center">
                              <Badge
                                className={`customer-type-badge ${
                                  customer.orders > 0 ? "returning" : "new"
                                }`}
                              >
                                {customer.orders > 0
                                  ? "Returning"
                                  : "New Customer"}
                              </Badge>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </Table>
                </div>
              )}

              {!loading && filteredCustomers.length > 0 && (
                <div className="customers-table-footer">
                  Showing <strong>{filteredCustomers.length}</strong> of{" "}
                  <strong>{customers.length}</strong> customers
                </div>
              )}
            </motion.section>
          </Container>
        </main>
      </div>
    </>
  );
};

export default Customer;
