import "@fontsource-variable/nunito";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";
import { iniciar } from "./maquina";

createRoot(document.getElementById("raiz")!).render(<StrictMode><App /></StrictMode>);
iniciar();
