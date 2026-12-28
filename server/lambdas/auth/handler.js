import authRoutes from "../../routes/authRoutes.js";
import { authUserRoutes } from "../../routes/userRoutes.js";
import { createApiApp } from "../shared/createApiApp.js";
import { createApiHandler } from "../shared/createApiHandler.js";

const app = createApiApp((api) => {
  api.use("/", authUserRoutes);
  api.use("/auth", authRoutes);
});

export const handler = createApiHandler(app);
