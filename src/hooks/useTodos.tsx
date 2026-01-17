import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from '@/hooks/use-toast';

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchTodos();
    } else {
      setTodos([]);
      setLoading(false);
    }
  }, [user]);

  const fetchTodos = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: "Error fetching todos",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setTodos(data || []);
    }
    setLoading(false);
  };

  const addTodo = async (title: string) => {
    if (!user || !title.trim()) return;

    const { data, error } = await supabase
      .from('todos')
      .insert([{ title: title.trim(), user_id: user.id }])
      .select()
      .single();

    if (error) {
      toast({
        title: "Error adding todo",
        description: error.message,
        variant: "destructive",
      });
    } else if (data) {
      setTodos([data, ...todos]);
      toast({
        title: "Todo added",
        description: "Your task has been added successfully.",
      });
    }
  };

  const updateTodo = async (id: string, updates: Partial<Pick<Todo, 'title' | 'completed'>>) => {
    const { error } = await supabase
      .from('todos')
      .update(updates)
      .eq('id', id);

    if (error) {
      toast({
        title: "Error updating todo",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setTodos(todos.map(todo => 
        todo.id === id ? { ...todo, ...updates } : todo
      ));
    }
  };

  const deleteTodo = async (id: string) => {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: "Error deleting todo",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setTodos(todos.filter(todo => todo.id !== id));
      toast({
        title: "Todo deleted",
        description: "Your task has been removed.",
      });
    }
  };

  const toggleTodo = async (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      await updateTodo(id, { completed: !todo.completed });
    }
  };

  return {
    todos,
    loading,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    refetch: fetchTodos,
  };
}
