import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { useStudio } from "./deck/use-studio";
import { HalamanStudio } from "./komponen/HalamanStudio";

function App() {
  const studio = useStudio();
  return <HalamanStudio studio={studio} />;
}

const root = document.getElementById("root");
if (!root) throw new Error("#root tidak ditemukan");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
