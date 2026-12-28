import express from "express";
import checkAuth, {
  checkIsOwner,
  checkIsOwnerOrAdmin,
  checkNotRegularUser,
  checkUserDeleted,
} from "../middlewares/authMiddleware.js";
import {
  deleteUserFiles,
  getAllUsers,
  getCurrentUser,
  getUserFiles,
  getUserFileView,
  getUserList,
  getUserPassword,
  getProfilePictureUploadUrl,
  hardDeleteUser,
  logout,
  logoutAll,
  logOutById,
  permissionPage,
  recoverUser,
  softDeleteUser,
  updateUserFile,
  updateUserProfile,
  updateUserRole,
} from "../controllers/userController.js";
import {
  login,
  register,
  setUserPassword,
  changeUserPassword,
} from "../controllers/authController.js";
import { rateLimiters } from "../utils/rateLimiting.js";
import { throttlers } from "../utils/throttler.js";


const authRouter = express.Router();
const mainRouter = express.Router();

// Public routes (no authentication needed)
authRouter.post(
  "/user/register",
  rateLimiters.register,
  throttlers.register,
  register
);

authRouter.post("/user/login", rateLimiters.login, throttlers.login, login);

// Protected routes (authentication required)
mainRouter.get(
  "/user",
  checkAuth,
  checkUserDeleted,
  throttlers.getCurrentUser,
  getCurrentUser
);
mainRouter.get(
  "/user/has-password",
  checkAuth,
  checkUserDeleted,
  throttlers.getUserPassword,
  getUserPassword
);
authRouter.post(
  "/user/set-password",
  checkAuth,
  checkUserDeleted,
  rateLimiters.setPassword,
  throttlers.setPassword,
  setUserPassword
);

authRouter.post(
  "/user/change-password",
  checkAuth,
  checkUserDeleted,
  rateLimiters.changePassword,
  throttlers.changePassword,
  changeUserPassword
);

authRouter.post(
  "/user/logout",
  checkAuth,
  rateLimiters.logout,
  throttlers.logout,
  logout
);
authRouter.post(
  "/user/logout-all",
  checkAuth,
  rateLimiters.logoutAll,
  throttlers.logoutAll,
  logoutAll
);

// Role Based User Operations : Shows All Users, Logout, Soft Delete, Hard Delete
mainRouter.get(
  "/users",
  checkAuth,
  checkUserDeleted,
  checkNotRegularUser,
  rateLimiters.getAllUsers,
  throttlers.getAllUsers,
  getAllUsers
);

mainRouter.post(
  "/users/:userId/logout",
  checkAuth,
  checkUserDeleted,
  checkNotRegularUser,
  rateLimiters.logoutById,
  throttlers.logoutById,
  logOutById
);

mainRouter.delete(
  "/users/:userId",
  checkAuth,
  checkUserDeleted,
  checkIsOwnerOrAdmin,
  rateLimiters.deleteUser,
  throttlers.deleteUser,
  softDeleteUser,
);
mainRouter.delete(
  "/users/:userId/hard",
  checkAuth,
  checkUserDeleted,
  checkIsOwnerOrAdmin,
  rateLimiters.hardDeleteUser,
  throttlers.hardDeleteUser,
  hardDeleteUser
);

mainRouter.put(
  "/users/:userId/recover",
  checkAuth,
  checkIsOwnerOrAdmin,
  rateLimiters.recoverUser,
  throttlers.recoverUser,
  recoverUser
);

// Owner : CRUD on users files, Admin: View,
mainRouter.get(
  "/users/:userId/files",
  checkAuth,
  checkIsOwnerOrAdmin,
  rateLimiters.getUserFiles,
  throttlers.getUserFiles,
  getUserFiles
);

mainRouter.delete(
  "/users/:userId/files/:fileId",
  checkAuth,
  checkIsOwnerOrAdmin,
  rateLimiters.deleteUserFiles,
  throttlers.deleteUserFiles,
  deleteUserFiles
);

mainRouter.get(
  "/users/:userId/files/:fileId/view",
  checkAuth,
  checkIsOwnerOrAdmin,
  rateLimiters.getUserFileView,
  throttlers.getUserFileView,
  getUserFileView
);

mainRouter.put(
  "/users/:userId/files/:fileId",
  checkAuth,
  checkIsOwner,
  rateLimiters.updateUserFile,
  throttlers.updateUserFile,
  updateUserFile
);

// User Profile Operations
mainRouter.get(
  "/user/profile/picture-upload-url",
  checkAuth,
  checkUserDeleted,
  getProfilePictureUploadUrl
);

mainRouter.put(
  "/user/profile",
  checkAuth,
  checkUserDeleted,
  updateUserProfile
);

// Permissions Page & Changing Roles
mainRouter.get(
  "/users/permission",
  checkAuth,
  checkNotRegularUser,
  checkUserDeleted,
  throttlers.permissionPage,
  permissionPage
);

mainRouter.put(
  "/users/:userId/role",
  checkAuth,
  checkNotRegularUser,
  rateLimiters.updateUserRole,
  throttlers.updateUserRole,
  updateUserRole
);


// User List for sharing feature

mainRouter.get("/list", checkAuth, checkUserDeleted, getUserList)

const router = express.Router();
router.use(authRouter);
router.use(mainRouter);

export { authRouter as authUserRoutes, mainRouter as mainUserRoutes };
export default router;
