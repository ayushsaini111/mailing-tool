// src/hooks/useLeaveConfirm.js
import { useCallback, useEffect, useMemo, useState, useRef } from "react";

/**
 * useLeaveConfirm
 *
 * - Accepts a snapshot object that represents the "clean" state of the form.
 * - Exposes:
 *   isDirty(liveSnapshot),
 *   askBeforeLeave(action, opts),
 *   confirmOpen,
 *   closeConfirm,
 *   confirmLeave,
 *   markClean,
 *   modalTitle, modalMessage, modalConfirmLabel
 *
 * askBeforeLeave accepts either:
 *   - a function to call (e.g. () => window.location.href = url)
 *   - a string URL (it will navigate when confirmed)
 *
 * opts can include:
 *   - type: optional string "leave" | "refresh" (informational only)
 *   - title: modal title override
 *   - message: modal message override
 *   - confirmLabel: confirm button label override
 */
export default function useLeaveConfirm(cleanSnapshot = {}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  // pendingActionRef stores the action to run when user confirms
  // use ref so closures don't stale
  const pendingActionRef = useRef(null);
  const pendingTypeRef = useRef(null);

  // dynamic modal texts
  const [modalTitle, setModalTitle] = useState("Unsaved changes");
  const [modalMessage, setModalMessage] = useState("You have unsaved changes. Do you want to continue?");
  const [modalConfirmLabel, setModalConfirmLabel] = useState("Leave");

  // currentSnapshot used to compute isDirty against live snapshot provided by caller
  const [currentSnapshot, setCurrentSnapshot] = useState(cleanSnapshot);

  // keep currentSnapshot updated when cleanSnapshot changes (shallow via JSON stringify)
  useEffect(() => {
    try {
      setCurrentSnapshot(cleanSnapshot);
    } catch (e) {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(cleanSnapshot)]);

  // isDirty compares the live snapshot (provided by caller) with the currentSnapshot
  const isDirty = useCallback(
    (liveSnapshot) => {
      try {
        return JSON.stringify(liveSnapshot) !== JSON.stringify(currentSnapshot);
      } catch (e) {
        return true;
      }
    },
    [currentSnapshot]
  );

  // askBeforeLeave: sets pending action and opens modal with optional texts
  const askBeforeLeave = useCallback(
    (action, { type = "leave", title, message, confirmLabel } = {}) => {
      // set modal texts (use provided overrides or defaults)
      if (title) setModalTitle(title); else setModalTitle("Unsaved changes");
      if (message) setModalMessage(message); else setModalMessage("You have unsaved changes. Do you want to continue?");
      if (confirmLabel) setModalConfirmLabel(confirmLabel); else setModalConfirmLabel("Leave");

      // store the action in a ref
      pendingActionRef.current = action;
      pendingTypeRef.current = type;

      // open modal
      setConfirmOpen(true);
    },
    []
  );

  // close modal and clear pending action (without executing)
  const closeConfirm = useCallback(() => {
    setConfirmOpen(false);
    pendingActionRef.current = null;
    pendingTypeRef.current = null;
  }, []);

  // confirm: close modal and execute pending action (if any)
  const confirmLeave = useCallback(() => {
    const action = pendingActionRef.current;
    // close modal first
    setConfirmOpen(false);
    pendingActionRef.current = null;
    pendingTypeRef.current = null;

    if (!action) return;

    // if action is a string treat as URL
    if (typeof action === "string") {
      try {
        window.location.href = action;
      } catch (e) {
        console.error(e);
      }
      return;
    }

    // if function -> call it (caller can set window.__skipBeforeUnload inside function if needed)
    if (typeof action === "function") {
      try {
        action();
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // markClean: caller can mark snapshot as clean (e.g. after save)
  const markClean = useCallback((newCleanSnapshot = {}) => {
    setCurrentSnapshot(newCleanSnapshot);
  }, []);

  // Expose useful values & functions
  return {
    isDirty,               // fn(liveSnapshot) => boolean
    askBeforeLeave,        // fn(action, opts) -> opens modal (action=function|string)
    confirmOpen,           // boolean
    closeConfirm,          // fn()
    confirmLeave,          // fn()
    markClean,             // fn(newSnapshot)
    modalTitle,            // string
    modalMessage,          // string
    modalConfirmLabel,     // string
  };
}
