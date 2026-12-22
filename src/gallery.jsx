import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import LiquidDrag from "./components/LiquidDrag.jsx";
import { t } from "./ui.js";
const entries = Array.from(document.querySelectorAll(".projects article")).map(
  (article, i) => ({
    title: article.querySelector("h3").textContent,
    image: article.querySelector("img").src,
    alt: article.querySelector("img").alt,
    description: article.querySelector("p").textContent,
    background: ["#d6dccb", "#cedbe0", "#e9c4ac"][i],
    color: "#262721",
    imageScale: 1,
  }),
);
function Gallery({ initial }) {
  const [index, setIndex] = useState(initial);
  return (
    <>
      <div className="gallery-frame">
        <LiquidDrag
          items={entries}
          initialIndex={initial}
          onIndexChange={setIndex}
          ariaLabel={t("Galerija projekata", "Project gallery")}
          locale={t("bs", "en")}
          fontFamily="Onest, sans-serif"
          fontWeight={550}
        />
      </div>
      <div className="gallery-text">
        <h3>{entries[index].title}</h3>
        <p>{entries[index].description}</p>
      </div>
    </>
  );
}
export function openGallery(dialog, index) {
  const root = createRoot(dialog.querySelector("#gallery-root"));
  root.render(<Gallery initial={index} />);
  return () => root.unmount();
}
