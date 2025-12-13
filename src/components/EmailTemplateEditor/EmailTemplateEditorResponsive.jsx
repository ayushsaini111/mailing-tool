// src/components/EmailTemplateEditor/EmailTemplateEditorResponsive.jsx
"use client";
import React, { useEffect, useMemo, useState } from "react";
import EmailTemplateEditor from "./EmailTemplateEditor"; // your original desktop component (unchanged)
import BlockEditor from "@/components/BlockEditor";
import PreviewIframe from "@/components/PreviewIframe";
import { buildHtml } from "@/lib/emailBuilder";
import { sendEmail as sendEmailClient } from "@/lib/apiClient";
import useFetchBlocks from "@/hooks/useFetchBlocks";
import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import LeaveConfirmModal from "@/components/LeaveConfirmModal";


/**
 * useIsMobile - a small hook that keeps track of window width.
 * This is safe to call on the client; we still declare it unconditionally.
 */
function useIsMobile(breakpoint = 1024) {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener ? mq.addEventListener("change", onChange) : mq.addListener(onChange);
    return () => {
      mq.removeEventListener ? mq.removeEventListener("change", onChange) : mq.removeListener(onChange);
    };
  }, [breakpoint]);

  return isMobile;
}

export default function EmailTemplateEditorResponsive(props) {
  const { initialBlocks = [], fetchUrl = "/api/blocks" } = props;

  // -------------------------------
  // IMPORTANT: declare ALL hooks here (unconditionally)
  // so hook order never changes between renders.
  // -------------------------------

  const isMobile = useIsMobile(1024);                          // custom hook (unconditional)
  const { blocks: fetchedBlocks, loading, refresh } = useFetchBlocks(fetchUrl); // fetch hook (unconditional)

  // mounted guard to avoid server/client markup mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // local mobile editor states (also declared unconditionally)
  const DEFAULT_LOGO = "https://coming-soon-wine-ten.vercel.app//fulllogo.png";
  const [blocks, setBlocks] = useState(initialBlocks.length ? initialBlocks : fetchedBlocks);
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [footerNote, setFooterNote] = useState("");
  const [recipient, setRecipient] = useState("");
  const [senderEmail, setSenderEmail] = useState("info@oryvia.in");
  const [subject, setSubject] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [activeTab, setActiveTab] = useState("template"); // "template" | "preview"
  const brevoUrl = "https://app-smtp.brevo.com/statistics#d3295797-7ec3-4b94-a5c4-3139fe081806";

  // html memo
  const html = useMemo(() => buildHtml({ blocks, logoUrl, footerNote }), [blocks, logoUrl, footerNote]);

  // keep blocks in sync when fetchedBlocks change
  useEffect(() => {
    if (!initialBlocks.length && fetchedBlocks && fetchedBlocks.length) setBlocks(fetchedBlocks);
  }, [initialBlocks, fetchedBlocks]);

  // subject auto-fill
  useEffect(() => {
    if (!subject) {
      const h1 = blocks.find(b => b.type === "h1")?.content;
      setSubject(h1 || "Message from Oryvia");
    }
  }, [blocks, subject]);

  // send handler
  const onSend = async () => {
    if (!recipient) { setStatus("Please provide a recipient email"); return; }
    setSending(true);
    setStatus("Sending...");
    try {
      await sendEmailClient({ email: recipient, subject: subject || "Message from Oryvia", senderEmail, html });
      setStatus("Email sent via Bravo");
    } catch (err) {
      setStatus("Send failed: " + String(err));
    } finally {
      setSending(false);
    }
  };

  // -------------------------------
  // leave-confirm integration (added)
  // -------------------------------
  const cleanSnapshot = useMemo(() => ({
    blocks: initialBlocks.length ? initialBlocks : (fetchedBlocks || []),
    logoUrl: DEFAULT_LOGO,
    footerNote: ""
  }), [initialBlocks, fetchedBlocks, DEFAULT_LOGO]);

  const {
    isDirty,         // function(liveSnapshot) => boolean
    askBeforeLeave,  // function(action) -> opens modal
    confirmOpen,
    closeConfirm,
    confirmLeave,
    markClean
  } = useLeaveConfirm(cleanSnapshot);

  // native beforeunload (refresh/close)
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


  // mark clean after successful send
  useEffect(() => {
    if (status === "Email sent via Bravo") {
      markClean({ blocks, logoUrl, footerNote });
    }
  }, [status, markClean, blocks, logoUrl, footerNote]);

  // open analytics with confirm if dirty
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
        message: "Your form content will be lost if you continue. Go to Analytics?",
        confirmLabel: "Go"
      }
    );
  } else {
    // safe navigation: no modal needed
    window.__skipBeforeUnload = true;
    window.location.href = brevo;
  }
};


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

  // If we are not yet mounted on client, render a placeholder that matches server HTML
  if (!mounted) {
    return <div style={{ minHeight: "100vh" }} />;
  }

  // If not mobile -> render your desktop component (unchanged)
  if (!isMobile) {
    // We pass initialBlocks & fetchUrl to the desktop editor as before.
    return <EmailTemplateEditor initialBlocks={initialBlocks} fetchUrl={fetchUrl} />;
  }

  // -------------------------------
  // MOBILE UI (unchanged logic & layout from your previous mobile implementation)
  // -------------------------------
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* Page heading — changes based on active tab */}
      <div className="bg-white border-b border-gray-200 p-4">
        <h2 className="text-lg font-semibold">
          {activeTab === "template" ? "Template" : "Preview"}
        </h2>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-auto p-3 pb-24">
        {activeTab === "template" ? (
          /* ---------------- TEMPLATE TAB ---------------- */
          <div className="space-y-4">

            <div className="bg-white rounded-lg p-3 shadow-sm">
              <label className="block text-sm font-medium">Logo URL</label>
              <input
                value={logoUrl}
                onChange={e => setLogoUrl(e.target.value)}
                className="w-full mt-2 p-2 rounded-lg border border-gray-200"
              />
            </div>

            <div className="bg-white rounded-lg p-3 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <strong>Blocks</strong>
                <div className="flex items-center gap-2">
                  <button
                onClick={resetToPrimary}
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Reset Template
              </button>
                  {loading && <span className="text-sm text-gray-500">Loading…</span>}
                </div>
              </div>
              <BlockEditor blocks={blocks}
  setBlocks={setBlocks}
  originalBlocks={initialBlocks}/>
            </div>

            <div className="bg-white rounded-lg p-3 shadow-sm">
              <label className="block text-sm font-medium">Footer note (optional)</label>
              <input
                value={footerNote}
                onChange={e => setFooterNote(e.target.value)}
                className="w-full mt-2 p-2 rounded-lg border border-gray-200"
              />
            </div>

            <div className="bg-white rounded-lg p-3 shadow-sm">
              <h3 className="text-sm font-semibold mb-2">Send email</h3>

              <div className="space-y-2">
                <div>
                  <label className="block text-sm font-medium">Recipient email</label>
                  <input
                    placeholder="recipient@example.com"
                    value={recipient}
                    onChange={e => setRecipient(e.target.value)}
                    className="w-full mt-1 p-2 rounded-lg border border-gray-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium">Sender email</label>
                  <input
                    value={senderEmail}
                    onChange={e => setSenderEmail(e.target.value)}
                    className="w-full mt-1 p-2 rounded-lg border border-gray-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium">Subject</label>
                  <input
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    className="w-full mt-1 p-2 rounded-lg border border-gray-200"
                  />
                </div>

                <div className="flex gap-2 mt-2">
                  <button
                    onClick={onSend}
                    disabled={sending}
                    className={`flex-1 px-4 py-2 rounded-md text-white ${
                      sending ? "bg-emerald-300" : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                  >
                    {sending ? "Sending..." : "Send via Bravo"}
                  </button>
                </div>

                <div className="text-sm text-gray-600">{status}</div>
              </div>
            </div>
          </div>
        ) : (
          /* ---------------- PREVIEW TAB ---------------- */
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-3 shadow-sm">
              <PreviewIframe html={html} />
            </div>
          </div>
        )}
      </div>

      {/* Bottom tab bar */}
      <nav className="bg-white border-t border-gray-200 p-2 fixed bottom-0 left-0 right-0 lg:hidden">
        <div className="max-w-3xl mx-auto flex justify-around">

          {/* Template */}
          <button onClick={() => setActiveTab("template")} className="flex flex-col items-center text-sm">
            <svg className={`w-6 h-6 mb-1 ${activeTab === "template" ? "text-emerald-600" : "text-gray-400"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M4 6h16M4 12h10M4 18h16" strokeWidth="1.5" />
            </svg>
            <span className={`${activeTab === "template" ? "text-emerald-600" : "text-gray-500"}`}>Template</span>
          </button>

          {/* Preview */}
          <button onClick={() => setActiveTab("preview")} className="flex flex-col items-center text-sm">
            <svg className={`w-6 h-6 mb-1 ${activeTab === "preview" ? "text-emerald-600" : "text-gray-400"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12z" strokeWidth="1.5"/>
              <circle cx="12" cy="12" r="3" strokeWidth="1.5"/>
            </svg>
            <span className={`${activeTab === "preview" ? "text-emerald-600" : "text-gray-500"}`}>Preview</span>
          </button>

          {/* Analytics (opens Brevo in same tab) */}
          <button
            onClick={openAnalytics}
            className="flex flex-col items-center text-sm"
          >
            <svg className="w-6 h-6 mb-1 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M3 3v18h18" strokeWidth="1.5" />
              <path d="M7 14l3-4 4 6 5-8" strokeWidth="1.5" />
            </svg>
            <span className="text-gray-500">Analytics</span>
          </button>

        </div>
      </nav>

      {/* Confirm modal (custom) */}
      <LeaveConfirmModal
        open={confirmOpen}
        onCancel={closeConfirm}
        onConfirm={confirmLeave}
        title="Unsaved changes"
        message="Your form content will be reset if you continue. Do you want to leave?"
        confirmLabel="Leave"
      />
    </div>
  );
}
