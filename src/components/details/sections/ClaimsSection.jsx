import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export default function ClaimsSection({ project, conceptIndex, register, onChange }) {
  const [claim, setClaim] = useState("");
  const [detail, setDetail] = useState("");
  const [saving, setSaving] = useState(false);

  const permitted = register?.permitted || [];
  const banned = register?.banned || [];

  const save = async (next) => {
    setSaving(true);
    try {
      if (register?.id) {
        await base44.entities.ClaimRegister.update(register.id, next);
      } else {
        await base44.entities.ClaimRegister.create({
          project_id: project.id,
          concept_index: conceptIndex,
          ...next
        });
      }
      onChange();
    } catch (error) {
      toast.error("Could not save the claim register");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const add = async (kind) => {
    if (!claim.trim()) {
      toast.error("Write the claim first");
      return;
    }
    const entry =
      kind === "permitted"
        ? { claim: claim.trim(), source: detail.trim() }
        : { claim: claim.trim(), reason: detail.trim() };

    await save({
      permitted: kind === "permitted" ? [...permitted, entry] : permitted,
      banned: kind === "banned" ? [...banned, entry] : banned
    });
    setClaim("");
    setDetail("");
  };

  const remove = async (kind, index) => {
    await save({
      permitted: kind === "permitted" ? permitted.filter((_, i) => i !== index) : permitted,
      banned: kind === "banned" ? banned.filter((_, i) => i !== index) : banned
    });
  };

  return (
    <div className="space-y-5">
      <p className="text-xs text-slate-500">
        Claims that may be made (with their source) and claims that must never be made (with the reason).
        Everything else in the app is unverified until it is listed here.
      </p>

      {[
        { kind: "permitted", label: "Permitted claims", items: permitted, placeholder: "Source for this claim" },
        { kind: "banned", label: "Banned claims", items: banned, placeholder: "Why this claim is banned" }
      ].map((group) => (
        <div key={group.kind}>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">{group.label}</p>
          {group.items.length === 0 ? (
            <p className="text-sm text-amber-300/80">NOT SET — nothing recorded yet.</p>
          ) : (
            <ul className="space-y-2">
              {group.items.map((item, index) => (
                <li key={index} className="flex items-start justify-between gap-3 rounded-xl border border-slate-700/70 bg-slate-900/40 p-3">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200">{item.claim}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {group.kind === "permitted"
                        ? `source: ${item.source || "NOT SET"}`
                        : `reason: ${item.reason || "NOT SET"}`}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={saving}
                    onClick={() => remove(group.kind, index)}
                    className="text-slate-500 hover:text-red-400 hover:bg-red-500/10 flex-shrink-0 h-8 w-8"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-2 flex flex-col sm:flex-row gap-2">
            <Input
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              placeholder="New claim"
              className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
            />
            <Input
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={group.placeholder}
              className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
            />
            <Button
              disabled={saving}
              onClick={() => add(group.kind)}
              className="bg-slate-700 hover:bg-slate-600 text-white gap-1.5 flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}