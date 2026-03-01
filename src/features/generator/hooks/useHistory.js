'use client';

import { useUser } from '@clerk/nextjs';
import { useState, useEffect, useCallback } from 'react';

function getKey(userId) {
  return `wb_history_${userId}`;
}

export function useHistory() {
  const { user } = useUser();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!user) return;
    try {
      const raw = localStorage.getItem(getKey(user.id));
      setItems(raw ? JSON.parse(raw) : []);
    } catch {
      setItems([]);
    }
  }, [user]);

  const save = useCallback((entry) => {
    if (!user) return;
    setItems((prev) => {
      const next = [entry, ...prev.filter((i) => i.id !== entry.id)].slice(0, 50);
      localStorage.setItem(getKey(user.id), JSON.stringify(next));
      return next;
    });
  }, [user]);

  const remove = useCallback((id) => {
    if (!user) return;
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      localStorage.setItem(getKey(user.id), JSON.stringify(next));
      return next;
    });
  }, [user]);

  const clear = useCallback(() => {
    if (!user) return;
    localStorage.removeItem(getKey(user.id));
    setItems([]);
  }, [user]);

  return { items, save, remove, clear };
}
