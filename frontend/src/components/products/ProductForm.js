import React from "react";

function ProductForm({
  form,
  editId,
  loading,
  message,
  error,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <div className="card form-card">
      <h2>{editId ? "Edit Product" : "Add Product"}</h2>
      <form onSubmit={onSubmit} className="product-form">
        <input
          type="number"
          name="id"
          placeholder="ID"
          value={form.id}
          onChange={onChange}
          required
          disabled={!!editId}
        />
        <input
          type="text"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={onChange}
          required
        />
        <input
          type="text"
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={onChange}
          required
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={onChange}
          required
          step="0.01"
        />
        <input
          type="number"
          name="quantity"
          placeholder="Quantity"
          value={form.quantity}
          onChange={onChange}
          required
        />
        <div className="form-actions">
          <button className="btn" type="submit" disabled={loading}>
            {editId ? "Update" : "Add"}
          </button>
          {editId && (
            <button className="btn btn-secondary" type="button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
      {message && <div className="success-msg">{message}</div>}
      {error && <div className="error-msg">{error}</div>}
    </div>
  );
}

export default ProductForm;
