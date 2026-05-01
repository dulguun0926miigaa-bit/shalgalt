import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./styles.css";

// React app-ийн entry point. index.html доторх #root element дээр app mount хийнэ.
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* BrowserRouter нь URL route-уудыг React Router-оор удирдах боломж өгнө. */}
    <BrowserRouter>
      {/* AuthProvider нь бүх page/component-д login user state тараана. */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
