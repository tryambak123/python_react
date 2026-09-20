import React from "react";

function ChatPanel({
  title,
  messages,
  inputValue,
  isLoading,
  placeholder,
  onInputChange,
  onSubmit,
}) {
  return (
    <div className="chatbot-card">
      <h2>{title}</h2>
      <div
        style={{
          maxWidth: "500px",
          margin: "50px auto",
          border: "1px solid #ccc",
          borderRadius: "8px",
          padding: "20px",
        }}
      >
        <div
          style={{
            height: "400px",
            overflowY: "auto",
            marginBottom: "20px",
            borderBottom: "1px solid #eee",
          }}
        >
          {messages.map((msg, index) => (
            <div
              key={index}
              style={{ textAlign: msg.sender === "user" ? "right" : "left", margin: "10px 0" }}
            >
              <span
                style={{
                  background: msg.sender === "user" ? "#007bef" : "#e5e5ea",
                  color: msg.sender === "user" ? "#fff" : "#000",
                  padding: "8px 12px",
                  borderRadius: "15px",
                  display: "inline-block",
                }}
              >
                {msg.text}
              </span>
            </div>
          ))}
          {isLoading && <div style={{ color: "#888" }}>AI is thinking...</div>}
        </div>
        <form onSubmit={onSubmit} style={{ display: "flex" }}>
          <input
            type="text"
            value={inputValue}
            onChange={onInputChange}
            placeholder={placeholder}
            style={{
              flexGrow: 1,
              padding: "10px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "10px 20px",
              marginLeft: "10px",
              background: "#007bef",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatPanel;
