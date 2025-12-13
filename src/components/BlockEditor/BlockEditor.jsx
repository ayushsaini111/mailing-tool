// src/components/BlockEditor/BlockEditor.jsx
"use client";
import React from "react";

/**
 * BlockEditor
 * - blocks, setBlocks : existing API
 * - originalBlocks : OPTIONAL (array) of original/initial blocks to compare against
 *
 * If originalBlocks is provided we compare each block by id and mark edited blocks visually.
 */
export default function BlockEditor({ blocks, setBlocks, originalBlocks = [] }) {
  const nextId = () => (blocks.length ? Math.max(...blocks.map(b => b.id)) + 1 : 1);

  const addBlock = (type = "p") => {
    let newBlock;
    if (type === "ul") newBlock = { id: nextId(), type: "ul", items: ["New item"] };
    else if (type === "cta") newBlock = { id: nextId(), type: "cta", text: "view site", link: "https://oryvia.in" };
    else newBlock = { id: nextId(), type, content: type === "h1" ? "New heading" : "New paragraph" };
    setBlocks(prev => [...prev, newBlock]);
  };

  const update = (id, patch) => setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...patch } : b));
  const remove = id => setBlocks(prev => prev.filter(b => b.id !== id));
  const move = (id, dir) => {
    const i = blocks.findIndex(b => b.id === id);
    const j = dir === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= blocks.length) return;
    const arr = [...blocks]; [arr[i], arr[j]] = [arr[j], arr[i]];
    setBlocks(arr);
  };

  // helper: find original block by id
  const findOriginal = (id) => originalBlocks.find(ob => ob && ob.id === id) || null;

  // helper: compare a block with its original to determine if it's changed
  const blockIsChanged = (block) => {
    const orig = findOriginal(block.id);
    if (!orig) {
      // if no original (newly added) -> mark changed
      return true;
    }

    // compare relevant fields depending on type
    if (block.type !== orig.type) return true;

    if (block.type === "ul") {
      // compare arrays length + items
      const a = (orig.items || []).map(String);
      const b = (block.items || []).map(String);
      if (a.length !== b.length) return true;
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return true;
      return false;
    }

    if (block.type === "cta") {
      if ((orig.text || "") !== (block.text || "")) return true;
      if ((orig.link || "") !== (block.link || "")) return true;
      return false;
    }

    // generic content compare for h1/h3/p and fallbacks
    if ((orig.content || "") !== (block.content || "")) return true;

    return false;
  };

  return (
    <div className="mt-3">
      <div className="flex gap-2 mb-3">
        <button onClick={() => addBlock("h1")} className="px-2 py-1 rounded border border-gray-200 hover:bg-gray-50">H1</button>
        <button onClick={() => addBlock("h3")} className="px-2 py-1 rounded border border-gray-200 hover:bg-gray-50">H3</button>
        <button onClick={() => addBlock("p")} className="px-2 py-1 rounded border border-gray-200 hover:bg-gray-50">Paragraph</button>
        <button onClick={() => addBlock("ul")} className="px-2 py-1 rounded border border-gray-200 hover:bg-gray-50">List</button>
        <button onClick={() => addBlock("cta")} className="px-2 py-1 rounded border border-gray-200 hover:bg-gray-50">CTA</button>
      </div>

      <div className="grid gap-3">
        {blocks.map((b, idx) => {
          const changed = blockIsChanged(b);
          return (
            <div
              key={b.id}
              className={`p-3 rounded-lg transition-all
                ${changed ? "border border-blue-500 bg-blue-50" : "border border-gray-100"}
              `}
            >
              <div className="flex justify-between items-center">
                <strong className="text-sm">{b.type.toUpperCase()} (id:{b.id})</strong>
                <div className="flex gap-2">
                  <button disabled={idx===0} onClick={() => move(b.id, "up")} className="px-2 py-1 rounded border border-gray-200 disabled:opacity-50">↑</button>
                  <button disabled={idx===blocks.length-1} onClick={() => move(b.id, "down")} className="px-2 py-1 rounded border border-gray-200 disabled:opacity-50">↓</button>
                  <button onClick={() => remove(b.id)} className="px-2 py-1 rounded text-red-600 border border-red-100 hover:bg-red-50">Remove</button>
                </div>
              </div>

              {b.type === "ul" ? (
                <div className="mt-3">
                  {(b.items || []).map((it, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input
                        value={it}
                        onChange={e => { const items = [...(b.items || [])]; items[i] = e.target.value; update(b.id, { items }); }}
                        className="flex-1 p-2 rounded border border-gray-200"
                      />
                      <button
                        onClick={() => { const items = [...(b.items || [])]; items.splice(i, 1); update(b.id, { items }); }}
                        className="px-2 py-1 rounded border border-gray-200 bg-white"
                      >
                        -
                      </button>
                    </div>
                  ))}
                  <button onClick={() => update(b.id, { items: [...(b.items || []), "New item"] })} className="px-2 py-1 rounded border border-gray-200">Add item</button>
                </div>
              ) : b.type === "cta" ? (
                <div className="mt-3 space-y-2">
                  <div>
                    <label className="block text-sm font-medium">Button text</label>
                    <input value={b.text} onChange={e => update(b.id, { text: e.target.value })} className="w-full mt-1 p-2 rounded border border-gray-200" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium">Button link</label>
                    <input value={b.link} onChange={e => update(b.id, { link: e.target.value })} className="w-full mt-1 p-2 rounded border border-gray-200" />
                  </div>
                </div>
              ) : (
                <div className="mt-3">
                  <textarea value={b.content} onChange={e => update(b.id, { content: e.target.value })} className="w-full min-h-[60px] p-2 rounded border border-gray-200" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
