import { TaskDashboard } from '@/components/task-dashboard';
import Logo from '@/components/logo';

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <div className="container mx-auto max-w-4xl p-4 pt-6 md:p-8 md:pt-12">
        <header className="flex items-center gap-3 md:gap-4 mb-8">
          <Logo className="h-10 w-10" />
          <h1 className="text-3xl md:text-4xl font-bold font-headline text-card-foreground">
            TaskZen
          </h1>
        </header>
        <main>
          <TaskDashboard />
        </main>
      </div>
    </div>
  );
}
