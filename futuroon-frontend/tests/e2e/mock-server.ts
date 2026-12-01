import { createMiddleware } from "@mswjs/http-middleware";
import express from "express";
import { handlers } from "../mocks/handlers";

const port = Number(process.env.MOCK_SERVER_PORT ?? 4010);
const app = express();

app.use(express.json());
app.use(createMiddleware(...handlers));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`Mock API server running on http://127.0.0.1:${port}`);
});
