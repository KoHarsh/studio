"use client";

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { addDays, subDays, startOfToday, isPast } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';

import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { TaskItem } from '@/components/task-item';
import {
  Calendar as CalendarIcon,
  PlusCircle,
  ClipboardList,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';

const taskSchema = z.object({
  name: z.string().min(1, 'Task name is required.'),
  dueDate: z.date().nullable(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

const initialTasks: Task[] = [
  { id: '1', name: 'Set up project structure', dueDate: subDays(new Date(), 2), completed: true, createdAt: subDays(new Date(), 3) },
  { id: '2', name: 'Design the main dashboard UI', dueDate: subDays(new Date(), 1), completed: false, createdAt: subDays(new Date(), 2) },
  { id: '3', name: 'Develop task creation feature', dueDate: startOfToday(), completed: false, createdAt: subDays(new Date(), 1) },
  { id: '4', name: 'Implement task completion logic', dueDate: addDays(new Date(), 1), completed: false, createdAt: new Date() },
  { id: '5', name: 'Add task filtering tabs', dueDate: addDays(new Date(), 3), completed: false, createdAt: new Date() },
];

export function TaskDashboard() {
  const [tasks, setTasks] = React.useState<Task[]>(initialTasks);
  const [activeTab, setActiveTab] = React.useState('upcoming');
  const [notified, setNotified] = React.useState(new Set<string>());
  const { toast } = useToast();
  
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      name: '',
      dueDate: null,
    },
  });

  React.useEffect(() => {
    const overdueTasks = tasks.filter(task => 
      task.dueDate && isPast(task.dueDate) && !task.completed && !notified.has(task.id)
    );

    if (overdueTasks.length > 0) {
      overdueTasks.forEach(task => {
        toast({
          variant: "destructive",
          title: "Task Overdue!",
          description: `Your task "${task.name}" is past its due date.`,
        });
        setNotified(prev => new Set(prev).add(task.id));
      });
    }
  }, [tasks, notified, toast]);

  const onSubmit = (data: TaskFormValues) => {
    const newTask: Task = {
      id: Date.now().toString(),
      name: data.name,
      dueDate: data.dueDate,
      completed: false,
      createdAt: new Date(),
    };
    setTasks(prevTasks => [newTask, ...prevTasks]);
    reset();
  };

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };
  
  const filteredTasks = React.useMemo(() => {
    const now = startOfToday();
    const sorted = tasks.sort((a, b) => {
        if (a.dueDate && b.dueDate) return a.dueDate.getTime() - b.dueDate.getTime();
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return b.createdAt.getTime() - a.createdAt.getTime();
    });

    switch (activeTab) {
      case 'overdue':
        return sorted.filter(t => !t.completed && t.dueDate && isPast(t.dueDate));
      case 'completed':
        return sorted.filter(t => t.completed);
      case 'all':
        return sorted.filter(t => !t.completed);
      case 'upcoming':
      default:
        return sorted.filter(t => !t.completed && (!t.dueDate || !isPast(t.dueDate)));
    }
  }, [tasks, activeTab]);

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col sm:flex-row items-center gap-2">
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="Add a new task..." className="flex-grow text-base" />
              )}
            />
            <Controller
              name="dueDate"
              control={control}
              render={({ field }) => (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full sm:w-[200px] justify-start text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? field.value.toLocaleDateString() : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value ?? undefined}
                      onSelect={field.onChange}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            />
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Task
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="overdue">Overdue</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TabsContent value={activeTab} className="mt-4 space-y-4">
                {filteredTasks.length > 0 ? (
                  <AnimatePresence>
                    {filteredTasks.map((task, index) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                        index={index}
                      />
                    ))}
                  </AnimatePresence>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-16 rounded-lg bg-card border border-dashed">
                      <ClipboardList className="h-16 w-16 text-muted-foreground/50 mb-4" />
                      <h3 className="text-xl font-semibold text-muted-foreground">No tasks here!</h3>
                      <p className="text-muted-foreground mt-1">Looks like this section is empty.</p>
                  </div>
                )}
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  );
}
