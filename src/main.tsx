import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./app/App";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./styles/index.css";
import "./styles/pages.css";
import "./styles/planner.css";
import "./styles/agency.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
