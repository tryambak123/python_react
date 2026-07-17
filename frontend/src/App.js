import React, { useEffect, useState, useMemo } from "react";
import "./App.css";
import TaglineSection from "./TaglineSection";
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    id: "",
    name: "",
    description: "",
    price: "",
    quantity: "",
  });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [sortField, setSortField] = useState("id");
  const [sortDirection, setSortDirection] = useState("asc");

  // Auto-dismiss messages after 5 seconds
  useEffect(() => {

    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleLogout = () => {
    localStorage.removeItem("session");
    window.location.reload(false);
  }

  // Fetch all products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      console.log('Fetching products...');
      const res = await api.get("/products/");
      setProducts(res.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch products");
    }
    setLoading(false);
  };

  useEffect(() => {
    console.log('App mounted, fetching products...');
    fetchProducts();
  }, []);

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Derived list with filter and sorting
  const filteredProducts = useMemo(() => {
    let filtered = products;
    console.log('filterd products');
    // Apply filter
    const q = filter.trim().toLowerCase();
    if (q) {
      filtered = products.filter((p) =>
        String(p.id).includes(q) ||
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    }

    // Apply sorting
    return filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      // Handle numeric fields
      if (sortField === "id" || sortField === "price" || sortField === "quantity") {
        aVal = Number(aVal);
        bVal = Number(bVal);
      } else {
        // Handle string fields
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [products, filter, sortField, sortDirection]);

  const [chatInput, setChatInput] = useState('');
  const [chatInputRAG, setChatInputRAG] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { text: "Hello! How can I help you today?", sender: "bot" }
  ]);
  const [chatMessagesRAG, setChatMessagesRAG] = useState([
    { text: "Hello! I am LLM with RAG. How can I help you today?", sender: "bot" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatLoadingRAG, setChatLoadingRAG] = useState(false);

  const handleChatSend = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = { text: chatInput, sender: 'user' };
    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/api/chat', {
        message: chatInput,
      });
      setChatMessages((prev) => [...prev, { text: response.data.reply, sender: 'bot' }]);
    } catch (error) {
      console.error('Error contacting backend chatbot:', error);
      setChatMessages((prev) => [...prev, { text: 'Sorry, something went wrong.', sender: 'bot' }]);
    } finally {
      setChatLoading(false);
    }
  };
  const handleChatSendwithRAG = async (e) => {
    e.preventDefault();
    console.log('handleChatSendwithRAG called', chatInputRAG);
    if (!chatInputRAG.trim()) return;

    const userMessage = { text: chatInputRAG, sender: 'user' };
    setChatMessagesRAG((prev) => [...prev, userMessage]);
    setChatInputRAG('');
    setChatLoadingRAG(true);

    try {
      const response = await axios.post('http://localhost:8000/api/chat_with_rag', {
        message: chatInputRAG,
      });
      setChatMessagesRAG((prev) => [...prev, { text: response.data.reply, sender: 'bot' }]);
    } catch (error) {
      console.error('Error contacting backend chatbot:', error);
      setChatMessagesRAG((prev) => [...prev, { text: 'Sorry, something went wrong.', sender: 'bot' }]);
    } finally {
      setChatLoadingRAG(false);
    }
  }
  // Handle form input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Reset form
  const resetForm = () => {
    setForm({ id: "", name: "", description: "", price: "", quantity: "" });
    setEditId(null);
  };

  // Create or update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      if (editId) {
        await api.put(`/products/${editId}`, {
          ...form,
          id: Number(form.id),
          price: Number(form.price),
          quantity: Number(form.quantity),
        });
        setMessage("Product updated successfully");
      } else {
        await api.post("/products/", {
          ...form,
          id: Number(form.id),
          price: Number(form.price),
          quantity: Number(form.quantity),
        });
        setMessage("Product created successfully");
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.detail || "Operation failed");
    }
    setLoading(false);
  };

  // Edit product
  const handleEdit = (product) => {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
    });
    setEditId(product.id);
    setMessage("");
    setError("");
  };

  // Delete product
  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this product?");
    if (!ok) return;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted successfully");
      fetchProducts();
    } catch (err) {
      setError("Delete failed");
    }
    setLoading(false);
  };

  const currency = (n) =>
    typeof n === "number" ? n.toFixed(2) : Number(n || 0).toFixed(2);

  return (
    <div className="app-bg">
      <header className="topbar">
        <div className="brand">
          <span className="brand-badge">📦</span>
          <h1>Telusko Trac</h1>
        </div>
        <div className="top-actions">
          <button className="btn btn-light" onClick={fetchProducts} disabled={loading}>
            Refresh
          </button>
          <button className="btn btn-light" onClick={handleLogout} disabled={loading}>
            Logout
          </button>
        </div>
      </header>

      <div className="container">
        <div className="stats">
          <div className="chip">Total: {products.length}</div>
          <div className="search">
            <input
              type="text"
              placeholder="Search by id, name or description..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="content-grid">
          <div className="card form-card">
            <h2>{editId ? "Edit Product" : "Add Product"}</h2>
            <form onSubmit={handleSubmit} className="product-form">
              <input
                type="number"
                name="id"
                placeholder="ID"
                value={form.id}
                onChange={handleChange}
                required
                disabled={!!editId}
              />
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={form.name}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="description"
                placeholder="Description"
                value={form.description}
                onChange={handleChange}
                required
              />
              <input
                type="number"
                name="price"
                placeholder="Price"
                value={form.price}
                onChange={handleChange}
                required
                step="0.01"
              />
              <input
                type="number"
                name="quantity"
                placeholder="Quantity"
                value={form.quantity}
                onChange={handleChange}
                required
              />
              <div className="form-actions">
                <button className="btn" type="submit" disabled={loading}>
                  {editId ? "Update" : "Add"}
                </button>
                {editId && (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => {
                      resetForm();
                      setMessage("");
                      setError("");
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
            {message && <div className="success-msg">{message}</div>}
            {error && <div className="error-msg">{error}</div>}
          </div>
          
          <TaglineSection />

          <div className="card list-card">
            <h2>Products</h2>
            {loading ? (
              <div className="loader">Loading...</div>
            ) : (
              <>
              <div className="scroll-x">
                <table className="product-table">
                  <thead>
                    <tr>
                      <th 
                        className={`sortable ${sortField === 'id' ? `sort-${sortDirection}` : ''}`}
                        onClick={() => handleSort('id')}
                      >
                        ID
                      </th>
                      <th 
                        className={`sortable ${sortField === 'name' ? `sort-${sortDirection}` : ''}`}
                        onClick={() => handleSort('name')}
                      >
                        Name
                      </th>
                      <th>Description</th>
                      <th 
                        className={`sortable ${sortField === 'price' ? `sort-${sortDirection}` : ''}`}
                        onClick={() => handleSort('price')}
                      >
                        Price
                      </th>
                      <th 
                        className={`sortable ${sortField === 'quantity' ? `sort-${sortDirection}` : ''}`}
                        onClick={() => handleSort('quantity')}
                      >
                        Quantity
                      </th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td className="name-cell">{p.name}</td>
                        <td className="desc-cell" title={p.description}>{p.description}</td>
                        <td className="price-cell">${currency(p.price)}</td>
                        <td>
                          <span className="qty-badge">{p.quantity}</span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button className="btn btn-edit" onClick={() => handleEdit(p)}>
                              Edit
                            </button>
                            <button className="btn btn-delete" onClick={() => handleDelete(p.id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={6} className="empty">
                          No products found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="chatbot-card">
                <h2>Chatbot</h2>
                <div style={{ maxWidth: '500px', margin: '50px auto', border: '1px solid #ccc', borderRadius: '8px', padding: '20px' }}>
                  <div style={{ height: '400px', overflowY: 'auto', marginBottom: '20px', borderBottom: '1px solid #eee' }}>
                    {chatMessages.map((msg, index) => (
                      <div key={index} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', margin: '10px 0' }}>
                        <span style={{ background: msg.sender === 'user' ? '#007bef' : '#e5e5ea', color: msg.sender === 'user' ? '#fff' : '#000', padding: '8px 12px', borderRadius: '15px', display: 'inline-block' }}>
                          {msg.text}
                        </span>
                      </div>
                    ))}
                    {chatLoading && <div style={{ color: '#888' }}>AI is thinking...</div>}
                  </div>
                  <form onSubmit={handleChatSend} style={{ display: 'flex' }}>
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Type a message..."
                      style={{ flexGrow: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                    <button type="submit" style={{ padding: '10px 20px', marginLeft: '10px', background: '#007bef', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                      Send
                    </button>
                  </form>
                </div>
              </div>

              <div className="chatbot-card">
                <h2>Chat with RAG</h2>
                <div style={{ maxWidth: '500px', margin: '50px auto', border: '1px solid #ccc', borderRadius: '8px', padding: '20px' }}>
                  <div style={{ height: '400px', overflowY: 'auto', marginBottom: '20px', borderBottom: '1px solid #eee' }}>
                    {chatMessagesRAG.map((msg, index) => (
                      <div key={index} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', margin: '10px 0' }}>
                        <span style={{ background: msg.sender === 'user' ? '#007bef' : '#e5e5ea', color: msg.sender === 'user' ? '#fff' : '#000', padding: '8px 12px', borderRadius: '15px', display: 'inline-block' }}>
                          {msg.text}
                        </span>
                      </div>
                    ))}
                    {chatLoadingRAG && <div style={{ color: '#888' }}>AI is thinking...</div>}
                  </div>
                  <form onSubmit={handleChatSendwithRAG} style={{ display: 'flex' }}>
                    <input
                      type="text"
                      value={chatInputRAG}
                      onChange={(e) => setChatInputRAG(e.target.value)}
                      placeholder="Type a message..."
                      style={{ flexGrow: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                    <button type="submit" style={{ padding: '10px 20px', marginLeft: '10px', background: '#007bef', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                      Send
                    </button>
                  </form>
                </div>
              </div>

              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
