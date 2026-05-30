"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { TopicSidebar } from "@/components/TopicSidebar";
import { TaskBoard } from "@/components/TaskBoard";
import { useTopicTally } from "@/hooks/use-topictally";
import { Toaster } from "@/components/ui/toaster";
import { Loader2 } from "lucide-react";

export default function Home() {
  const {
    topics,
    activeTopic,
    activeTopicId,
    setActiveTopicId,
    addTopic,
    deleteTopic,
    addTask,
    toggleTask,
    deleteTask,
    addBatchTasks,
    isLoaded
  } = useTopicTally();

  if (!isLoaded) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground animate-pulse">Đang tải workspace của bạn...</p>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <TopicSidebar
          topics={topics}
          activeTopicId={activeTopicId}
          onSelectTopic={setActiveTopicId}
          onAddTopic={addTopic}
          onDeleteTopic={deleteTopic}
        />
        
        <main className="flex-1 flex flex-col relative overflow-hidden">
          {activeTopic ? (
            <TaskBoard
              topic={activeTopic}
              onAddTask={addTask}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
              onAddBatchTasks={addBatchTasks}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-background">
              <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mb-6">
                <Loader2 className="w-10 h-10 text-primary/20" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Chọn một chủ đề để bắt đầu</h2>
              <p className="text-muted-foreground max-w-sm">
                Hãy chọn một chủ đề từ menu bên trái hoặc tạo mới một chủ đề để quản lý công việc của bạn.
              </p>
            </div>
          )}
        </main>
        <Toaster />
      </div>
    </SidebarProvider>
  );
}