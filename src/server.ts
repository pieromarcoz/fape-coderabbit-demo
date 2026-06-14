import express from "express";
import clientsRouter from "./routes/clients";
import couponsRouter from "./routes/coupons";

const app = express();
app.use(express.json());
app.use("/api", clientsRouter);
app.use("/api", couponsRouter);

const PORT = Number(process.env.PORT ?? 3000);

app.listen(PORT, () => {
  console.log(`fape-demo-client-service listening on port ${PORT}`);
});

export default app;
