"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { saveCategoryAction } from "../actions";
import type { ProductCategoryRow } from "../types";

export function CategoriesManager({
  categories,
  canManage,
}: {
  categories: ProductCategoryRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", description: "", sortOrder: 10 });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveCategoryAction({ ...form, isActive: true });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Category saved.");
      setForm({ name: "", slug: "", description: "", sortOrder: 10 });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {canManage ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-caramel-dark" />
              Add Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="cat-name">Name</Label>
                <Input
                  id="cat-name"
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((s) => ({
                      ...s,
                      name,
                      slug: name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, ""),
                    }));
                  }}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="cat-slug">Slug</Label>
                <Input
                  id="cat-slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((s) => ({ ...s, slug: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="cat-desc">Description</Label>
                <Input
                  id="cat-desc"
                  value={form.description}
                  onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
                />
              </div>
              <Button type="submit" size="sm" className="w-full" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save Category
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card className={canManage ? "lg:col-span-2" : "lg:col-span-3"}>
        <CardHeader>
          <CardTitle className="text-sm">Categories ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5"
            >
              <div>
                <p className="font-medium text-sm text-foreground">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.description || c.slug}</p>
              </div>
              <Badge variant={c.isActive ? "success" : "secondary"}>
                {c.isActive ? "Active" : "Hidden"}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
