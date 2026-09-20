import React from "react";

const currency = (n) =>
  typeof n === "number" ? n.toFixed(2) : Number(n || 0).toFixed(2);

function ProductTable({ products, sortField, sortDirection, onSort, onEdit, onDelete }) {
  return (
    <div className="scroll-x">
      <table className="product-table">
        <thead>
          <tr>
            <th
              className={`sortable ${sortField === "id" ? `sort-${sortDirection}` : ""}`}
              onClick={() => onSort("id")}
            >
              ID
            </th>
            <th
              className={`sortable ${sortField === "name" ? `sort-${sortDirection}` : ""}`}
              onClick={() => onSort("name")}
            >
              Name
            </th>
            <th>Description</th>
            <th
              className={`sortable ${sortField === "price" ? `sort-${sortDirection}` : ""}`}
              onClick={() => onSort("price")}
            >
              Price
            </th>
            <th
              className={`sortable ${sortField === "quantity" ? `sort-${sortDirection}` : ""}`}
              onClick={() => onSort("quantity")}
            >
              Quantity
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td className="name-cell">{product.name}</td>
              <td className="desc-cell" title={product.description}>
                {product.description}
              </td>
              <td className="price-cell">${currency(product.price)}</td>
              <td>
                <span className="qty-badge">{product.quantity}</span>
              </td>
              <td>
                <div className="row-actions">
                  <button className="btn btn-edit" onClick={() => onEdit(product)}>
                    Edit
                  </button>
                  <button className="btn btn-delete" onClick={() => onDelete(product.id)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan={6} className="empty">
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
