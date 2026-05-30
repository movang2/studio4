
"use client";

import { useState, useEffect } from "react";
import { Topic, Task } from "@/lib/types";

const STORAGE_KEY = "topictally_data_v1";

const DEFAULT_TOPICS: Topic[] = [
  {
    id: "1",
    name: "Ghi chú chung",
    description: "Danh mục mặc định cho mọi thứ",
    tasks: [
      { id: "t1", content: "Bắt đầu tạo danh mục mới ở menu bên trái", completed: false, createdAt: Date.now() },
      { id: "t2", content: "Sử dụng AI Breakdown để chia nhỏ công việc", completed: true, createdAt: Date.now() - 100000 },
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

  const addTask = (topicId: string, content: string) => {
    setTopics((prev) =>
      prev.map((t) =>
        t.id === topicId
          ? {
              ...t,
              tasks: [
                ...t.tasks,
                { id: crypto.randomUUID(), content, completed: false, createdAt: Date.now() },
              ],
            }
          : t
      )
    );
  };

  const toggleTask = (topicId: string, taskId: string) => {
    setTopics((prev) =>
      prev.map((t) =>
        t.id === topicId
          ? {
              ...t,
              tasks: t.tasks.map((task) =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
              ),
            }
          : t
      )
    );
  };

  const deleteTask = (topicId: string, taskId: string) => {
    setTopics((prev) =>
      prev.map((t) =>
        t.id === topicId
          ? { ...t, tasks: t.tasks.filter((task) => task.id !== taskId) }
          : t
      )
    );
  };

  const addBatchTasks = (topicId: string, contents: string[]) => {
    const newTasks: Task[] = contents.map(content => ({
        id: crypto.randomUUID(),
        content,
        completed: false,
        createdAt: Date.now()
    }));

    setTopics((prev) =>
        prev.map((t) =>
          t.id === topicId
            ? { ...t, tasks: [...t.tasks, ...newTasks] }
            : t
        )
      );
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
    isLoaded
  };
}
