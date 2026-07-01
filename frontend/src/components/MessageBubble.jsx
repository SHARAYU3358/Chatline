function formatTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function MessageBubble({ message, isOwn }) {
  if (message.type === "system") {
    return <div style={styles.systemRow}>{message.text}</div>;
  }

  return (
    <div style={{ ...styles.row, justifyContent: isOwn ? "flex-end" : "flex-start" }}>
      <div style={styles.bubbleWrap}>
        {!isOwn && <div style={styles.sender}>{message.username}</div>}
        <div
          style={{
            ...styles.bubble,
            background: isOwn ? "var(--bubble-out)" : "var(--bubble-in)",
            color: isOwn ? "var(--text-on-accent)" : "var(--text-primary)",
            borderBottomRightRadius: isOwn ? 4 : 14,
            borderBottomLeftRadius: isOwn ? 14 : 4,
          }}
        >
          {message.text}
        </div>
        <div style={{ ...styles.timestamp, textAlign: isOwn ? "right" : "left" }}>
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  );
}

const styles = {
  row: {
    display: "flex",
    width: "100%",
    marginBottom: 4,
  },
  bubbleWrap: {
    maxWidth: "72%",
    display: "flex",
    flexDirection: "column",
  },
  sender: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--accent)",
    marginBottom: 3,
    marginLeft: 4,
  },
  bubble: {
    padding: "9px 13px",
    borderRadius: 14,
    fontSize: 14,
    lineHeight: 1.4,
    wordBreak: "break-word",
  },
  timestamp: {
    fontFamily: "var(--font-mono)",
    fontSize: 10,
    color: "var(--text-secondary)",
    marginTop: 3,
    marginInline: 4,
  },
  systemRow: {
    textAlign: "center",
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--text-secondary)",
    margin: "10px 0",
  },
};
