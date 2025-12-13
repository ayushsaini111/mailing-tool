// src/app/page.jsx
import EmailTemplateEditor from "@/components/EmailTemplateEditor/EmailTemplateEditorResponsive";
import { loadTemplates } from "@/services/templatesService.server";

export default async function Page() {
  const initialBlocks = await loadTemplates();
  return (
    <main className="max-w-8xl mx-auto">
      <EmailTemplateEditor initialBlocks={initialBlocks} />
    </main>
  );
}
