// src/components/LeaveConfirmModal.jsx
import React from "react";

export default function LeaveConfirmModal({ open="", onCancel="", onConfirm="", title="", message="", confirmLabel = "Leave" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-lg shadow-lg max-w-lg w-full mx-4 p-5 transform transition-transform">
        <h3 className="text-lg font-semibold mb-2">{title || "Unsaved changes"}</h3>
        <p className="text-sm text-gray-700 mb-4">{message || "You have unsaved changes. Leaving will reset the form."}</p>

        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="px-3 py-2 rounded border">
            Stay
          </button>
          <button onClick={onConfirm} className="px-4 py-2 rounded bg-emerald-600 text-white hover:bg-emerald-700">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
