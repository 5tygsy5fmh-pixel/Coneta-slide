import express from "express";
import cors from "cors";

const app = express();

app.use(cors({
  origin: "*",
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "10mb" }));

app.post("/api/ovh", async (req, res) => {
  const response = await fetch(
    "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OVH_API_KEY || "anonymous"}`
      },
      body: JSON.stringify(req.body)
    }
  );

  const text = await response.text();

  res.status(response.status).type("application/json").send(text);
});

app.listen(3001, () => {
  console.log("Proxy: http://localhost:3001");
});
