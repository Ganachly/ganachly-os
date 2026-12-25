"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Upload, ExternalLink, Archive, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { archiveDocumentAction } from "../actions";
import { DOCUMENT_CATEGORIES, type DocumentCategory, type DocumentRow } from "../types";

interface Props {
  documents: DocumentRow[];
  canUpload: boolean;
  canDelete: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocumentsClient({ documents, canUpload, canDelete }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("fssai");
  const [description, setDescription] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [isRestricted, setIsRestricted] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const filtered =
    categoryFilter === "all"
      ? documents
      : documents.filter((d) => d.documentCategory === categoryFilter);

  function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      toast.error("Select a file to upload.");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("category", category);
      formData.append("description", description);
      if (expiryDate) formData.append("expiryDate", expiryDate);
      formData.append("isRestricted", String(category === "employee" || isRestricted));

      const resp = await fetch("/api/v1/documents/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await resp.json()) as {
        ok?: boolean;
        error?: { message?: string };
      };
      if (!resp.ok || !json.ok) {
        toast.error(json.error?.message ?? "Upload failed.");
        return;
      }

      toast.success("Document uploaded securely to private vault.");
      setOpen(false);
      setTitle("");
      setDescription("");
      setExpiryDate("");
      setFile(null);
      router.refresh();
    });
  }

  function handleOpenSignedUrl(docId: string) {
    startTransition(async () => {
      const resp = await fetch(`/api/v1/documents/${docId}/signed-url`);
      const json = (await resp.json()) as {
        signedUrl?: string;
        error?: { message?: string };
      };
      if (!resp.ok || !json.signedUrl) {
        toast.error(json.error?.message ?? "Could not generate signed URL.");
        return;
      }
      window.open(json.signedUrl, "_blank", "noopener,noreferrer");
    });
  }

  function handleArchive(docId: string) {
    startTransition(async () => {
      const res = await archiveDocumentAction({ id: docId });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Document archived.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant={categoryFilter === "all" ? "default" : "outline"}
            onClick={() => setCategoryFilter("all")}
            className={categoryFilter === "all" ? "bg-[#4A281C] text-[#FFF4E3]" : ""}
          >
            All ({documents.length})
          </Button>
          {DOCUMENT_CATEGORIES.map((cat) => (
            <Button
              key={cat.value}
              size="sm"
              variant={categoryFilter === cat.value ? "default" : "outline"}
              onClick={() => setCategoryFilter(cat.value)}
              className={categoryFilter === cat.value ? "bg-[#4A281C] text-[#FFF4E3]" : ""}
            >
              {cat.label}
            </Button>
          ))}
        </div>
        {canUpload && (
          <Button onClick={() => setOpen(true)} className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Upload className="mr-1.5 h-4 w-4" />
            Upload Document
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">File / Size</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No documents in this category yet. Upload FSSAI licenses, GST certificates, invoices, or warranties securely.
                </td>
              </tr>
            ) : (
              filtered.map((doc) => (
                <tr key={doc.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-medium text-[#4A281C]">
                      <span>{doc.title}</span>
                      {doc.isRestricted && (
                        <Badge variant="warning" className="text-[10px]">
                          <Lock className="mr-0.5 h-2.5 w-2.5" /> Restricted
                        </Badge>
                      )}
                    </div>
                    {doc.description && <div className="text-xs text-[#4A281C]/60">{doc.description}</div>}
                  </td>
                  <td className="px-4 py-3 capitalize text-xs">
                    {doc.documentCategory.replace(/_/g, " ")}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">
                    <div className="font-mono truncate max-w-[200px]">{doc.fileName}</div>
                    <div>{formatBytes(doc.fileSizeBytes)}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{doc.expiryDate || "—"}</td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleOpenSignedUrl(doc.id)}
                    >
                      <ExternalLink className="mr-1 h-3.5 w-3.5" /> Open
                    </Button>
                    {canDelete && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={isPending}
                        onClick={() => handleArchive(doc.id)}
                      >
                        <Archive className="h-3.5 w-3.5 text-[#4A281C]/70" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload Private Document</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-3 py-2">
            <div className="space-y-1">
              <Label>Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="FSSAI License 2026-27" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Category</Label>
                <select
                  value={category}
                  onChange={(e) => {
                    const v = e.target.value as DocumentCategory;
                    setCategory(v);
                    if (v === "employee") setIsRestricted(true);
                  }}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {DOCUMENT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Expiry Date (optional)</Label>
                <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>File (PDF, JPG, PNG, WebP, CSV, XLSX — max 15 MB) *</Label>
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,.csv,.xlsx,.xls"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#4A281C]/80">
              <input
                type="checkbox"
                checked={category === "employee" || isRestricted}
                disabled={category === "employee"}
                onChange={(e) => setIsRestricted(e.target.checked)}
              />
              Mark restricted (only accessible to roles with <code>employees.payroll_view</code>)
            </label>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                {isPending ? "Uploading..." : "Upload Securely"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
