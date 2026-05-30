"use client";

import React, { useState } from "react";
import { Task } from "@/lib/types";
import { Trash2, Plus, ChevronRight, ChevronDown, Edit2, Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: Task;
  topicId: string;
  level?: number;
  isEditMode?: boolean;
  onDelete: (topicId: string, taskId: string) => void;
  onEdit: (topicId: string, taskId: string, content: string) => void;
  onAddChild: (topicId: string, content: string, parentId: string) => void;
}

export function TaskItem({ 
  task, 
  topicId, 
  level = 0, 
  isEditMode = false,
  onDelete, 
  onEdit,
  onAddChild 
}: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showAddChild, setShowAddChild] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(task.content);
  const [newChildContent, setNewChildContent] = useState("");

  const handleAddChild = () => {
    if (newChildContent.trim()) {
      onAddChild(topicId, newChildContent, task.id);
      setNewChildContent("");
      setShowAddChild(false);
      setIsExpanded(true);
    }
  };

  const handleSaveEdit = () => {
    if (editContent.trim()) {
      onEdit(topicId, task.id, editContent);
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditContent(task.content);
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <Card 
        className={cn(
          "group border-none shadow-sm transition-all duration-300 rounded-2xl overflow-hidden bg-white",
          isEditMode && "ring-1 ring-accent/20 shadow-md"
        )}
      >
        <CardContent className="p-4 flex items-start gap-3">
          <div className="flex-1 flex flex-col gap-2">
            {isEditing ? (
              <div className="flex gap-2 w-full">
                <Input
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveEdit();
                    if (e.key === "Escape") handleCancelEdit();
                  }}
                  className="rounded-xl flex-1"
                  autoFocus
                />
                <Button size="icon" variant="ghost" onClick={handleSaveEdit} className="text-accent">
                  <Check className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={handleCancelEdit} className="text-muted-foreground">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <span className="text-base text-foreground font-medium">
                {task.content}
              </span>
            )}
          </div>

          {!isEditing && (
            <div className="flex items-center gap-1">
              {/* Only show actions if Edit Mode is ON */}
              {isEditMode ? (
                <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
                  <button
                    onClick={() => setShowAddChild(!showAddChild)}
                    className="p-2 text-accent hover:bg-accent/10 rounded-xl transition-all"
                    title="Thêm ghi chú con"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-all"
                    title="Sửa"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(topicId, task.id)}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-xl transition-all"
                    title="Xóa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : null}

              {(task.children.length > 0) && (
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-2 text-muted-foreground hover:bg-muted rounded-xl transition-all"
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {showAddChild && (
        <div className="ml-10 flex flex-col gap-2 p-2 bg-muted/20 rounded-2xl border border-dashed border-muted animate-in fade-in slide-in-from-left-2 duration-200">
          <div className="flex gap-2">
            <Input
              placeholder="Nội dung ghi chú con..."
              value={newChildContent}
              onChange={(e) => setNewChildContent(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddChild()}
              className="rounded-xl bg-white"
              autoFocus
            />
            <Button onClick={handleAddChild} size="sm" className="rounded-xl bg-accent px-4">
              Lưu
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowAddChild(false)} className="rounded-xl">
              Hủy
            </Button>
          </div>
        </div>
      )}

      {isExpanded && task.children.length > 0 && (
        <div className="ml-8 border-l-2 border-muted/50 pl-4 flex flex-col gap-2 mt-1">
          {task.children.map((child) => (
            <TaskItem
              key={child.id}
              task={child}
              topicId={topicId}
              level={level + 1}
              isEditMode={isEditMode}
              onDelete={onDelete}
              onEdit={onEdit}
              onAddChild={onAddChild}
            />
          ))}
        </div>
      )}
    </div>
  );
}
