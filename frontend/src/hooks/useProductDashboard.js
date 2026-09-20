import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

const emptyForm = {
  id: "",
  name: "",
  description: "",
  price: "",
  quantity: "",
};

export function useProductDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [sortField, setSortField] = useState("id");
  const [sortDirection, setSortDirection] = useState("asc");

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/products/");
      setProducts(res.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSort = useCallback(
    (field) => {
      if (sortField === field) {
        setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      } else {
        setSortField(field);
        setSortDirection("asc");
      }
    },
    [sortField]
  );

  const filteredProducts = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const filtered = q
      ? products.filter(
          (product) =>
            String(product.id).includes(q) ||
            product.name?.toLowerCase().includes(q) ||
            product.description?.toLowerCase().includes(q)
        )
      : products;

    return [...filtered].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === "id" || sortField === "price" || sortField === "quantity") {
        aVal = Number(aVal);
        bVal = Number(bVal);
      } else {
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filter, products, sortDirection, sortField]);

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }, []);

  const resetForm = useCallback(() => {
    setForm(emptyForm);
    setEditId(null);
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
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
        await fetchProducts();
      } catch (err) {
        setError(err.response?.data?.detail || "Operation failed");
      } finally {
        setLoading(false);
      }
    },
    [editId, fetchProducts, form, resetForm]
  );

  const handleEdit = useCallback((product) => {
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
  }, []);

  const handleDelete = useCallback(
    async (id) => {
      const ok = window.confirm("Delete this product?");
      if (!ok) return;

      setLoading(true);
      setMessage("");
      setError("");

      try {
        await api.delete(`/products/${id}`);
        setMessage("Product deleted successfully");
        await fetchProducts();
      } catch (err) {
        setError("Delete failed");
      } finally {
        setLoading(false);
      }
    },
    [fetchProducts]
  );

  return {
    products,
    form,
    editId,
    message,
    error,
    loading,
    filter,
    sortField,
    sortDirection,
    filteredProducts,
    setFilter,
    handleSort,
    handleChange,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    fetchProducts,
    setMessage,
    setError,
  };
}
