// server/index.js
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import apiRouter from "./routes/apiRouter.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;

const allowedOrigins = [
  process.env.CLIENT_ORIGIN || "https://scholar-xtract.vercel.app",
  "https://dg-google-scolar-profile-extractor.vercel.app",
  /^\/\/localhost(:\d+)?$/,
  /^http:\/\/localhost(:\d+)?$/,
  /^http:\/\/127\.0\.0\.1(:\d+)?$/,
];
app.use(cors({
  origin: (origin, cb) => {
    // In development, allow all origins for easy network testing
    if (process.env.NODE_ENV !== "production") return cb(null, true);
    
    // In production, enforce strict origin check
    if (!origin) return cb(null, true);
    const ok = allowedOrigins.some((o) =>
      typeof o === "string" ? o === origin : o.test(origin)
    );
    cb(ok ? null : new Error(`CORS: origin ${origin} not allowed`), ok);
  },
}));
app.use(express.json({ limit: "1mb" }));

app.use((req, res, next) => {
  if (process.env.NODE_ENV !== "production") {
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`,
      req.body && Object.keys(req.body).length ? JSON.stringify(req.body) : ""
    );
  }
  next();
});

app.use("/api", apiRouter);

app.use((req, res) => {
  console.log("Unhandled route:", req.method, req.path, req.url);
  res.status(404).json({
    error: "Route not found",
    method: req.method,
    path: req.path,
    url: req.url,
  });
});

export default app;

if (process.env.VERCEL !== "1" && !process.env.LAMBDA_TASK_ROOT) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Scholar extractor API ready on http://0.0.0.0:${PORT}`);
  });
}
