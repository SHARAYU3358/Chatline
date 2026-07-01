# Chatline — Basic Chat App

A simple real-time chat app built to satisfy the assignment:

- **Backend:** Node.js + Express + Socket.io (real-time messaging, dummy login, message history)
- **Frontend:** React (web) with the exact same code structure you'd use for React Native —
  see "Turning this into a real mobile app" below if you need an actual `.apk`.

## Folder structure

```
chat-app/
├── backend/
│   ├── package.json
│   ├── server.js          # Express REST API + Socket.io server
│   └── .gitignore
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── .gitignore
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── socket.js
        └── components/
            ├── Login.jsx
            ├── Chat.jsx
            └── MessageBubble.jsx
```

## 1. Run the backend

```bash
cd chat-app/backend
npm install
npm start
```

You should see: `Chat backend running on http://localhost:4000`

Dummy accounts (hardcoded in `server.js`, no real DB needed):

| username | password    |
|----------|-------------|
| alice    | password123 |
| bob      | password123 |

## 2. Run the frontend

In a second terminal:

```bash
cd chat-app/frontend
npm install
npm run dev
```

Open the printed URL (usually `http://localhost:5173`). Open it in two browser tabs/windows,
log in as `alice` in one and `bob` in the other, and chat between them in real time.

## How it works

- **Login:** `POST /api/login` checks username/password against a hardcoded list and returns
  a dummy token. No real auth/JWT — deliberately simple, as the brief allows.
- **Message history:** `GET /api/messages` returns everything sent so far, so a page refresh
  doesn't lose the conversation.
- **Real-time messaging:** the frontend opens a Socket.io connection after login.
  - `join` → tells the server who connected (drives the online-users list)
  - `send_message` → broadcast to everyone, stored server-side with an ISO timestamp
  - `receive_message` → every client appends the incoming message to its local state
  - `typing` / `stop_typing` → powers the "so-and-so is typing…" indicator (bonus feature)
- **Timestamps:** every message carries `timestamp` from the server; `MessageBubble.jsx`
  formats it for display.

All data is in-memory on the server, so restarting the backend clears history — intentional,
to keep the assignment dependency-free (no database to install).

## Turning this into a real mobile app (.apk)

The brief says "use React Native, or React if you don't know it" — this build uses React
for a web app so it runs anywhere without extra tooling. To turn it into an actual installable
Android app:

1. `npx create-expo-app chat-app-mobile` and copy the logic from `src/` into it — Expo uses
   the same React + hooks model, just swap `<div>`/`<input>` for `<View>`/`<TextInput>` etc.,
   and `socket.io-client` works unchanged.
2. Point `socket.js`'s `API_BASE_URL` at your deployed backend (not `localhost`, since a
   phone can't reach your laptop's localhost — use your machine's LAN IP for local testing,
   or deploy the backend to something like Render/Railway).
3. Build the APK with EAS: `npx eas build -p android --profile preview`. This runs in
   Expo's cloud and gives you a downloadable `.apk` link when it finishes (needs a free
   Expo account).

## Pushing to GitHub

```bash
cd chat-app
git init
git add .
git commit -m "Basic chat app: Node/Socket.io backend + React frontend"
git branch -M main
git remote add origin 
git push -u origin main
```

Then share that repo URL as your "GitHub link." For the `.apk`, follow the EAS build steps
above and attach the resulting file (or its download link) alongside the repo link.
