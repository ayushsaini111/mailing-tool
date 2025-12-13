// src/components/EmailTemplateEditor/EmailTemplateEditor.jsx
"use client";
import React, { useEffect, useMemo, useState } from "react";
import BlockEditor from "@/components/BlockEditor";
import PreviewIframe from "@/components/PreviewIframe";
import { buildHtml } from "@/lib/emailBuilder";
import { sendEmail as sendEmailClient } from "@/lib/apiClient";
import useFetchBlocks from "@/hooks/useFetchBlocks";
import Link from "next/link";
import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import LeaveConfirmModal from "@/components/LeaveConfirmModal";

export default function EmailTemplateEditor({
  initialBlocks = [],
  fetchUrl = "/api/blocks",
}) {
  const DEFAULT_LOGO = "https://coming-soon-wine-ten.vercel.app//fulllogo.png";
  const { blocks: fetchedBlocks, loading, refresh } = useFetchBlocks(fetchUrl);
  const [blocks, setBlocks] = useState(
    initialBlocks.length ? initialBlocks : fetchedBlocks
  );

  useEffect(() => {
    if (!initialBlocks.length && fetchedBlocks.length) setBlocks(fetchedBlocks);
  }, [initialBlocks, fetchedBlocks]);

  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [footerNote, setFooterNote] = useState("");
  const [recipient, setRecipient] = useState("");
  const [senderEmail, setSenderEmail] = useState("info@oryvia.in");
  const [subject, setSubject] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  const html = useMemo(
    () => buildHtml({ blocks, logoUrl, footerNote }),
    [blocks, logoUrl, footerNote]
  );

  useEffect(() => {
    if (!subject) {
      const h1 = blocks.find((b) => b.type === "h1")?.content;
      setSubject(h1 || "Message from Oryvia");
    }
  }, [blocks, subject]);

  // -------------------------------
  // leave-confirm integration (desktop)
  // -------------------------------
  const cleanSnapshot = useMemo(
    () => ({
      blocks: initialBlocks.length ? initialBlocks : fetchedBlocks || [],
      logoUrl: DEFAULT_LOGO,
      footerNote: "",
    }),
    [initialBlocks, fetchedBlocks, DEFAULT_LOGO]
  );

  const {
    isDirty,
    askBeforeLeave,
    confirmOpen,
    closeConfirm,
    confirmLeave,
    markClean,
    modalTitle,
    modalMessage,
    modalConfirmLabel,
  } = useLeaveConfirm(cleanSnapshot);

  useEffect(() => {
    const handler = (e) => {
      // if we set this flag elsewhere, skip showing native popup
      if (window.__skipBeforeUnload) return;

      if (isDirty({ blocks, logoUrl, footerNote })) {
        e.preventDefault();
        e.returnValue = "";
        return "";
      }
      return undefined;
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [blocks, logoUrl, footerNote, isDirty]);

  useEffect(() => {
    if (status === "Email sent via Bravo") {
      markClean({ blocks, logoUrl, footerNote });
    }
  }, [status, markClean, blocks, logoUrl, footerNote]);

  const openAnalytics = () => {
    const brevo =
      "https://app-smtp.brevo.com/statistics#d3295797-7ec3-4b94-a5c4-3139fe081806";

    const liveSnapshot = { blocks, logoUrl, footerNote };

    if (isDirty(liveSnapshot)) {
      // trigger custom modal with custom text
      askBeforeLeave(
        () => {
          window.__skipBeforeUnload = true;
          window.location.href = brevo;
        },
        {
          type: "leave",
          title: "Leave this page?",
          message:
            "Your form content will be lost if you continue. Go to Analytics?",
          confirmLabel: "Go",
        }
      );
    } else {
      // safe navigation: no modal needed
      window.__skipBeforeUnload = true;
      window.location.href = brevo;
    }
  };

  // reset to primary / initial template (uses askBeforeLeave for the custom modal)
  const resetToPrimary = () => {
    // create the actual reset action as a function
    const performReset = () => {
      // reset fields to the initial/clean snapshot
      const primaryBlocks = cleanSnapshot.blocks || [];
      setBlocks(primaryBlocks);
      setLogoUrl(cleanSnapshot.logoUrl || DEFAULT_LOGO);
      setFooterNote(cleanSnapshot.footerNote || "");
      // mark as clean so no further prompts immediately
      markClean({
        blocks: primaryBlocks,
        logoUrl: cleanSnapshot.logoUrl || DEFAULT_LOGO,
        footerNote: cleanSnapshot.footerNote || "",
      });
      setStatus("Template reset to primary");
    };

    // if dirty: show your custom modal and pass the action to run on Leave
    if (isDirty({ blocks, logoUrl, footerNote })) {
      // pass the function to askBeforeLeave so the modal's Leave button executes it
      askBeforeLeave(performReset, {
        title: "Reset template?",
        message:
          "This will revert the template to the primary layout. Continue?",
        confirmLabel: "Reset",
      });
    } else {
      // already clean — just reset immediately
      performReset();
    }
  };

  // -------------------------------

  const onSend = async () => {
    if (!recipient) {
      setStatus("Please provide a recipient email");
      return;
    }
    setSending(true);
    setStatus("Sending...");
    try {
      await sendEmailClient({
        email: recipient,
        subject: subject || "Message from Oryvia",
        senderEmail,
        html,
      });
      setStatus("Email sent via Bravo");
    } catch (err) {
      setStatus("Send failed: " + String(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-1 lg:grid-cols-2 items-start min-h-screen">
      {/* LEFT: scrollable editor */}
      <div className="max-h-[calc(100vh-2rem)] overflow-auto pr-2">
        <div className="bg-white shadow-sm rounded-lg p-4">
          <h2 className="text-lg font-semibold">Email editor</h2>

          <div className="mt-3">
            <label className="block text-sm font-medium">Logo URL</label>
            <input
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              className="w-full mt-1 p-2 rounded-lg border border-gray-200"
            />
          </div>

          <div className="mt-3">
            <div className="flex items-center gap-2 mb-2">
              <strong className="text-sm">Blocks</strong>
              <button
                onClick={resetToPrimary}
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Reset Template
              </button>

              {loading && (
                <span className="text-sm text-gray-500 ml-2">Loading…</span>
              )}
            </div>

<BlockEditor
  blocks={blocks}
  setBlocks={setBlocks}
  originalBlocks={initialBlocks}
/>
          </div>

          <div className="mt-3">
            <label className="block text-sm font-medium">
              Footer note (optional)
            </label>
            <input
              value={footerNote}
              onChange={(e) => setFooterNote(e.target.value)}
              className="w-full mt-1 p-2 rounded-lg border border-gray-200"
            />
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100">
            <h3 className="text-md font-semibold">Send email</h3>

            <div className="mb-2">
              <label className="block text-sm font-medium">
                Recipient email
              </label>
              <input
                placeholder="recipient@example.com"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full mt-1 p-2 rounded-lg border border-gray-200"
              />
            </div>

            <div className="mb-2">
              <label className="block text-sm font-medium">Sender email</label>
              <input
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                className="w-full mt-1 p-2 rounded-lg border border-gray-200"
              />
            </div>

            <div className="mb-2">
              <label className="block text-sm font-medium">Subject</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full mt-1 p-2 rounded-lg border border-gray-200"
              />
            </div>

            <div className="flex gap-2 mt-2">
              <button
                onClick={onSend}
                disabled={sending}
                className={`px-4 py-2 rounded-md text-white ${
                  sending
                    ? "bg-emerald-300"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {sending ? "Sending..." : "Send via Bravo"}
              </button>
              <button
                onClick={openAnalytics}
                className="px-4 py-2 rounded-md text-white bg-blue-600 hover:bg-blue-400"
              >
                Analytics
              </button>
            </div>
            <div className="mt-2 text-sm text-gray-600">{status}</div>
          </div>
        </div>
      </div>

      {/* RIGHT: full-height preview */}
      <div className="lg:w-5xl ">
        <div className="bg-white shadow-sm rounded-lg p-4 min-h-[96vh]">
          <h3 className="text-md font-semibold my-2">Preview</h3>

          <div className="h-full">
            <PreviewIframe html={html} />
          </div>
        </div>
      </div>

      {/* Confirm modal for desktop */}
      <LeaveConfirmModal
        open={confirmOpen}
        onCancel={closeConfirm}
        onConfirm={confirmLeave}
        title={modalTitle}
        message={modalMessage}
        confirmLabel={modalConfirmLabel}
      />
    </div>
  );
}
