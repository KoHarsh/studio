export type Task = {
  id: string;
  name: string;
  dueDate: Date | null;
  completed: boolean;
  createdAt: Date;
};
