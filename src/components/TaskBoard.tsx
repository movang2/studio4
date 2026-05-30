"use client";

import React, { useState, useMemo } from "react";
import { Topic, Task } from "@/lib/types";
import { 
  Plus, 
  Sparkles, 
  Loader2, 
  Zap,
  ChevronRight,
  FolderOpen,
  Search,
  X,
  Settings2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { smartTaskBreakdown } from "@/ai/flows/smart-task-breakdown-tool";
import { useToast } from "@/hooks/use-toast";
import { TaskItem } from "./TaskItem";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface TaskBoardProps {
  topic: Topic;
  onAddTask: (topicId: string, content: string, parentId?: string) => void;
  onEditTask: (topicId: string, taskId: string, newContent: string) => void;
  onDeleteTask: (topicId: string, taskId: string) => void;
  onAddBatchTasks: (topicId: string, contents: string[]) => void;
}

export function TaskBoard({ 
  topic, 
  onAddTask, 
  onEditTask, 
  onDeleteTask, 
  onAddBatchTasks 
}: TaskBoardProps) {
  const [newTaskContent, setNewTaskContent] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const { toast } = useToast();

  const handleAddRootTask = () => {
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
          title: "AI Breakdown Hoàn tất",
          description: `Đã thêm ${result.subTasks.length} ghi chú mới gợi ý bởi AI cho danh mục "${topic.name}".`,
        });
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể thực hiện chia nhỏ kiến thức lúc này.",
        variant: "destructive",
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  // Filter tasks based on search query recursively
  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) return topic.tasks;

    const query = searchQuery.toLowerCase();
    
    const filterFn = (tasks: Task[]): Task[] => {
      return tasks.reduce((acc: Task[], task) => {
        const matchesCurrent = task.content.toLowerCase().includes(query);
        const filteredChildren = filterFn(task.children);
        
        if (matchesCurrent || filteredChildren.length > 0) {
          acc.push({
            ...task,
            children: filteredChildren
          });
        }
        return acc;
      }, []);
    };

    return filterFn(topic.tasks);
  }, [topic.tasks, searchQuery]);

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 max-w-5xl mx-auto w-full">
      <header className="mb-6 md:mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="flex items-center gap-2 md:hidden mb-4">
          <SidebarTrigger />
          <span className="text-sm font-bold text-primary">TopicTally Menu</span>
        </div>
        
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 px-3 py-0.5 rounded-full font-semibold">
                Sổ tay học tập
              </Badge>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
              <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <FolderOpen className="w-3.5 h-3.5" />
                <span>{topic.name}</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">{topic.name}</h1>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
              <Input
                placeholder="Tìm ghi chú..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-8 h-10 w-full sm:w-64 rounded-xl border-2 focus-visible:ring-primary/20 bg-white"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-2 flex items-center px-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <Button 
                variant={isEditMode ? "default" : "outline"}
                onClick={() => setIsEditMode(!isEditMode)}
                className={cn(
                  "rounded-xl h-10 px-4 transition-all duration-300",
                  isEditMode ? "bg-accent hover:bg-accent/90 border-transparent text-white" : "border-2 bg-white"
                )}
              >
                <Settings2 className="w-4 h-4 mr-2" />
                {isEditMode ? "Đang quản lý" : "Quản lý"}
              </Button>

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
                AI gợi ý
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="mb-8 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-150">
        <div className="flex flex-col gap-3 bg-white p-2 rounded-2xl shadow-sm border border-border">
          <div className="flex gap-3">
            <Input
              placeholder={`Thêm ghi chú mới vào "${topic.name}"...`}
              value={newTaskContent}
              onChange={(e) => setNewTaskContent(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddRootTask()}
              className="border-none bg-transparent shadow-none focus-visible:ring-0 text-lg py-6"
            />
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

      <div className="flex flex-col gap-4 mb-20">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl opacity-60">
            <Zap className="w-12 h-12 text-primary/20 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-foreground mb-1">
              {searchQuery ? "Không tìm thấy kết quả" : "Danh mục trống"}
            </h3>
            <p className="text-muted-foreground">
              {searchQuery ? "Hãy thử từ khóa khác." : "Bắt đầu bằng cách thêm một ghi chú chính."}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              topicId={topic.id}
              onDelete={onDeleteTask}
              onEdit={onEditTask}
              onAddChild={onAddTask}
              isEditMode={isEditMode}
            />
          ))
        )}
      </div>
    </div>
  );
}
