import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Spinner, Alert } from "react-bootstrap";
import { motion } from "framer-motion";
import { FaRupeeSign, FaShoppingCart, FaClock } from "react-icons/fa";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import axios from "axios";

import Header from "../../component/header/header";
import Sidebar from "../../component/sidebar/sidebar";
import "./dashboard.css";

// ✅ FIXED: Correct live domain and exact route path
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
          headers: { Authorization: `Bearer ${token}` },
        };

        // Fetch all stats in parallel
        const [avgRes, salesRes, pendingRes] = await Promise.all([
          axios.get(`${API_URL}/average-sales`, config),
          axios.get(`${API_URL}/sales-overview`, config),
          axios.get(`${API_URL}/pending-orders`, config),
        ]);

        setStats([
          { title: "Total Sales", value: `₹${avgRes.data.totalIncome || 0}`, icon: <FaRupeeSign /> },
          { title: "Avg Daily Sales", value: `₹${Math.round(avgRes.data.avgDailySales || 0)}`, icon: <FaRupeeSign /> },
          { title: "Total Orders", value: salesRes.data.reduce((a, b) => a + b.orders, 0), icon: <FaShoppingCart /> },
          { title: "Pending Orders", value: pendingRes.data.pendingCount || 0, icon: <FaClock /> },
        ]);

        setSalesData(
          salesRes.data.map((item) => ({
            month: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][item.month - 1],
            sales: item.totalSales,
          }))
        );

        setLoading(false);
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
        setErrorMsg("Could not load dashboard data. Please check if the backend is running.");
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="admin-layout">
        <Sidebar />
        <main className="admin-content">
          <Container fluid>
            <motion.h3 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
              Dashboard Overview
            </motion.h3>

            {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

            <Row className="g-4">
              {stats.map((item, index) => (
                <Col xl={3} lg={4} md={6} xs={12} key={index}>
                  <motion.div whileHover={{ scale: 1.04 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                    <Card className="stat-card">
                      <div className="stat-icon">{item.icon}</div>
                      <div>
                        <h6>{item.title}</h6>
                        <h4>{item.value}</h4>
                      </div>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>

            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-5">
              <Card className="chart-card">
                <h5 className="mb-3">Monthly Sales</h5>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={salesData}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${value}`} />
                    <Line type="monotone" dataKey="sales" strokeWidth={3} stroke="#8884d8" />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>
          </Container>
        </main>
      </div>
    </>
  );
};

export default Dashboard;