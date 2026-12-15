import { createRoot } from "react-dom/client";
import HomeCapture from "@/components/studio-home/home-capture";

let attempts = 0;
async function capture(text) {
  if (++attempts === 1) throw new Error("Offline");
  document.querySelector("output").textContent = text;
}
createRoot(document.getElementById("root")).render(
  <HomeCapture onCapture={capture} />,
);
