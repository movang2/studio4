"use client";

import React, { useState } from "react";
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
import { Plus, Layout, Trash2, FolderOpen, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

interface TopicSidebarProps {
  topics: Topic[];
  activeTopicId: string | null;
  onSelectTopic: (id: string) => void;
  onAddTopic: (name: string) => void;
  onDeleteTopic: (id: string) => void;
}

export function TopicSidebar({ 
  topics, 
  activeTopicId, 
  onSelectTopic, 
  onAddTopic, 
  onDeleteTopic 
}: TopicSidebarProps) {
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
    <Sidebar className="border-r border-sidebar-border shadow-sm">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-primary">TopicTally</h1>
            <p className="text-xs text-muted-foreground">Focus & Productive</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <div className="px-4 flex items-center justify-between mb-2">
            <SidebarGroupLabel className="text-sm font-semibold text-foreground">Topics</SidebarGroupLabel>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-accent hover:text-accent hover:bg-accent/10">
                  <Plus className="h-5 w-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Tạo chủ đề mới</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Input
                      placeholder="Tên chủ đề (ví dụ: Học React, Du lịch...)"
                      value={newTopicName}
                      onChange={(e) => setNewTopicName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                      autoFocus
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Hủy</Button>
                  <Button className="bg-accent hover:bg-accent/90" onClick={handleCreate}>Thêm chủ đề</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <SidebarGroupContent>
            <SidebarMenu className="px-2">
              {topics.map((topic) => {
                const completedCount = topic.tasks.filter(t => t.completed).length;
                const totalCount = topic.tasks.length;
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
                              {totalCount} tasks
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
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border bg-sidebar-background/50">
        <div className="bg-accent/5 rounded-xl p-4 border border-accent/10">
          <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-2">Pro Tip</p>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Sử dụng AI để chia nhỏ các mục tiêu phức tạp thành các nhiệm vụ cụ thể.
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}