"use client";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function Submit({ children, className = "btn" }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending} aria-busy={pending}>
      {pending ? "Saving…" : children}
    </button>
  );
}

export function Copy({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  return (
    <button
      type="button"
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("done");
          setTimeout(() => setState("idle"), 2500);
        } catch {
          setState("failed");
        }
      }}
    >
      <span aria-live="polite">
        {state === "done" ? "Copied" : state === "failed" ? "Could not copy. Press and hold the text." : label}
      </span>
    </button>
  );
}

export function SaveLink({ path, refNo }: { path: string; refNo: string }) {
  const [state, setState] = useState("Save the link");
  return (
    <button
      type="button"
      className="btn quiet"
      onClick={async () => {
        const url = location.origin + path;
        try {
          if (navigator.share) await navigator.share({ title: `Arzi ${refNo}`, text: `My private Arzi link for ${refNo}`, url });
          else {
            await navigator.clipboard.writeText(url);
            setState("Link copied");
          }
        } catch (e) {
          if ((e as Error).name !== "AbortError") setState("Could not save. Try again.");
        }
      }}
    >
      {state}
    </button>
  );
}

export function Print() {
  return (
    <button type="button" className="btn quiet" onClick={() => print()}>
      Print or save as PDF
    </button>
  );
}

/** Shrinks to 2000 px JPEG on the phone. This also strips the location stored inside the photo. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === "application/pdf") return file;
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 2000 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise((ok, no) =>
    canvas.toBlob((b) => (b ? ok(b) : no(new Error("empty"))), "image/jpeg", 0.82),
  );
}

export function Uploader({ caseId, kind, label, more }: { caseId: string; kind: string; label: string; more: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function add(files: File[]) {
    setError("");
    for (const [i, file] of files.entries()) {
      setBusy(files.length > 1 ? `Adding ${i + 1} of ${files.length}…` : "Adding…");
      try {
        let body: Blob;
        try {
          body = await shrink(file);
        } catch {
          throw new Error("This phone could not open that photo. Try a JPG or a screenshot of it.");
        }
        const res = await fetch(`/case/${caseId}/evidence?kind=${kind}`, { method: "POST", body });
        if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "That did not upload. Try again.");
      } catch (e) {
        setError(e instanceof TypeError ? "No connection. Check your network and try again." : (e as Error).message);
        break;
      }
    }
    setBusy("");
    router.refresh();
  }

  return (
    <div>
      <label className={`btn ${more ? "quiet" : ""} file`} aria-busy={!!busy}>
        {busy || (more ? "Add another" : "Add photo")}
        <input
          type="file"
          aria-label={`Add photo: ${label}`}
          accept={kind === "bill" || kind === "other" ? "image/*,application/pdf" : "image/*"}
          multiple
          disabled={!!busy}
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            void add(files);
          }}
        />
      </label>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}
