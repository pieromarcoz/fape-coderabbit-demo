import express from "express";
import clientsRouter from "./routes/clients";

const app = express();
app.use(express.json());
app.use("/api", clientsRouter);

const PORT = Number(process.env.PORT ?? 3000);

app.listen(PORT, () => {
  console.log(`fape-demo-client-service listening on port ${PORT}`);
});

export default app;
