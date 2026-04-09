import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import type { Task } from '../types';

interface TasksContextValue {
  tasks: Task[];
  isLoading: boolean;
}

const TasksContext = createContext<TasksContextValue>({
  tasks: [],
  isLoading: true,
});

export function TasksProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'tasks'),
      where('status', 'in', ['open', 'committed', 'completed'])
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          taskId: doc.id,
          ...doc.data(),
        })) as Task[];

        const sorted = [...data].sort((a, b) => {
          const aMs = a.createdAt?.toDate?.()?.getTime?.() ?? 0;
          const bMs = b.createdAt?.toDate?.()?.getTime?.() ?? 0;
          return bMs - aMs;
        });

        setTasks(sorted);
        setIsLoading(false);
      },
      (error) => {
        console.error('Tasks snapshot failed:', error);
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const value = useMemo(() => ({ tasks, isLoading }), [tasks, isLoading]);

  return (
    <TasksContext.Provider value={value}>
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  return useContext(TasksContext);
}
