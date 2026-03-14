import { Response } from "express";
import { db } from "../config/firebase";
import { AuthenticatedRequest, ApiResponse } from "../types";
import { CookingSession, StartSessionBody, UpdateSessionBody } from "../models/session.types";

const SESSIONS_COLLECTION = "cooking_sessions";

// POST /api/session/start
export const startSession = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    const { recipeId, recipeData } = req.body as StartSessionBody;

    if (!recipeId || !recipeData) {
      res.status(400).json({ success: false, message: "recipeId and recipeData are required." });
      return;
    }

    const now = Date.now();
    const session: CookingSession = {
      uid: req.uid!,
      recipeId,
      recipeData,       // ← save full recipe
      currentStep: 0,
      timers: [],
      startedAt: now,
      updatedAt: now,
    };

    await db.collection(SESSIONS_COLLECTION).doc(req.uid!).set(session);

    res.status(201).json({ success: true, message: "Session started.", data: { session } });
  } catch (error) {
    console.error("startSession error:", error);
    res.status(500).json({ success: false, message: "Failed to start session." });
  }
};

// PUT /api/session/update
export const updateSession = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    const sessionRef = db.collection(SESSIONS_COLLECTION).doc(req.uid!);
    const sessionDoc = await sessionRef.get();

    if (!sessionDoc.exists) {
      res.status(404).json({ success: false, message: "No active session found." });
      return;
    }

    const { currentStep, timers } = req.body as UpdateSessionBody;
    const updates: Partial<CookingSession> = { updatedAt: Date.now() };

    if (currentStep !== undefined) updates.currentStep = currentStep;
    if (timers !== undefined) updates.timers = timers;

    await sessionRef.update(updates);

    res.status(200).json({ success: true, message: "Session updated.", data: { updates } });
  } catch (error) {
    console.error("updateSession error:", error);
    res.status(500).json({ success: false, message: "Failed to update session." });
  }
};

// GET /api/session/active
export const getActiveSession = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    const sessionDoc = await db.collection(SESSIONS_COLLECTION).doc(req.uid!).get();

    if (!sessionDoc.exists) {
      res.status(200).json({ success: true, message: "No active session.", data: { session: null } });
      return;
    }

    const session = sessionDoc.data() as CookingSession;

    // Return everything frontend needs to resume
    res.status(200).json({
      success: true,
      message: "Session retrieved.",
      data: {
        recipeId: session.recipeId,
        recipeData: session.recipeData,       // ← full recipe with steps
        currentStep: session.currentStep,     // ← which step they were on
        timers: session.timers,               // ← timer state
        startedAt: session.startedAt,
        updatedAt: session.updatedAt,
      }
    });
  } catch (error) {
    console.error("getActiveSession error:", error);
    res.status(500).json({ success: false, message: "Failed to get session." });
  }
};

// DELETE /api/session/end
export const endSession = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    const sessionRef = db.collection(SESSIONS_COLLECTION).doc(req.uid!);
    const sessionDoc = await sessionRef.get();

    if (!sessionDoc.exists) {
      res.status(404).json({ success: false, message: "No active session found." });
      return;
    }

    await sessionRef.delete();

    res.status(200).json({ success: true, message: "Session ended." });
  } catch (error) {
    console.error("endSession error:", error);
    res.status(500).json({ success: false, message: "Failed to end session." });
  }
};