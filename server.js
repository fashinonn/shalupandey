const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const ALLOWED_ORIGIN = "https://your-main-site.com";

// 🔒 Access control
app.use((req, res, next) => {
  const origin = req.headers.origin || req.headers.referer || "";
  const isIframe = req.headers["sec-fetch-dest"] === "iframe";
  const isHtml = req.headers.accept?.includes("text/html");

  // Allow loader always
  if (req.path === "/frontend-loader") return next();

  // Block direct navigation
  if (isHtml && !isIframe) {
    return res.status(403).send("Forbidden");
  }

  // Allow only from main site
  if (!origin.includes(ALLOWED_ORIGIN)) {
    return res.status(403).send("Forbidden");
  }

  next();
});

// ✅ Allow iframe embedding
app.use((req, res, next) => {
  res.setHeader("X-Frame-Options", "ALLOWALL");
  res.setHeader(
    "Content-Security-Policy",
    `frame-ancestors ${ALLOWED_ORIGIN}`
  );
  next();
});

// ⚡ Cache static assets (FAST)
app.use(express.static(path.join(__dirname, "public"), {
  maxAge: "30d",
  immutable: true
}));

// Loader endpoint
app.get("/frontend-loader", (req, res) => {
  res.json({ action: "load_iframe" });
});

// Start
app.listen(PORT, () => {
  console.log("Render running fast & protected");
});
