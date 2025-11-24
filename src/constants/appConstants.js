export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5050";
export const EXAMPLE_URL = "https://scholar.google.com/citations?user=VsKcvFYAAAAJ";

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
    text: "Math. It’s just there... You’re either right or wrong.",
  },
  {
    author: "Bertrand Russell",
    text: "Mathematics rightly viewed possesses not only truth, but supreme beauty.",
  },
  {
    author: "Ada Lovelace",
    text: "The more I study, the more insatiable do I feel my genius for it to be.",
  },
];

export const baseToastConfig = {
  position: "bottom-right",
  theme: "dark",
  autoClose: 4000,
  pauseOnHover: false,
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

