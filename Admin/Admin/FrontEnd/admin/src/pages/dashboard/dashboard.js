import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Spinner, Alert } from "react-bootstrap";

import { motion } from "framer-motion";

import {
  FaRupeeSign,
  FaShoppingCart,
  FaClock,
  FaChartLine,
  FaWallet,
  FaCalendarAlt,
  FaArrowUp,
} from "react-icons/fa";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import axios from "axios";

import Header from "../../component/header/header";
import Sidebar from "../../component/sidebar/sidebar";

import "./dashboard.css";

// Existing API URL - unchanged
const API_URL = "https://admin.soulliqo.com/stats";

const Dashboard = () => {
  const [stats, setStats] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        // Existing backend requests - unchanged
        const [avgRes, salesRes, pendingRes] = await Promise.all([
          axios.get(`${API_URL}/average-sales`, config),
          axios.get(`${API_URL}/sales-overview`, config),
          axios.get(`${API_URL}/pending-orders`, config),
        ]);

        const totalOrders = salesRes.data.reduce((a, b) => a + b.orders, 0);

        // Existing calculations - unchanged
        setStats([
          {
            title: "Total Sales",
            value: `₹${avgRes.data.totalIncome || 0}`,
            icon: <FaWallet />,
            className: "sales",
            description: "Total revenue generated",
          },
          {
            title: "Avg Daily Sales",
            value: `₹${Math.round(avgRes.data.avgDailySales || 0)}`,
            icon: <FaChartLine />,
            className: "average",
            description: "Average daily revenue",
          },
          {
            title: "Total Orders",
            value: totalOrders,
            icon: <FaShoppingCart />,
            className: "orders",
            description: "Orders received",
          },
          {
            title: "Pending Orders",
            value: pendingRes.data.pendingCount || 0,
            icon: <FaClock />,
            className: "pending",
            description: "Orders awaiting processing",
          },
        ]);

        // Existing sales overview mapping - unchanged
        setSalesData(
          salesRes.data.map((item) => ({
            month: [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ][item.month - 1],
            sales: item.totalSales,
          })),
        );

        setLoading(false);
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);

        setErrorMsg(
          "Could not load dashboard data. Please check if the backend is running.",
        );

        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <Header />

      <div className="admin-layout">
        <Sidebar />

        <main className="admin-content">
          <Container fluid className="dashboard-container">
            {loading ? (
              <div className="dashboard-loading">
                <div className="loading-icon">
                  <Spinner animation="border" />
                </div>
                <h5>Loading your dashboard</h5>
                <p>Please wait while we fetch your latest data.</p>
              </div>
            ) : (
              <>
                {/* PAGE HEADER */}
                <motion.div
                  className="dashboard-topbar"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div>
                    <span className="dashboard-eyebrow">
                      SOULLIQO ADMIN PANEL
                    </span>

                    <h2>Dashboard Overview</h2>

                    <p>
                      Welcome back! Here's what's happening with your store.
                    </p>
                  </div>

                  <div className="dashboard-date">
                    <FaCalendarAlt />
                    <span>{currentDate}</span>
                  </div>
                </motion.div>

                {/* ERROR MESSAGE */}
                {errorMsg && (
                  <Alert variant="danger" className="dashboard-alert">
                    {errorMsg}
                  </Alert>
                )}

                {/* STATISTICS */}
                <div className="dashboard-section-heading">
                  <div>
                    <h5>Business Overview</h5>
                    <p>Your store performance at a glance</p>
                  </div>

                  <span className="live-indicator">
                    <span></span> Live Statistics
                  </span>
                </div>

                <Row className="g-4 dashboard-stats">
                  {stats.map((item, index) => (
                    <Col xl={3} lg={6} md={6} sm={6} xs={12} key={index}>
                      <motion.div
                        className="h-100"
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: index * 0.12,
                          duration: 0.5,
                        }}
                        whileHover={{ y: -6 }}
                      >
                        <Card className={`stat-card ${item.className}`}>
                          <div className="stat-card-top">
                            <div className="stat-icon">{item.icon}</div>

                            <div className="stat-icon-arrow">
                              <FaArrowUp />
                            </div>
                          </div>

                          <div className="stat-card-content">
                            <p>{item.title}</p>

                            <h3>{item.value}</h3>

                            <span>{item.description}</span>
                          </div>

                          <div className="stat-card-decoration"></div>
                        </Card>
                      </motion.div>
                    </Col>
                  ))}
                </Row>

                {/* SALES CHART */}
                <motion.div
                  className="sales-section"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.6 }}
                >
                  <Card className="chart-card">
                    <div className="chart-header">
                      <div>
                        <span className="chart-eyebrow">
                          PERFORMANCE ANALYTICS
                        </span>

                        <h5>Monthly Sales Overview</h5>

                        <p>Track your store's monthly sales performance.</p>
                      </div>

                      <div className="chart-header-icon">
                        <FaChartLine />
                      </div>
                    </div>

                    <div className="chart-divider"></div>

                    {salesData.length > 0 ? (
                      <div className="sales-chart">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={salesData}
                            margin={{
                              top: 15,
                              right: 20,
                              left: 5,
                              bottom: 5,
                            }}
                          >
                            <defs>
                              <linearGradient
                                id="salesGradient"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="0%"
                                  stopColor="#a00032"
                                  stopOpacity={0.3}
                                />
                                <stop
                                  offset="100%"
                                  stopColor="#a00032"
                                  stopOpacity={0}
                                />
                              </linearGradient>
                            </defs>

                            <CartesianGrid
                              strokeDasharray="4 4"
                              vertical={false}
                              stroke="#edf0f4"
                            />

                            <XAxis
                              dataKey="month"
                              axisLine={false}
                              tickLine={false}
                              tick={{
                                fill: "#9299a8",
                                fontSize: 12,
                              }}
                              dy={12}
                            />

                            <YAxis
                              axisLine={false}
                              tickLine={false}
                              tick={{
                                fill: "#9299a8",
                                fontSize: 12,
                              }}
                              tickFormatter={(value) => `₹${value}`}
                            />

                            <Tooltip
                              cursor={{
                                stroke: "#a00032",
                                strokeDasharray: "4 4",
                              }}
                              contentStyle={{
                                background: "#fff",
                                border: "1px solid #edf0f4",
                                borderRadius: "12px",
                                boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                                padding: "12px 16px",
                              }}
                              formatter={(value) => [`₹${value}`, "Sales"]}
                              labelStyle={{
                                color: "#202536",
                                fontWeight: 700,
                                marginBottom: 5,
                              }}
                            />

                            <Line
                              type="monotone"
                              dataKey="sales"
                              stroke="#a00032"
                              strokeWidth={3}
                              dot={{
                                fill: "#a00032",
                                stroke: "#fff",
                                strokeWidth: 3,
                                r: 5,
                              }}
                              activeDot={{
                                r: 8,
                                fill: "#d00045",
                                stroke: "#fff",
                                strokeWidth: 3,
                              }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="empty-chart">
                        <FaChartLine />
                        <h6>No sales data available</h6>
                        <p>
                          Sales information will appear here once available.
                        </p>
                      </div>
                    )}
                  </Card>
                </motion.div>

                {/* BOTTOM INFORMATION */}
                <motion.div
                  className="dashboard-footer-info"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  <div>
                    <div className="footer-info-icon">
                      <FaShoppingCart />
                    </div>

                    <div>
                      <h6>Store Performance</h6>
                      <p>
                        Monitor your sales and order activity from one place.
                      </p>
                    </div>
                  </div>

                  <span className="footer-brand">SOULLIQO</span>
                </motion.div>
              </>
            )}
          </Container>
        </main>
      </div>
    </>
  );
};

export default Dashboard;
