import { useEffect, useRef, useState } from "react";
import { socket, API_BASE_URL } from "../socket.js";
import MessageBubble from "./MessageBubble.jsx";

export default function Chat({ username, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  // Load history + connect socket once on mount.
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/messages`)
      .then((res) => res.json())
      .then(setMessages)
      .catch(() => {});

    socket.connect();
    socket.emit("join", username);

    socket.on("receive_message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("online_users", setOnlineUsers);

    socket.on("user_typing", (user) => {
      if (user !== username) setTypingUser(user);
    });
    socket.on("user_stop_typing", (user) => {
      setTypingUser((current) => (current === user ? null : current));
    });

    return () => {
      socket.off("receive_message");
      socket.off("online_users");
      socket.off("user_typing");
      socket.off("user_stop_typing");
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll to the newest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendMessage(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    socket.emit("send_message", { username, text: draft });
    socket.emit("stop_typing", username);
    setDraft("");
  }

  function handleChange(e) {
    setDraft(e.target.value);
    socket.emit("typing", username);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("stop_typing", username);
    }, 1200);
  }

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <div>
          <div style={styles.eyebrow}>CHATLINE</div>
          <div style={styles.headerTitle}>
            {onlineUsers.length} online · {onlineUsers.join(", ") || "—"}
          </div>
        </div>
        <button style={styles.logoutBtn} onClick={onLogout}>
          Log out ({username})
        </button>
      </header>

      <main style={styles.messages}>
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} isOwn={m.username === username} />
        ))}
        <div ref={bottomRef} />
      </main>

      <div style={styles.typingRow}>{typingUser ? `${typingUser} is typing…` : "\u00A0"}</div>

      <form onSubmit={sendMessage} style={styles.inputBar}>
        <input
          style={styles.input}
          value={draft}
          onChange={handleChange}
          placeholder="Type a message"
        />
        <button type="submit" style={styles.sendBtn} disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

const styles = {
  screen: {
    height: "100%",
    display: "flex",
    flexDirection: "column",
    maxWidth: 520,
    margin: "0 auto",
    background: "var(--panel)",
    borderLeft: "1px solid var(--border)",
    borderRight: "1px solid var(--border)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 18px",
    borderBottom: "1px solid var(--border)",
  },
  eyebrow: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    letterSpacing: 2,
    color: "var(--accent)",
  },
  headerTitle: {
    fontSize: 12,
    color: "var(--text-secondary)",
    marginTop: 2,
  },
  logoutBtn: {
    background: "transparent",
    border: "1px solid var(--border)",
    color: "var(--text-secondary)",
    borderRadius: 8,
    padding: "6px 10px",
    fontSize: 12,
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "16px 18px",
    display: "flex",
    flexDirection: "column",
  },
  typingRow: {
    height: 20,
    fontSize: 12,
    color: "var(--text-secondary)",
    padding: "0 18px",
    fontStyle: "italic",
  },
  inputBar: {
    display: "flex",
    gap: 10,
    padding: 16,
    borderTop: "1px solid var(--border)",
  },
  input: {
    flex: 1,
    background: "var(--bg)",
    border: "1px solid var(--border)",
    borderRadius: 20,
    padding: "10px 16px",
    color: "var(--text-primary)",
    fontSize: 14,
  },
  sendBtn: {
    background: "var(--accent)",
    color: "var(--text-on-accent)",
    border: "none",
    borderRadius: 20,
    padding: "10px 20px",
    fontSize: 14,
    fontWeight: 600,
  },
};
