import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

// A closed section can only be reopened with a written reason,
// which is stored as a decision log entry.
export default function ReopenReasonDialog({ open, sectionLabel, onCancel, onConfirm }) {
  const [reason, setReason] = useState("");

  const handleConfirm = () => {
    if (!reason.trim()) return;
    onConfirm(reason.trim());
    setReason("");
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent className="bg-slate-800 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-white">Reopen “{sectionLabel}”</DialogTitle>
          <DialogDescription className="text-slate-400">
            A closed section stays closed unless you write down why it needs to change.
            Your reason is saved to the decision log.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="What changed, and what are you reopening this for?"
          className="min-h-[110px] bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
        />
        <DialogFooter>
          <Button variant="ghost" onClick={onCancel} className="text-slate-300 hover:text-white hover:bg-slate-700">
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!reason.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Reopen with reason
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}