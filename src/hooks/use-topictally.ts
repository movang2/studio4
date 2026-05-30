
"use client";

import { useState, useEffect } from "react";
import { Topic, Task } from "@/lib/types";
import { useUser, useFirestore } from "@/firebase";
import { doc, setDoc, onSnapshot, collection } from "firebase/firestore";

const STORAGE_KEY = "topictally_data_v2";

const DEFAULT_TOPICS: Topic[] = [
  {
    id: "1",
    name: "Ghi chú chung",
    tasks: [],
    color: "hsl(227, 65%, 48%)",
  },
];

export function useTopicTally() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const { user } = useUser();
  const db = useFirestore();

  // Load from LocalStorage initially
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

  // Sync with Firestore if logged in
  useEffect(() => {
    if (!db || !user) return;

    const userDocRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().topics) {
        const cloudTopics = docSnap.data().topics;
        setTopics(cloudTopics);
        if (cloudTopics.length > 0 && !activeTopicId) {
          setActiveTopicId(cloudTopics[0].id);
        }
      }
    });

    return () => unsubscribe();
  }, [db, user]);

  // Auto-save to LocalStorage & Cloud
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
      
      if (db && user) {
        const userDocRef = doc(db, "users", user.uid);
        setDoc(userDocRef, { topics }, { merge: true });
      }
    }
  }, [topics, isLoaded, db, user]);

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
    const remaining = topics.filter((t) => t.id !== id);
    setTopics(remaining);
    if (activeTopicId === id) {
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
        if (!parentId) return { ...t, tasks: [...t.tasks, newTask] };
        return {
          ...t,
          tasks: updateTaskInTree(t.tasks, parentId, (p) => ({ ...p, children: [...p.children, newTask] }))
        };
      })
    );
  };

  const toggleTask = (topicId: string, taskId: string) => {
    setTopics((prev) =>
      prev.map((t) => {
        if (t.id !== topicId) return t;
        return {
          ...t,
          tasks: updateTaskInTree(t.tasks, taskId, (task) => ({ ...task, completed: !task.completed }))
        };
      })
    );
  };

  const deleteTask = (topicId: string, taskId: string) => {
    setTopics((prev) =>
      prev.map((t) => {
        if (t.id !== topicId) return t;
        return { ...t, tasks: updateTaskInTree(t.tasks, taskId, () => null) };
      })
    );
  };

  const addBatchTasks = (topicId: string, contents: string[]) => {
    const newTasks: Task[] = contents.map(c => ({ id: crypto.randomUUID(), content: c, completed: false, createdAt: Date.now(), children: [] }));
    setTopics((prev) => prev.map((t) => t.id === topicId ? { ...t, tasks: [...t.tasks, ...newTasks] } : t));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(topics, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.href = dataUri;
    link.download = `topictally-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const importData = (jsonData: string) => {
    try {
      const parsed = JSON.parse(jsonData);
      if (Array.isArray(parsed)) {
        setTopics(parsed);
        if (parsed.length > 0) setActiveTopicId(parsed[0].id);
        return true;
      }
    } catch (e) {}
    return false;
  };

  const activeTopic = topics.find((t) => t.id === activeTopicId) || null;

  return {
    topics, activeTopic, activeTopicId, setActiveTopicId,
    addTopic, deleteTopic, addTask, toggleTask, deleteTask, addBatchTasks,
    exportData, importData, isLoaded
  };
}
