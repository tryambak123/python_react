import React from "react";
import { useNavigate } from "react-router-dom";

import AppHeader from "../components/layout/AppHeader";
import ProductForm from "../components/products/ProductForm";
import ProductTable from "../components/products/ProductTable";
import ChatPanel from "../components/chat/ChatPanel";
import TaglineSection from "../components/marketing/TaglineSection";
import { useProductDashboard } from "../hooks/useProductDashboard";
import { useChatPanels } from "../hooks/useChatPanels";

function DashboardPage() {
  const {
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
  } = useProductDashboard();

  const {
    chatInput,
    chatInputRAG,
    setChatInput,
    setChatInputRAG,
    chatMessages,
    chatMessagesRAG,
    chatLoading,
    chatLoadingRAG,
    handleChatSend,
    handleChatSendWithRag,
  } = useChatPanels();

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("session");
    navigate("/login");
  };

  return (
    <div className="app-bg">
      <AppHeader loading={loading} onRefresh={fetchProducts} onLogout={handleLogout} />

      <div className="container">
        <div className="stats">
          <div className="chip">Total: {products.length}</div>
          <div className="search">
            <input
              type="text"
              placeholder="Search by id, name or description..."
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            />
          </div>
        </div>

        <div className="content-grid">
          <ProductForm
            form={form}
            editId={editId}
            loading={loading}
            message={message}
            error={error}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onCancel={() => {
              resetForm();
              setMessage("");
              setError("");
            }}
          />

          <TaglineSection />

          <div className="card list-card">
            <h2>Products</h2>
            {loading ? (
              <div className="loader">Loading...</div>
            ) : (
              <>
                <ProductTable
                  products={filteredProducts}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />

                <ChatPanel
                  title="Chatbot"
                  messages={chatMessages}
                  inputValue={chatInput}
                  isLoading={chatLoading}
                  placeholder="Type a message..."
                  onInputChange={(event) => setChatInput(event.target.value)}
                  onSubmit={handleChatSend}
                />

                <ChatPanel
                  title="Chat with RAG"
                  messages={chatMessagesRAG}
                  inputValue={chatInputRAG}
                  isLoading={chatLoadingRAG}
                  placeholder="Ask with retrieval..."
                  onInputChange={(event) => setChatInputRAG(event.target.value)}
                  onSubmit={handleChatSendWithRag}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
