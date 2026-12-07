import { useState, useEffect } from "react";
import { Container, Table, Button, Modal, Form, Spinner, Row, Col } from "react-bootstrap";
import { motion } from "framer-motion";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import Header from "../../component/header/header";
import Sidebar from "../../component/sidebar/sidebar";
import api from "../../api/axios"; 

const API_BASE = "https://admin.soulliqo.com"; // Base URL for images

const Product = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  
  // State for Editing
  const [editData, setEditData] = useState(null);
  const [editImages, setEditImages] = useState([]);

  // State for Adding
  const [newProduct, setNewProduct] = useState({
    name: "", description: "", price: "", category: "", stock: ""
  });
  const [newImages, setNewImages] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter((item) => item._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  // ================= EDIT =================
  const handleEdit = (product) => {
    setEditData(product);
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
        headers: { "Content-Type": "multipart/form-data" },
      });

      setProducts(products.map((item) => (item._id === res.data._id ? res.data : item)));
      setShow(false);
      alert("Product updated successfully!");
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update product.");
    }
  };

  // ================= ADD =================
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
        headers: { "Content-Type": "multipart/form-data" },
      });

      setProducts([res.data, ...products]);
      setShowAdd(false);
      setNewProduct({ name: "", description: "", price: "", category: "", stock: "" });
      setNewImages([]);
      alert("Product added successfully!");
    } catch (err) {
      console.error("Add failed:", err);
      alert("Failed to add product.");
    }
  };

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <>
      <Header />
      <Sidebar />

      <main className="admin-content">
        <Container fluid>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <motion.h4 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-0">
              Products
            </motion.h4>
            <Button variant="success" onClick={() => setShowAdd(true)}>
              <FaPlus className="me-2" /> Add New Product
            </Button>
          </div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="table-wrapper">
            <Table responsive bordered hover className="product-table align-middle">
              <thead>
                <tr>
                  {/* <th>Image</th> */}
                  <th>Product Name</th>
                  <th>Description</th> {/* ✅ Added Description Header */}
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((item, index) => (
                  <motion.tr key={item._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    {/* <td>
                      {item.image && item.image.length > 0 ? (
                        <img 
                          src={`${API_BASE}${item.image[0]}`} 
                          alt={item.name} 
                          style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "8px" }} 
                        />
                      ) : (
                        <span className="text-muted">No Image</span>
                      )}
                    </td> */}
                    <td>{item.name}</td>
                    
                    {/* ✅ Added Description Cell with Truncation */}
                    <td style={{ maxWidth: "200px" }}>
                      <div style={{
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        fontSize: "0.85rem"
                      }}>
                        {item.description || <span className="text-muted">No description</span>}
                      </div>
                    </td>

                    <td>{item.category}</td>
                    <td>₹{item.price}</td>
                    <td>{item.stock || 0}</td>
                    <td className="action-buttons">
                      <Button size="sm" variant="outline-primary" className="me-2" onClick={() => handleEdit(item)}>
                        <FaEdit />
                      </Button>
                      <Button size="sm" variant="outline-danger" onClick={() => handleDelete(item._id)}>
                        <FaTrash />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </Table>
          </motion.div>
        </Container>
      </main>

      {/* ================= EDIT MODAL ================= */}
      <Modal show={show} onHide={() => setShow(false)} centered size="lg">
        <Modal.Header closeButton><Modal.Title>Edit Product</Modal.Title></Modal.Header>
        {editData && (
          <Modal.Body>
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Product Name</Form.Label>
                    <Form.Control value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Category</Form.Label>
                    <Form.Control value={editData.category} onChange={(e) => setEditData({ ...editData, category: e.target.value })} />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Price (₹)</Form.Label>
                    <Form.Control type="number" value={editData.price} onChange={(e) => setEditData({ ...editData, price: e.target.value })} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Stock Quantity</Form.Label>
                    <Form.Control type="number" value={editData.stock || 0} onChange={(e) => setEditData({ ...editData, stock: e.target.value })} />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control as="textarea" rows={3} value={editData.description || ""} onChange={(e) => setEditData({ ...editData, description: e.target.value })} />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Upload New Images (Leave empty to keep old)</Form.Label>
                <Form.Control type="file" multiple onChange={(e) => setEditImages(Array.from(e.target.files))} />
              </Form.Group>
            </Form>
          </Modal.Body>
        )}
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShow(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>Save Changes</Button>
        </Modal.Footer>
      </Modal>

      {/* ================= ADD MODAL ================= */}
      <Modal show={showAdd} onHide={() => setShowAdd(false)} centered size="lg">
        <Modal.Header closeButton><Modal.Title>Add New Product</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Product Name</Form.Label>
                  <Form.Control placeholder="e.g. Milk Chocolate" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Control placeholder="e.g. Truffle" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price (₹)</Form.Label>
                  <Form.Control type="number" placeholder="e.g. 499" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Stock Quantity</Form.Label>
                  <Form.Control type="number" placeholder="e.g. 50" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={3} placeholder="Product details..." value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Product Images (Max 5)</Form.Label>
              <Form.Control type="file" multiple onChange={(e) => setNewImages(Array.from(e.target.files))} />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
          <Button variant="success" onClick={handleAddSave}>Add Product</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Product;