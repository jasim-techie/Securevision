import Dashboard from '@/components/dashboard';
import { Logo } from '@/components/logo';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="p-4 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="container mx-auto">
          <Logo />
          <h1 className="sr-only">AnomalySentry</h1>
        </div>
      </header>
      <main className="flex-1">
        <Dashboard />
      </main>
    </div>
  );
}
