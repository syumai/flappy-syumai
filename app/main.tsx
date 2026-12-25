import { createRoot } from "react-dom/client";
import Game from "./game";
import { selectLocale } from "./locale";
import "./globals.css";

createRoot(document.getElementById("root")!).render(
  <Game locale={selectLocale(navigator.languages)} />,
);
