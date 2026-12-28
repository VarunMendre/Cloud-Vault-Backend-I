import directoryRoutes from "../../routes/directoryRoutes.js";
import fileRoutes from "../../routes/fileRoutes.js";
import importRoutes from "../../routes/importRoutes.js";
import shareRoutes from "../../routes/shareRoutes.js";
import subscriptionRoutes from "../../routes/subscriptionRoutes.js";
import { mainUserRoutes } from "../../routes/userRoutes.js";
import webhookRoutes from "../../routes/webhookRoutes.js";
import checkAuth from "../../middlewares/authMiddleware.js";
import { createApiApp } from "../shared/createApiApp.js";
import { createApiHandler } from "../shared/createApiHandler.js";

const app = createApiApp((api) => {
  api.use("/", mainUserRoutes);
  api.use("/directory", checkAuth, directoryRoutes);
  api.use("/file", checkAuth, fileRoutes);
  api.use("/import", checkAuth, importRoutes);
  api.use("/share", shareRoutes);
  api.use("/webhooks", webhookRoutes);
  api.use("/subscriptions", checkAuth, subscriptionRoutes);

  api.get("/", (req, res) => {
    res.json({ message: "Storage App Main Service is live" });
  });
});

export const handler = createApiHandler(app);
