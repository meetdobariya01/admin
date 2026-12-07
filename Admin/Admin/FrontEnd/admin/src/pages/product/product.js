import { useState, useEffect } from "react";
import {
  Container,
  Table,
  Button,
  Modal,
  Form,
  Spinner,
  Row,
  Col,
  InputGroup,
} from "react-bootstrap";

import { motion, AnimatePresence } from "framer-motion";

import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
  FaBoxOpen,
  FaBoxes,
  FaTags,
  FaTimes,
  FaLayerGroup,
} from "react-icons/fa";

import Header from "../../component/header/header";
import Sidebar from "../../component/sidebar/sidebar";
import api from "../../api/axios";

import "./product.css";

const API_BASE = "https://admin.soulliqo.com";

const Product = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [show, setShow] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [editData, setEditData] = useState(null);
  const [editImages, setEditImages] = useState([]);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
  });

  const [newImages, setNewImages] = useState([]);

  // Search and filter states (frontend only)
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // ================= FETCH PRODUCTS =================

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  };

  // ================= FRONTEND FILTERING =================

  const categories = [
    "All",
    ...new Set(products.map((item) => item.category).filter(Boolean)),
  ];

  const filteredProducts = products.filter((item) => {
    const matchesSearch =
      item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, item) => total + Number(item.stock || 0),
    0,
  );

  const lowStockProducts = products.filter(
    (item) => Number(item.stock || 0) > 0 && Number(item.stock || 0) <= 10,
  ).length;

  const outOfStockProducts = products.filter(
    (item) => Number(item.stock || 0) <= 0,
  ).length;

  // ================= DELETE PRODUCT =================

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);

      setProducts((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete product.");
    }
  };

  // ================= EDIT PRODUCT =================

  const handleEdit = (product) => {
    setEditData({ ...product });
    setEditImages([]);
    setShow(true);
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();

      formData.append("name", editData.name);
      formData.append("description", editData.description || "");
      formData.append("price", editData.price);
      formData.append("category", editData.category);
      formData.append("stock", editData.stock || 0);

      editImages.forEach((file) => {
        formData.append("images", file);
      });

      const res = await api.put(`/products/${editData._id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setProducts((prev) =>
        prev.map((item) => (item._id === res.data._id ? res.data : item)),
      );

      setShow(false);
      setEditData(null);
      setEditImages([]);

      alert("Product updated successfully!");
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update product.");
    }
  };

  // ================= ADD PRODUCT =================

  const handleAddSave = async () => {
    try {
      const formData = new FormData();

      formData.append("name", newProduct.name);
      formData.append("description", newProduct.description);
      formData.append("price", newProduct.price);
      formData.append("category", newProduct.category);
      formData.append("stock", newProduct.stock || 0);

      newImages.forEach((file) => {
        formData.append("images", file);
      });

      const res = await api.post("/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setProducts((prev) => [res.data, ...prev]);

      setShowAdd(false);

      setNewProduct({
        name: "",
        description: "",
        price: "",
        category: "",
        stock: "",
      });

      setNewImages([]);

      alert("Product added successfully!");
    } catch (err) {
      console.error("Add failed:", err);
      alert("Failed to add product.");
    }
  };

  // ================= IMAGE SELECTION =================

  const handleEditImages = (e) => {
    setEditImages(Array.from(e.target.files));
  };

  const handleNewImages = (e) => {
    setNewImages(Array.from(e.target.files));
  };

  // ================= MODAL CLOSE =================

  const closeEditModal = () => {
    setShow(false);
    setEditData(null);
    setEditImages([]);
  };

  const closeAddModal = () => {
    setShowAdd(false);

    setNewProduct({
      name: "",
      description: "",
      price: "",
      category: "",
      stock: "",
    });

    setNewImages([]);
  };

  // ================= STOCK STATUS =================

  const getStockStatus = (stock) => {
    const quantity = Number(stock || 0);

    if (quantity <= 0) {
      return {
        label: "Out of Stock",
        className: "stock-out",
      };
    }

    if (quantity <= 10) {
      return {
        label: "Low Stock",
        className: "stock-low",
      };
    }

    return {
      label: "In Stock",
      className: "stock-in",
    };
  };

  return (
    <>
      <Header />

      <div className="admin-layout product-admin-layout">
        <Sidebar />

        <main className="admin-content product-admin-content">
          <Container fluid className="product-page-container">
            {/* ================= PAGE HEADER ================= */}

            <motion.div
              className="product-page-header"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div>
                <span className="product-eyebrow">SOULLIQO ADMIN PANEL</span>

                <h2>Product Management</h2>

                <p>Manage your products, inventory and product information.</p>
              </div>

              <Button
                className="add-product-btn"
                onClick={() => setShowAdd(true)}
              >
                <FaPlus />
                <span>Add New Product</span>
              </Button>
            </motion.div>

            {/* ================= STATISTICS ================= */}

            <Row className="g-3 product-summary-row">
              <Col xl={3} md={6} xs={6}>
                <motion.div
                  className="product-summary-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="summary-icon summary-purple">
                    <FaBoxOpen />
                  </div>

                  <div>
                    <span>Total Products</span>
                    <h3>{totalProducts}</h3>
                  </div>
                </motion.div>
              </Col>

              <Col xl={3} md={6} xs={6}>
                <motion.div
                  className="product-summary-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="summary-icon summary-blue">
                    <FaBoxes />
                  </div>

                  <div>
                    <span>Total Stock</span>
                    <h3>{totalStock}</h3>
                  </div>
                </motion.div>
              </Col>

              <Col xl={3} md={6} xs={6}>
                <motion.div
                  className="product-summary-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="summary-icon summary-orange">
                    <FaLayerGroup />
                  </div>

                  <div>
                    <span>Low Stock</span>
                    <h3>{lowStockProducts}</h3>
                  </div>
                </motion.div>
              </Col>

              <Col xl={3} md={6} xs={6}>
                <motion.div
                  className="product-summary-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="summary-icon summary-red">
                    <FaTags />
                  </div>

                  <div>
                    <span>Out of Stock</span>
                    <h3>{outOfStockProducts}</h3>
                  </div>
                </motion.div>
              </Col>
            </Row>

            {/* ================= PRODUCT TABLE ================= */}

            <motion.div
              className="product-table-card"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="product-table-header">
                <div>
                  <h5>All Products</h5>

                  <p>Manage and update your store inventory</p>
                </div>

                <div className="product-total-badge">
                  {filteredProducts.length} Products
                </div>
              </div>

              {/* SEARCH AND FILTER */}

              <div className="product-toolbar">
                <InputGroup className="product-search">
                  <InputGroup.Text>
                    <FaSearch />
                  </InputGroup.Text>

                  <Form.Control
                    type="text"
                    placeholder="Search products, categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />

                  {searchQuery && (
                    <Button variant="light" onClick={() => setSearchQuery("")}>
                      <FaTimes />
                    </Button>
                  )}
                </InputGroup>

                <Form.Select
                  className="product-category-filter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {categories.map((category, index) => (
                    <option key={index} value={category}>
                      {category === "All" ? "All Categories" : category}
                    </option>
                  ))}
                </Form.Select>
              </div>

              {loading ? (
                <div className="product-loading">
                  <Spinner animation="border" />
                  <p>Loading products...</p>
                </div>
              ) : (
                <div className="table-responsive product-table-responsive">
                  <Table hover className="product-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>PRODUCT NAME</th>
                        <th>DESCRIPTION</th>
                        <th>CATEGORY</th>
                        <th>PRICE</th>
                        {/* <th>STOCK</th>
                        <th>STATUS</th> */}
                        <th className="text-center">ACTIONS</th>
                      </tr>
                    </thead>

                    <tbody>
                      <AnimatePresence>
                        {filteredProducts.map((item, index) => {
                          const stockStatus = getStockStatus(item.stock);

                          return (
                            <motion.tr
                              key={item._id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, x: -15 }}
                              transition={{
                                delay: index * 0.035,
                              }}
                            >
                              <td>
                                <div className="product-name-cell">
                                  <div className="product-placeholder">
                                    <FaBoxOpen />
                                  </div>

                                  <div>
                                    <h6>{item.name}</h6>
                                    <span>
                                      Product #{String(item._id).slice(-6)}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <td className="description-cell">
                                {item.description || (
                                  <span className="no-description">
                                    No description
                                  </span>
                                )}
                              </td>

                              <td>
                                <span className="category-badge">
                                  {item.category || "Uncategorized"}
                                </span>
                              </td>

                              <td>
                                <strong className="product-price">
                                  ₹{item.price}
                                </strong>
                              </td>

                              {/* <td>
                                <strong className="stock-quantity">
                                  {item.stock || 0}
                                </strong>
                              </td>

                                <td>
                                  <span
                                    className={`stock-status ${stockStatus.className}`}
                                  >
                                    <span></span>
                                    {stockStatus.label}
                                  </span>
                                </td> */}

                              <td>
                                <div className="product-action-buttons">
                                  <Button
                                    className="edit-product-action"
                                    title="Edit Product"
                                    onClick={() => handleEdit(item)}
                                  >
                                    <FaEdit />
                                  </Button>

                                  <Button
                                    className="delete-product-action"
                                    title="Delete Product"
                                    onClick={() => handleDelete(item._id)}
                                  >
                                    <FaTrash />
                                  </Button>
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })}
                      </AnimatePresence>
                    </tbody>
                  </Table>

                  {/* EMPTY STATE */}

                  {filteredProducts.length === 0 && (
                    <div className="product-empty-state">
                      <div className="empty-product-icon">
                        <FaBoxOpen />
                      </div>

                      <h5>No Products Found</h5>

                      <p>
                        {products.length === 0
                          ? "Start adding products to your store."
                          : "Try changing your search or category filter."}
                      </p>

                      {products.length === 0 && (
                        <Button
                          className="add-product-btn"
                          onClick={() => setShowAdd(true)}
                        >
                          <FaPlus /> Add Your First Product
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TABLE FOOTER */}

              <div className="product-table-footer">
                Showing {filteredProducts.length} of {totalProducts} products
              </div>
            </motion.div>
          </Container>
        </main>
      </div>

      {/* ===================================================
          EDIT PRODUCT MODAL
      =================================================== */}

      <Modal
        show={show}
        onHide={closeEditModal}
        centered
        size="lg"
        dialogClassName="product-custom-modal"
      >
        <Modal.Header closeButton>
          <div>
            <span className="modal-eyebrow">PRODUCT MANAGEMENT</span>
            <Modal.Title>Edit Product</Modal.Title>
          </div>
        </Modal.Header>

        {editData && (
          <Modal.Body>
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Product Name</Form.Label>

                    <Form.Control
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          name: e.target.value,
                        })
                      }
                      placeholder="Enter product name"
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Category</Form.Label>

                    <Form.Control
                      value={editData.category}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          category: e.target.value,
                        })
                      }
                      placeholder="Enter category"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Price (₹)</Form.Label>

                    <Form.Control
                      type="number"
                      value={editData.price}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          price: e.target.value,
                        })
                      }
                      placeholder="Enter price"
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Stock Quantity</Form.Label>

                    <Form.Control
                      type="number"
                      value={editData.stock || 0}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          stock: e.target.value,
                        })
                      }
                      placeholder="Enter stock"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Product Description</Form.Label>

                <Form.Control
                  as="textarea"
                  rows={4}
                  value={editData.description || ""}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Enter product description"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Upload New Images</Form.Label>

                <Form.Control
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleEditImages}
                />

                <Form.Text>Leave empty to keep existing images.</Form.Text>

                {editImages.length > 0 && (
                  <div className="selected-files">
                    {editImages.length} new image(s) selected
                  </div>
                )}
              </Form.Group>
            </Form>
          </Modal.Body>
        )}

        <Modal.Footer>
          <Button className="modal-cancel-btn" onClick={closeEditModal}>
            Cancel
          </Button>

          <Button className="modal-save-btn" onClick={handleSave}>
            <FaEdit /> Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ===================================================
          ADD PRODUCT MODAL
      =================================================== */}

      <Modal
        show={showAdd}
        onHide={closeAddModal}
        centered
        size="lg"
        dialogClassName="product-custom-modal"
      >
        <Modal.Header closeButton>
          <div>
            <span className="modal-eyebrow">INVENTORY MANAGEMENT</span>
            <Modal.Title>Add New Product</Modal.Title>
          </div>
        </Modal.Header>

        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Product Name</Form.Label>

                  <Form.Control
                    placeholder="e.g. Milk Chocolate"
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        name: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>

                  <Form.Control
                    placeholder="e.g. Truffle"
                    value={newProduct.category}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        category: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price (₹)</Form.Label>

                  <Form.Control
                    type="number"
                    placeholder="e.g. 499"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        price: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Stock Quantity</Form.Label>

                  <Form.Control
                    type="number"
                    placeholder="e.g. 50"
                    value={newProduct.stock}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        stock: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Product Description</Form.Label>

              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Enter product details..."
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    description: e.target.value,
                  })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Product Images (Max 5)</Form.Label>

              <Form.Control
                type="file"
                multiple
                accept="image/*"
                onChange={handleNewImages}
              />

              <Form.Text>Select product images from your device.</Form.Text>

              {newImages.length > 0 && (
                <div className="selected-files">
                  {newImages.length} image(s) selected
                </div>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button className="modal-cancel-btn" onClick={closeAddModal}>
            Cancel
          </Button>

          <Button className="modal-save-btn" onClick={handleAddSave}>
            <FaPlus /> Add Product
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Product;
