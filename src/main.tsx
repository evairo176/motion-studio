import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import "./index.css";
import { useStudio } from "./deck/use-studio";
import { useProject } from "./deck/use-project";
import { HalamanStudio } from "./komponen/HalamanStudio";

function App() {
  const proyek = useProject();
  // Deck dari project DB menang atas deck bundle yang statis.
  const studio = useStudio({ deckAktif: proyek.aktif?.deck ?? null });
  return (
    <>
      <HalamanStudio studio={studio} proyek={proyek} />
      <Toaster theme="dark" position="bottom-right" richColors closeButton />
    </>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("#root tidak ditemukan");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
