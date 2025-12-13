// src/components/PreviewIframe/PreviewIframe.jsx
"use client";
import React, { useEffect, useRef } from "react";

export default function PreviewIframe({ html }) {
  const ref = useRef();

  useEffect(() => {
    const doc = ref.current?.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
    }
  }, [html]);

  return (
    <div className="h-[87vh] rounded-lg overflow-hidden border border-gray-100">
      <iframe ref={ref} title="preview" className="w-full h-full border-0" />
    </div>
  );
}
