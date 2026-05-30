
"use client";

import { useState, useEffect } from "react";
import { Topic, Task } from "@/lib/types";

const STORAGE_KEY = "topictally_data_v2";

const DEFAULT_TOPICS: Topic[] = [
  {
    id: "1",
    name: "Ghi chú chung",
    description: "Danh mục mặc định cho mọi thứ",
    tasks: [
      { 
        id: "t1", 
        content: "Ghi chú mẹ đầu tiên", 
        completed: false, 
        createdAt: Date.now(),
        children: [
          { id: "t1-1", content: "Đây là ghi chú con", completed: true, createdAt: Date.now() - 50000, children: [] }
        ]
      },
    ],
    color: "hsl(227, 65%, 48%)",
  },
];

export function useTopicTally() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTopics(parsed);
        if (parsed.length > 0) setActiveTopicId(parsed[0].id);
      } catch (e) {
        setTopics(DEFAULT_TOPICS);
        setActiveTopicId(DEFAULT_TOPICS[0].id);
      }
    } else {
      setTopics(DEFAULT_TOPICS);
      setActiveTopicId(DEFAULT_TOPICS[0].id);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
    }
  }, [topics, isLoaded]);

  const addTopic = (name: string, description?: string) => {
    const newTopic: Topic = {
      id: crypto.randomUUID(),
      name,
      description,
      tasks: [],
      color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`,
    };
    setTopics((prev) => [...prev, newTopic]);
    setActiveTopicId(newTopic.id);
  };

  const deleteTopic = (id: string) => {
    setTopics((prev) => prev.filter((t) => t.id !== id));
    if (activeTopicId === id) {
      const remaining = topics.filter((t) => t.id !== id);
      setActiveTopicId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const updateTaskInTree = (tasks: Task[], taskId: string, updater: (task: Task) => Task | null): Task[] => {
    return tasks.reduce((acc: Task[], task) => {
      if (task.id === taskId) {
        const updated = updater(task);
        if (updated) acc.push(updated);
        return acc;
      }
      acc.push({
        ...task,
        children: updateTaskInTree(task.children, taskId, updater)
      });
      return acc;
    }, []);
  };

  const addTask = (topicId: string, content: string, parentId?: string, image?: string) => {
    const newTask: Task = { 
      id: crypto.randomUUID(), 
      content, 
      completed: false, 
      createdAt: Date.now(), 
      children: [],
      image
    };

    setTopics((prev) =>
      prev.map((t) => {
        if (t.id !== topicId) return t;
        
        if (!parentId) {
          return { ...t, tasks: [...t.tasks, newTask] };
        } else {
          return {
            ...t,
            tasks: updateTaskInTree(t.tasks, parentId, (parent) => ({
              ...parent,
              children: [...parent.children, newTask]
            }))
          };
        }
      })
    );
  };

  const toggleTask = (topicId: string, taskId: string) => {
    setTopics((prev) =>
      prev.map((t) => {
        if (t.id !== topicId) return t;
        return {
          ...t,
          tasks: updateTaskInTree(t.tasks, taskId, (task) => ({
            ...task,
            completed: !task.completed
          }))
        };
      })
    );
  };

  const deleteTask = (topicId: string, taskId: string) => {
    setTopics((prev) =>
      prev.map((t) => {
        if (t.id !== topicId) return t;
        return {
          ...t,
          tasks: updateTaskInTree(t.tasks, taskId, () => null)
        };
      })
    );
  };

  const addBatchTasks = (topicId: string, contents: string[]) => {
    const newTasks: Task[] = contents.map(content => ({
        id: crypto.randomUUID(),
        content,
        completed: false,
        createdAt: Date.now(),
        children: []
    }));

    setTopics((prev) =>
        prev.map((t) =>
          t.id === topicId
            ? { ...t, tasks: [...t.tasks, ...newTasks] }
            : t
        )
      );
  };

  const exportData = () => {
    const dataStr = JSON.stringify(topics, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `topictally-backup-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (jsonData: string) => {
    try {
      const parsed = JSON.parse(jsonData);
      if (Array.isArray(parsed)) {
        setTopics(parsed);
        if (parsed.length > 0) setActiveTopicId(parsed[0].id);
        return true;
      }
    } catch (e) {
      console.error("Failed to import topics", e);
    }
    return false;
  };

  const activeTopic = topics.find((t) => t.id === activeTopicId) || null;

  return {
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
  };
}
