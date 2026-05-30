
"use client";

import React, { useState } from "react";
import { Topic } from "@/lib/types";
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Sparkles, 
  Loader2, 
  Zap,
  Calendar,
  ChevronRight,
  FolderOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { smartTaskBreakdown } from "@/ai/flows/smart-task-breakdown-tool";
import { useToast } from "@/hooks/use-toast";

interface TaskBoardProps {
  topic: Topic;
  onAddTask: (topicId: string, content: string) => void;
  onToggleTask: (topicId: string, taskId: string) => void;
  onDeleteTask: (topicId: string, taskId: string) => void;
  onAddBatchTasks: (topicId: string, contents: string[]) => void;
}

export function TaskBoard({ 
  topic, 
  onAddTask, 
  onToggleTask, 
  onDeleteTask, 
  onAddBatchTasks 
}: TaskBoardProps) {
  const [newTaskContent, setNewTaskContent] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const { toast } = useToast();

  const handleAddTask = () => {
    if (newTaskContent.trim()) {
      onAddTask(topic.id, newTaskContent);
      setNewTaskContent("");
    }
  };

  const handleAiBreakdown = async () => {
    setIsAiLoading(true);
    try {
      const result = await smartTaskBreakdown({ goal: topic.name });
      if (result && result.subTasks) {
        onAddBatchTasks(topic.id, result.subTasks);
        toast({
          title: "AI Breakdown Complete",
          description: `Đã thêm ${result.subTasks.length} nhiệm vụ mới gợi ý bởi AI cho danh mục "${topic.name}".`,
        });
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể thực hiện chia nhỏ nhiệm vụ lúc này.",
        variant: "destructive",
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const sortedTasks = [...topic.tasks].sort((a, b) => {
    if (a.completed === b.completed) return b.createdAt - a.createdAt;
    return a.completed ? 1 : -1;
  });

  const completedCount = topic.tasks.filter(t => t.completed).length;

  return (
    <div className="flex-1 overflow-y-auto p-8 max-w-5xl mx-auto w-full">
      <header className="mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 px-3 py-0.5 rounded-full font-semibold">
                Workspace
              </Badge>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
              <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <FolderOpen className="w-3.5 h-3.5" />
                <span>{topic.name}</span>
              </div>
            </div>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">{topic.name}</h1>
          </div>
          <Button 
            onClick={handleAiBreakdown} 
            disabled={isAiLoading}
            className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 rounded-xl px-6"
          >
            {isAiLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            AI Breakdown
          </Button>
        </div>

        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-accent" />
            <span>{completedCount} / {topic.tasks.length} Hoàn thành</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Danh mục: {topic.name}</span>
          </div>
        </div>
      </header>

      <div className="mb-8 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-150">
        <div className="flex gap-3 bg-white p-2 rounded-2xl shadow-sm border border-border">
          <Input
            placeholder={`Thêm ghi chú vào "${topic.name}"...`}
            value={newTaskContent}
            onChange={(e) => setNewTaskContent(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
            className="border-none bg-transparent shadow-none focus-visible:ring-0 text-lg py-6"
          />
          <Button 
            onClick={handleAddTask} 
            size="icon" 
            className="h-12 w-12 rounded-xl bg-accent hover:bg-accent/90 shrink-0"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      </div>

      <div className="grid gap-3 mb-10">
        {sortedTasks.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl opacity-60">
            <Zap className="w-12 h-12 text-primary/20 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-foreground mb-1">Danh mục trống</h3>
            <p className="text-muted-foreground">Thêm một ghi chú hoặc sử dụng AI Breakdown để bắt đầu.</p>
          </div>
        ) : (
          sortedTasks.map((task) => (
            <Card 
              key={task.id} 
              className={`group border-none shadow-sm transition-all duration-300 rounded-2xl overflow-hidden hover:shadow-md ${
                task.completed ? "bg-muted/30" : "bg-white"
              }`}
            >
              <CardContent className="p-4 flex items-center gap-4">
                <button
                  onClick={() => onToggleTask(topic.id, task.id)}
                  className="shrink-0 transition-transform active:scale-90"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-accent fill-accent/10" />
                  ) : (
                    <Circle className="w-6 h-6 text-muted-foreground hover:text-accent transition-colors" />
                  )}
                </button>
                <span className={`flex-1 text-base transition-all duration-300 ${
                  task.completed ? "text-muted-foreground line-through opacity-60" : "text-foreground font-medium"
                }`}>
                  {task.content}
                </span>
                <button
                  onClick={() => onDeleteTask(topic.id, task.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
