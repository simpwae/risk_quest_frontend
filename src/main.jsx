import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { GameProvider } from "./contexts/GameContext.jsx";
import { AdminProvider } from "./contexts/AdminContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AdminProvider>
      <GameProvider>
        <App />
      </GameProvider>
    </AdminProvider>
  </StrictMode>,
);
