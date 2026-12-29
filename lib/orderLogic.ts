export const SERVICE_TARGETS: Record<string, number> = {
  POLICE_CERT: 10,
  APOSTILLE: 7,
  FINGERPRINT: 3,
};

export const STAGE_ORDER = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
];

export function getNextStage(currentStage: string): string | null {
  if (currentStage === "ON_HOLD") {
    return null; // Can't move to next from on hold, must release first
  }
  const index = STAGE_ORDER.indexOf(currentStage);
  if (index === -1 || index === STAGE_ORDER.length - 1) return null;
  return STAGE_ORDER[index + 1];
}

export function canMoveToNextStage(currentStage: string): boolean {
  return getNextStage(currentStage) !== null;
}

export function canPlaceOnHold(currentStage: string): boolean {
  return currentStage !== "DELIVERED";
}

export function canReleaseFromHold(currentStage: string, heldFrom: string | null): boolean {
  return currentStage === "ON_HOLD" && heldFrom !== null;
}

export function validateStageTransition(
  currentStage: string,
  targetStage: string,
  heldFrom: string | null
): { valid: boolean; error?: string } {
  if (currentStage === targetStage) {
    return { valid: false, error: "Order already in this stage" };
  }

  if (currentStage === "ON_HOLD") {
    if (targetStage !== heldFrom) {
      return { valid: false, error: "Must return to the stage it left (ON_HOLD)" };
    }
    return { valid: true };
  }

  if (!STAGE_ORDER.includes(targetStage)) {
    return { valid: false, error: "Invalid target stage" };
  }

  const currentIndex = STAGE_ORDER.indexOf(currentStage);
  const targetIndex = STAGE_ORDER.indexOf(targetStage);

  if (targetIndex !== currentIndex + 1) {
    return { valid: false, error: "Can only move to the next stage" };
  }

  return { valid: true };
}
