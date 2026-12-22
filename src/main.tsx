
  import { createRoot } from "react-dom/client";
  import App from "./app/App";
  import "./styles/index.css";

  const root = document.getElementById("root")!;
  if (root.dataset.prerendered === "true") root.replaceChildren();
  createRoot(root).render(<App />);

