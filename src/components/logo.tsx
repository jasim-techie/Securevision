import { ShieldCheck } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <ShieldCheck className="h-8 w-8 text-primary" />
      <span className="text-2xl font-bold text-primary">AnomalySentry</span>
    </div>
  );
}
