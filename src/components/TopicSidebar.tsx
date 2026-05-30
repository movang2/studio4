
"use client";

import React, { useRef } from "react";
import { 
  Sidebar, 
  SidebarHeader, 
  SidebarContent, 
  SidebarFooter, 
  SidebarGroup, 
  SidebarGroupLabel, 
  SidebarGroupContent, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton 
} from "@/components/ui/sidebar";
import { Topic } from "@/lib/types";
import { Trash2, FolderOpen, Target, Hash, PlusCircle, Download, Upload, Database } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { AddTopicDialog } from "./AddTopicDialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface TopicSidebarProps {
  topics: Topic[];
  activeTopicId: string | null;
  onSelectTopic: (id: string) => void;
  onAddTopic: (name: string) => void;
  onDeleteTopic: (id: string) => void;
  onExportData: () => void;
  onImportData: (data: string) => boolean;
}

export function TopicSidebar({ 
  topics, 
  activeTopicId, 
  onSelectTopic, 
  onAddTopic, 
  onDeleteTopic,
  onExportData,
  onImportData
}: TopicSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        const success = onImportData(content);
        if (success) {
          toast({
            title: "Khôi phục thành công",
            description: "Dữ liệu của bạn đã được cập nhật từ file JSON.",
          });
        } else {
          toast({
            title: "Lỗi khôi phục",
            description: "File JSON không hợp lệ.",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    }
    // Reset input value to allow re-importing same file
    if (e.target) e.target.value = '';
  };

  return (
    <Sidebar className="border-r border-sidebar-border shadow-sm">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-primary">TopicTally</h1>
            <p className="text-xs text-muted-foreground">Quản lý theo danh mục</p>
          </div>
        </div>

        <AddTopicDialog 
          onAddTopic={onAddTopic} 
          trigger={
            <Button className="w-full justify-start gap-2 rounded-xl shadow-sm hover:shadow-md transition-all py-6 mb-4" variant="outline">
              <PlusCircle className="w-5 h-5 text-accent" />
              <span className="font-semibold text-foreground">Thêm danh mục mới</span>
            </Button>
          }
        />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <div className="px-4 mb-2">
            <SidebarGroupLabel className="text-sm font-semibold text-foreground uppercase tracking-wider">Danh mục của bạn</SidebarGroupLabel>
          </div>

          <SidebarGroupContent>
            <SidebarMenu className="px-2">
              {topics.map((topic) => {
                const countAllTasks = (tasks: any[]): number => {
                  return tasks.reduce((acc, task) => acc + 1 + countAllTasks(task.children), 0);
                };
                const countCompletedTasks = (tasks: any[]): number => {
                  return tasks.reduce((acc, task) => acc + (task.completed ? 1 : 0) + countCompletedTasks(task.children), 0);
                };
                
                const totalCount = countAllTasks(topic.tasks);
                const completedCount = countCompletedTasks(topic.tasks);
                const progress = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

                return (
                  <SidebarMenuItem key={topic.id} className="mb-1">
                    <SidebarMenuButton
                      isActive={activeTopicId === topic.id}
                      onClick={() => onSelectTopic(topic.id)}
                      className={`w-full group rounded-xl p-3 transition-all duration-300 h-auto ${
                        activeTopicId === topic.id 
                          ? "bg-primary text-white shadow-md hover:bg-primary/95 hover:text-white" 
                          : "hover:bg-sidebar-accent"
                      }`}
                    >
                      <div className="w-full">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <FolderOpen className={`w-4 h-4 ${activeTopicId === topic.id ? "text-white" : "text-primary"}`} />
                            <span className="font-medium truncate">{topic.name}</span>
                          </div>
                          {topics.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteTopic(topic.id);
                              }}
                              className={`opacity-0 group-hover:opacity-100 p-1 rounded-md transition-opacity hover:bg-destructive/10 hover:text-destructive ${
                                activeTopicId === topic.id ? "text-white/60 hover:text-white" : "text-muted-foreground"
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="space-y-1.5">
                           <Progress 
                            value={progress} 
                            className={`h-1 ${activeTopicId === topic.id ? "bg-white/20" : "bg-secondary"}`}
                            indicatorClassName={activeTopicId === topic.id ? "bg-white" : "bg-accent"}
                          />
                          <div className="flex justify-between text-[10px]">
                            <span className={activeTopicId === topic.id ? "text-white/80" : "text-muted-foreground"}>
                              {totalCount} ghi chú
                            </span>
                            <span className={activeTopicId === topic.id ? "text-white/80" : "text-muted-foreground"}>
                              {Math.round(progress)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-4">
          <div className="px-4 mb-2 flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-muted-foreground" />
            <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Dữ liệu</SidebarGroupLabel>
          </div>
          <SidebarGroupContent className="px-2 space-y-1">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 rounded-xl text-sm font-medium hover:bg-sidebar-accent h-10"
              onClick={onExportData}
            >
              <Download className="w-4 h-4 text-primary" />
              Lưu file JSON
            </Button>
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 rounded-xl text-sm font-medium hover:bg-sidebar-accent h-10"
              onClick={handleImportClick}
            >
              <Upload className="w-4 h-4 text-accent" />
              Khôi phục JSON
            </Button>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border bg-sidebar-background/50">
        <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10">
          <div className="flex items-center gap-2 mb-2">
             <Hash className="w-3 h-3 text-primary" />
             <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Gợi ý</p>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed italic">
            "Chia nhỏ danh mục giúp bộ não của bạn tập trung sâu hơn vào từng ngữ cảnh cụ thể."
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
