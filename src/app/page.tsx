
"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { TopicSidebar } from "@/components/TopicSidebar";
import { TaskBoard } from "@/components/TaskBoard";
import { useTopicTally } from "@/hooks/use-topictally";
import { Toaster } from "@/components/ui/toaster";
import { Loader2, FolderPlus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddTopicDialog } from "@/components/AddTopicDialog";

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
    exportData,
    importData,
    isLoaded
  } = useTopicTally();

  if (!isLoaded) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground animate-pulse font-medium">Đang chuẩn bị không gian làm việc...</p>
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
          onExportData={exportData}
          onImportData={importData}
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
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-background max-w-2xl mx-auto">
              <div className="w-24 h-24 bg-primary/10 rounded-[2rem] flex items-center justify-center mb-8 rotate-3 shadow-xl shadow-primary/5">
                <FolderPlus className="w-12 h-12 text-primary" />
              </div>
              <h2 className="text-3xl font-extrabold mb-4 tracking-tight">Sẵn sàng để tổ chức?</h2>
              <p className="text-muted-foreground mb-10 text-lg leading-relaxed">
                Hãy tạo một <strong>Danh mục</strong> mới (như Công việc, Đời sống, Sức khỏe...) để bắt đầu phân loại và quản lý các ghi chú của bạn một cách hiệu quả nhất.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <AddTopicDialog 
                  onAddTopic={addTopic} 
                  trigger={
                    <Button size="lg" className="rounded-2xl px-8 h-14 text-base font-semibold shadow-lg shadow-primary/20">
                      <FolderPlus className="w-5 h-4 mr-2" />
                      Tạo danh mục đầu tiên
                    </Button>
                  }
                />
                <Button variant="outline" size="lg" className="rounded-2xl px-8 h-14 text-base font-semibold border-2" onClick={() => addTopic("Ghi chú chung")}>
                  <Sparkles className="w-5 h-4 mr-2 text-accent" />
                  Dùng danh mục mặc định
                </Button>
              </div>
            </div>
          )}
        </main>
        <Toaster />
      </div>
    </SidebarProvider>
  );
}
