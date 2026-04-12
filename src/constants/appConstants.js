// src/constants/appConstants.js
// Prefer env overrides but fall back to localhost for dev.
export const API_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5050"
    : "");

// Christ univeristy faculty links
export const EXAMPLE_URLS = [
  {
    name: "V Puneeth",
    url: "https://scholar.google.com/citations?user=ZIzy52UAAAAJ&hl=en&oi=ao",
  },
  {
    name: "Dr Kavitha R",
    url: "https://scholar.google.com/citations?hl=en&user=5P0mpygAAAAJ",
  },
  {
    name: "Preethi Nanjundan",
    url: "https://scholar.google.com/citations?hl=en&user=UieNBkIAAAAJ",
  },
  {
    name: "Chandra J",
    url: "https://scholar.google.com/citations?hl=en&user=bn6WQUoAAAAJ",
  },
  {
    name: "P Varalakshmi",
    url: "https://scholar.google.com/citations?hl=vi&user=ANQd-GEAAAAJ",
  },
  {
    name: "Dr Rajesh R",
    url: "https://scholar.google.com/citations?hl=en&user=NZPEfNwAAAAJ",
  },
  {
    name: "Dr Senthil Vadivu M",
    url: "https://scholar.google.com/citations?hl=en&user=8ebMVxsAAAAJ",
  },
  {
    name: "Dr Rajesh Kanna R",
    url: "https://scholar.google.com/citations?hl=en&user=HKK_hlsAAAAJ",
  },
];

export const EXAMPLE_URL = EXAMPLE_URLS[0]?.url || "";

export const getRandomExampleUrl = () =>
  EXAMPLE_URLS[Math.floor(Math.random() * EXAMPLE_URLS.length)].url;

// Loader quotes rotate via the ticker hook.
export const QUOTES = [
  {
    author: "Carl Friedrich Gauss",
    text: "Mathematics is the queen of the sciences.",
  },
  {
    author: "Sofia Kovalevskaya",
    text: "It is impossible to be a mathematician without being a poet in soul.",
  },
  {
    author: "Katherine Johnson",
    text: "Math. It's just there... You're either right or wrong.",
  },
  {
    author: "Bertrand Russell",
    text: "Mathematics rightly viewed possesses not only truth, but supreme beauty.",
  },
  {
    author: "Ada Lovelace",
    text: "The more I study, the more insatiable do I feel my genius for it to be.",
  },
  {
    author: "Isaac Newton",
    text: "If I have seen further it is by standing on the shoulders of Giants.",
  },
  {
    author: "Alan Turing",
    text: "We can only see a short distance ahead, but we can see plenty there that needs to be done.",
  },
  {
    author: "Edsger W. Dijkstra",
    text: "Simplicity is prerequisite for reliability.",
  },
  {
    author: "Claude Shannon",
    text: "Information is the resolution of uncertainty.",
  },
  {
    author: "John von Neumann",
    text: "In mathematics you don't understand things. You just get used to them.",
  },
  {
    author: "Florence Nightingale",
    text: "Let us never consider ourselves finished — we must be learning all of our lives.",
  },
  {
    author: "Richard Hamming",
    text: "The purpose of computing is insight, not numbers.",
  },
  {
    author: "Marie Curie",
    text: "One never notices what has been done; one can only see what remains to be done.",
  },
];

export const baseToastConfig = {
  position: "bottom-right",
  theme: "dark",
  autoClose: 4000,
  pauseOnHover: false,
  hideProgressBar: true,
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Human readable configs that power the speed cards.
export const MAX_PAGES = 20;

export const SCRAPE_MODES = {
  slow: {
    label: "Slow mode",
    subtitle: "Safest flow, keeps IPs warm on heavy use.",
    helper: "Adds a cool-down so schedulers rarely flag you.",
    delaySeconds: 5,
  },
  medium: {
    label: "Medium speed",
    subtitle: "Balanced — good for most day-to-day pulls.",
    helper: "Balanced settings for most day-to-day pulls.",
    delaySeconds: 2,
  },
  fast: {
    label: "Fast mode",
    subtitle: "Quickest runs for smaller exports.",
    helper: "No added delay between requests.",
    delaySeconds: 0,
  },
};
