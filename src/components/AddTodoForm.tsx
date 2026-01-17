import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface AddTodoFormProps {
  onAdd: (title: string) => void;
}

export function AddTodoForm({ onAdd }: AddTodoFormProps) {
  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd(title);
      setTitle('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a new task..."
        className="flex-1 h-12 text-base px-4 bg-card border-border focus:border-primary"
      />
      <Button 
        type="submit" 
        size="lg"
        className="h-12 px-6 gap-2 font-medium"
        disabled={!title.trim()}
      >
        <Plus className="w-5 h-5" />
        Add
      </Button>
    </form>
  );
}
