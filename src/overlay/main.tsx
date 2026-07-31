import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { initChampionNames } from "./championNames";
import "./styles.css";

void initChampionNames();

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
