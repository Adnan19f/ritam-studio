try {
  const theme = localStorage.getItem("ritam-theme");
  document.documentElement.dataset.theme =
    theme ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
} catch {
  /* The default theme remains usable. */
}
