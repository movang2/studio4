"use client";

import React, { useState } from "react";
import { Task } from "@/lib/types";
import { CheckCircle2, Circle, Trash2, Plus, ChevronRight, ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: Task;
  topicId: string;
  level?: number;
  onToggle: (topicId: string, taskId: string) => void;
  onDelete: (topicId: string, taskId: string) => void;
  onAddChild: (topicId: string, content: string, parentId: string) => void;
}

export function TaskItem({ 
  task, 
  topicId, 
  level = 0, 
  onToggle, 
  onDelete, 
  onAddChild 
}: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showAddChild, setShowAddChild] = useState(false);
  const [newChildContent, setNewChildContent] = useState("");

  const handleAddChild = () => {
    if (newChildContent.trim()) {
      onAddChild(topicId, newChildContent, task.id);
      setNewChildContent("");
      setShowAddChild(false);
      setIsExpanded(true);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Card 
        className={cn(
          "group border-none shadow-sm transition-all duration-300 rounded-2xl overflow-hidden hover:shadow-md",
          task.completed ? "bg-muted/30" : "bg-white"
        )}
      >
        <CardContent className="p-4 flex items-center gap-3">
          <button
            onClick={() => onToggle(topicId, task.id)}
            className="shrink-0 transition-transform active:scale-90"
          >
            {task.completed ? (
              <CheckCircle2 className="w-6 h-6 text-accent fill-accent/10" />
            ) : (
              <Circle className="w-6 h-6 text-muted-foreground hover:text-accent transition-colors" />
            )}
          </button>
          
          <div className="flex-1 flex flex-col">
            <span className={cn(
              "text-base transition-all duration-300",
              task.completed ? "text-muted-foreground line-through opacity-60" : "text-foreground font-medium"
            )}>
              {task.content}
            </span>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setShowAddChild(!showAddChild)}
              className="p-2 text-muted-foreground hover:text-accent hover:bg-accent/10 rounded-xl transition-all"
              title="Thêm con"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(topicId, task.id)}
              className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all"
              title="Xóa"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {task.children.length > 0 && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-2 text-muted-foreground hover:bg-muted rounded-xl transition-all"
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      {showAddChild && (
        <div className="ml-10 flex gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
          <Input
            placeholder="Nội dung ghi chú con..."
            value={newChildContent}
            onChange={(e) => setNewChildContent(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddChild()}
            className="rounded-xl"
            autoFocus
          />
          <Button onClick={handleAddChild} size="sm" className="rounded-xl bg-accent">
            Lưu
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowAddChild(false)} className="rounded-xl">
            Hủy
          </Button>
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
              onToggle={onToggle}
              onDelete={onDelete}
              onAddChild={onAddChild}
            />
          ))}
        </div>
      )}
    </div>
  );
}
