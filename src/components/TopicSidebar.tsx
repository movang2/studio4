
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
import { Trash2, FolderOpen, Target, Hash, PlusCircle, Download, Upload, LogIn, LogOut, UserCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { AddTopicDialog } from "./AddTopicDialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useUser } from "@/firebase";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  const auth = useAuth();
  const { user } = useUser();

  const handleLogin = async () => {
    if (!auth) return;
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast({ title: "Đã đăng nhập", description: "Dữ liệu sẽ được đồng bộ với Gmail của bạn." });
    } catch (error) {
      toast({ title: "Lỗi đăng nhập", variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    toast({ title: "Đã đăng xuất" });
  };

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
          toast({ title: "Khôi phục thành công" });
        } else {
          toast({ title: "Lỗi khôi phục", variant: "destructive" });
        }
      };
      reader.readAsText(file);
    }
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
            <p className="text-xs text-muted-foreground">Smart Organization</p>
          </div>
        </div>

        {/* Nút đăng nhập Gmail */}
        <div className="mb-4">
          {user ? (
            <div className="flex items-center justify-between p-2 bg-primary/5 rounded-xl border border-primary/10">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.photoURL || ""} />
                  <AvatarFallback><UserCircle className="w-5 h-5" /></AvatarFallback>
                </Avatar>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-xs font-bold truncate">{user.displayName}</span>
                  <span className="text-[10px] text-muted-foreground truncate">Đã đồng bộ</span>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="h-8 w-8 text-muted-foreground">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button onClick={handleLogin} variant="outline" className="w-full gap-2 rounded-xl py-6 border-dashed border-2 hover:border-primary hover:bg-primary/5 transition-all">
              <LogIn className="w-4 h-4 text-primary" />
              <span className="font-semibold">Đăng nhập Gmail</span>
            </Button>
          )}
        </div>

        <AddTopicDialog 
          onAddTopic={onAddTopic} 
          trigger={
            <Button className="w-full justify-start gap-2 rounded-xl shadow-sm hover:shadow-md transition-all py-6" variant="default">
              <PlusCircle className="w-5 h-5" />
              <span className="font-semibold">Thêm danh mục mới</span>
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
                const countAll = (tasks: any[]): number => tasks.reduce((acc, t) => acc + 1 + countAll(t.children), 0);
                const countDone = (tasks: any[]): number => tasks.reduce((acc, t) => acc + (t.completed ? 1 : 0) + countDone(t.children), 0);
                const total = countAll(topic.tasks);
                const done = countDone(topic.tasks);
                const progress = total === 0 ? 0 : (done / total) * 100;

                return (
                  <SidebarMenuItem key={topic.id} className="mb-1">
                    <SidebarMenuButton
                      isActive={activeTopicId === topic.id}
                      onClick={() => onSelectTopic(topic.id)}
                      className={`w-full group rounded-xl p-3 h-auto ${activeTopicId === topic.id ? "bg-primary text-white" : "hover:bg-sidebar-accent"}`}
                    >
                      <div className="w-full">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <FolderOpen className={`w-4 h-4 ${activeTopicId === topic.id ? "text-white" : "text-primary"}`} />
                            <span className="font-medium truncate">{topic.name}</span>
                          </div>
                          <span 
                            role="button"
                            onClick={(e) => { e.stopPropagation(); onDeleteTopic(topic.id); }} 
                            className={`opacity-0 group-hover:opacity-100 p-1 rounded-md transition-opacity cursor-pointer ${activeTopicId === topic.id ? "text-white/60 hover:text-white" : "text-muted-foreground hover:text-destructive"}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </span>
                        </div>
                        <Progress value={progress} className={`h-1 ${activeTopicId === topic.id ? "bg-white/20" : "bg-secondary"}`} indicatorClassName={activeTopicId === topic.id ? "bg-white" : "bg-accent"} />
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border bg-muted/30">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 px-2 mb-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Quản lý dữ liệu</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" className="rounded-xl h-10 gap-1 text-[11px] font-bold" onClick={onExportData}>
              <Download className="w-3.5 h-3.5" />
              Lưu JSON
            </Button>
            <Button variant="outline" size="sm" className="rounded-xl h-10 gap-1 text-[11px] font-bold" onClick={handleImportClick}>
              <Upload className="w-3.5 h-3.5" />
              Khôi phục
            </Button>
          </div>
          <input type="file" accept=".json" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
