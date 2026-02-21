"use client";

import type { Task } from '@/lib/types';
import { motion } from 'framer-motion';
import { format, isPast, isToday } from 'date-fns';
import { CalendarIcon, Trash2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  index: number;
}

export function TaskItem({ task, onToggle, onDelete, index }: TaskItemProps) {
  const isOverdue = task.dueDate && isPast(task.dueDate) && !task.completed;

  const getBadgeVariant = () => {
    if (task.completed) return 'default';
    if (isOverdue) return 'destructive';
    if (task.dueDate && isToday(task.dueDate)) return 'secondary';
    return 'outline';
  };
  
  const getBadgeText = () => {
    if (!task.dueDate) return "No due date";
    if (isToday(task.dueDate)) return "Today";
    return format(task.dueDate, 'LLL dd, yyyy');
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3, delay: index * 0.05, type: "spring", stiffness: 120, damping: 14 }}
    >
      <Card
        className={cn(
          'transition-all duration-300 ease-in-out',
          task.completed ? 'bg-card/50' : 'bg-card'
        )}
      >
        <CardContent className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-grow">
            <Checkbox
              id={`task-${task.id}`}
              checked={task.completed}
              onCheckedChange={() => onToggle(task.id)}
              className="h-5 w-5 rounded-[4px]"
            />
            <label
              htmlFor={`task-${task.id}`}
              className={cn(
                'flex-grow font-medium transition-colors',
                task.completed ? 'line-through text-muted-foreground' : 'text-card-foreground'
              )}
            >
              {task.name}
            </label>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {task.dueDate && (
              <Badge variant={getBadgeVariant()} className="hidden sm:inline-flex items-center">
                <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                <span>{getBadgeText()}</span>
              </Badge>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete task</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your task
                    "{task.name}".
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(task.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
