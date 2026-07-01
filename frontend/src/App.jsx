import { useState } from "react";
import Login from "./components/Login.jsx";
import Chat from "./components/Chat.jsx";

export default function App() {
  const [username, setUsername] = useState(null);

  if (!username) {
    return <Login onLogin={(name) => setUsername(name)} />;
  }

  return <Chat username={username} onLogout={() => setUsername(null)} />;
}
