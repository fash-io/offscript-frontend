import type { PublishContext, SubjectRef } from "@/lib/data/subjects";

export type Kind = "thought" | "conversation";

export type Draft = {
  kind: Kind;
  title: string;
  body: string;
  primary?: SubjectRef;
  focus: SubjectRef[];
  at?: PublishContext["at"];
  spoiler: boolean;
  /** The member chose a subject by hand, so it is worth keeping without any writing. */
  chosen: boolean;
  files: File[];
};

export const emptyDraft: Draft = { kind: "thought", title: "", body: "", focus: [], spoiler: false, chosen: false, files: [] };

export const isWorthKeeping = (draft: Draft) =>
  Boolean(draft.title.trim() || draft.body.trim() || draft.files.length || draft.spoiler || (draft.chosen && draft.primary));

/** What still stops this draft being published, in the member’s words. */
export function missing(draft: Draft) {
  const needs: string[] = [];
  if (draft.kind === "thought" && !draft.primary) needs.push("choose what it’s about");
  if (draft.kind === "conversation" && !draft.title.trim()) needs.push("give it a title");
  if (!draft.body.trim()) needs.push(draft.kind === "thought" ? "write your thought" : "write an opening message");
  return needs;
}

// IndexedDB rather than localStorage, so attachments survive a reload too.
function store<T>(mode: IDBTransactionMode, run: (objects: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("offscript", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("draft");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const transaction = open.result.transaction("draft", mode);
      const request = run(transaction.objectStore("draft"));
      transaction.oncomplete = () => {
        open.result.close();
        resolve(request.result);
      };
      transaction.onabort = () => {
        open.result.close();
        reject(transaction.error);
      };
    };
  });
}

export async function loadDraft(): Promise<Draft | null> {
  const [text, files] = await Promise.all([
    store("readonly", (objects) => objects.get("text")),
    store("readonly", (objects) => objects.get("files")),
  ]);
  return text ? { ...emptyDraft, ...text, files: files ?? [] } : null;
}

export const saveText = ({ files, ...text }: Draft) => {
  void files;
  return store("readwrite", (objects) => objects.put(text, "text"));
};
export const saveFiles = (files: File[]) => store("readwrite", (objects) => objects.put(files, "files"));
export const clearDraft = () => store("readwrite", (objects) => objects.clear());
