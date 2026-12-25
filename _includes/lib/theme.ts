const KEY = "theme";
const mq = matchMedia("(prefers-color-scheme: dark)");

function faviconHref(isDark: boolean) {
  const fill = isDark ? "%23ff4800" : "%23002fa7";
  return `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='${fill}'/></svg>`;
}

function syncFavicon() {
  const link = document.querySelector<HTMLLinkElement>(
    'link[rel="icon"][type="image/svg+xml"]',
  );
  if (!link) {
    return;
  }

  const scheme = document.documentElement.className;
  const isDark = scheme === "scheme-dark" ||
    (scheme !== "scheme-light" && mq.matches);
  link.href = faviconHref(isDark);
}

export function toggleTheme() {
  const stored = localStorage.getItem(KEY);
  const root = document.documentElement;
  if (stored) {
    localStorage.removeItem(KEY);
    root.className = "scheme-light-dark";
  } else {
    const next = mq.matches ? "light" : "dark";
    localStorage.setItem(KEY, next);
    root.className = `scheme-${next}`;
  }
  syncFavicon();
}

mq.addEventListener("change", () => {
  localStorage.removeItem(KEY);
  document.documentElement.className = "scheme-light-dark";
  syncFavicon();
});

syncFavicon();
