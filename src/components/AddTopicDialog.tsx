
"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

interface AddTopicDialogProps {
  onAddTopic: (name: string) => void;
  trigger?: React.ReactNode;
}

export function AddTopicDialog({ onAddTopic, trigger }: AddTopicDialogProps) {
  const [newTopicName, setNewTopicName] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreate = () => {
    if (newTopicName.trim()) {
      onAddTopic(newTopicName);
      setNewTopicName("");
      setIsDialogOpen(false);
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="icon" className="h-8 w-8 text-accent hover:text-accent hover:bg-accent/10">
            <Plus className="h-5 w-5" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Tạo danh mục mới</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground">
            Đặt tên cho danh mục của bạn (ví dụ: Công việc, Đời sống, Dự án cá nhân...)
          </p>
          <Input
            placeholder="Tên danh mục..."
            value={newTopicName}
            onChange={(e) => setNewTopicName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            className="rounded-xl py-6 text-lg"
            autoFocus
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl">Hủy</Button>
          <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl px-8" onClick={handleCreate}>
            Tạo ngay
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
