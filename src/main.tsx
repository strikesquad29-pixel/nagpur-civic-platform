import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// NOTE: This is intentionally the minimal Vite/React bootstrap only.
// Routing, providers, and real app structure are NOT part of this
// foundation pass — see PROJECT_CONTRACT.md before adding to this file.

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
