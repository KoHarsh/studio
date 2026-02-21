import { CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LucideProps } from 'lucide-react';

const Logo = ({ className, ...props }: LucideProps) => {
  return <CheckSquare className={cn('text-primary', className)} {...props} />;
};

export default Logo;
