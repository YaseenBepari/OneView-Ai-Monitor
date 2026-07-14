import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/app";
import "./styles/globals.css";

import { DateFilterProvider } from "./contexts/date-filter-context";
import { AuthProvider } from "./contexts/auth-context";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <DateFilterProvider>
        <App />
      </DateFilterProvider>
    </AuthProvider>
  </StrictMode>,
);
