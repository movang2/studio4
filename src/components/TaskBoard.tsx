"use client";

import React, { useState, useRef } from "react";
import { Topic } from "@/lib/types";
import { 
  Plus, 
  CheckCircle2, 
  Sparkles, 
  Loader2, 
  Zap,
  Calendar,
  ChevronRight,
  FolderOpen,
  Image as ImageIcon,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { smartTaskBreakdown } from "@/ai/flows/smart-task-breakdown-tool";
import { useToast } from "@/hooks/use-toast";
import { TaskItem } from "./TaskItem";

interface TaskBoardProps {
  topic: Topic;
  onAddTask: (topicId: string, content: string, parentId?: string, image?: string) => void;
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
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "Ảnh quá lớn",
          description: "Vui lòng chọn ảnh dưới 2MB.",
          variant: "destructive"
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddRootTask = () => {
    if (newTaskContent.trim() || selectedImage) {
      onAddTask(topic.id, newTaskContent, undefined, selectedImage || undefined);
      setNewTaskContent("");
      setSelectedImage(null);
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

  const countAllTasks = (tasks: any[]): number => {
    return tasks.reduce((acc, task) => acc + 1 + countAllTasks(task.children), 0);
  };

  const countCompletedTasks = (tasks: any[]): number => {
    return tasks.reduce((acc, task) => acc + (task.completed ? 1 : 0) + countCompletedTasks(task.children), 0);
  };

  const totalTasks = countAllTasks(topic.tasks);
  const completedTasks = countCompletedTasks(topic.tasks);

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
            <span>{completedTasks} / {totalTasks} Hoàn thành</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Danh mục: {topic.name}</span>
          </div>
        </div>
      </header>

      <div className="mb-8 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-150">
        <div className="flex flex-col gap-3 bg-white p-2 rounded-2xl shadow-sm border border-border">
          {selectedImage && (
            <div className="relative w-32 h-32 m-2">
              <img src={selectedImage} alt="Preview" className="w-full h-full object-cover rounded-xl border" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 shadow-md"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          <div className="flex gap-3">
            <Input
              placeholder={`Thêm ghi chú mẹ mới vào "${topic.name}"...`}
              value={newTaskContent}
              onChange={(e) => setNewTaskContent(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddRootTask()}
              className="border-none bg-transparent shadow-none focus-visible:ring-0 text-lg py-6"
            />
            <div className="flex gap-2">
              <input 
                type="file" 
                accept="image/*" 
                capture="environment"
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageChange}
              />
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => fileInputRef.current?.click()}
                className="h-12 w-12 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/5"
              >
                <ImageIcon className="w-6 h-6" />
              </Button>
              <Button 
                onClick={handleAddRootTask} 
                size="icon" 
                className="h-12 w-12 rounded-xl bg-accent hover:bg-accent/90 shrink-0"
              >
                <Plus className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 mb-20">
        {topic.tasks.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl opacity-60">
            <Zap className="w-12 h-12 text-primary/20 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-foreground mb-1">Danh mục trống</h3>
            <p className="text-muted-foreground">Bắt đầu bằng cách thêm một ghi chú mẹ.</p>
          </div>
        ) : (
          topic.tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              topicId={topic.id}
              onToggle={onToggleTask}
              onDelete={onDeleteTask}
              onAddChild={onAddTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
