/**
 * -------------------------------------------------------
 * File: index.ts
 *
 * Purpose:
 * Global routing orchestrator for the backend API.
 *
 * Responsibilities:
 * - Aggregate all modular route files (auth, users, tasks, etc.)
 * - Map each route module to its canonical base URL prefix
 * -------------------------------------------------------
 */
import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import workspaceRoutes from "./workspace.routes";
import projectRoutes from "./project.routes";
import taskRoutes from "./task.routes";
import notificationRoutes from "./notification.routes";
import webhookRoutes from "./webhook.routes";
import analyticsRoutes from "./analytics.routes";
import chatRoutes from "./chat.routes";
import activityRoutes from "./activity.routes";
import searchRoutes from "./search.routes";
import invitationRoutes from "./invitation.routes";
import projectFileRoutes from "./project-file.routes";
import subscriptionRoutes from "./subscription.routes";
import projectCommentRoutes from "./project-comment.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/workspaces", workspaceRoutes);
router.use("/projects", projectRoutes);
router.use("/tasks", taskRoutes);
router.use("/notifications", notificationRoutes);
router.use("/webhooks", webhookRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/chat", chatRoutes);
router.use("/activities", activityRoutes);
router.use("/search", searchRoutes);
router.use("/invitations", invitationRoutes);
router.use("/projects", projectFileRoutes);
router.use("/project-comments", projectCommentRoutes);
router.use("/subscription", subscriptionRoutes);

export default router;
