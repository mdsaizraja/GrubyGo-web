import { cn } from '@/lib/utils';
import Link from 'next/link';
import { ArrowRightCircle, LucideIcon } from 'lucide-react';

interface CategoryCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color: string;
  textColor: string;
}

export function CategoryCard({ title, description, icon: Icon, href, color, textColor }: CategoryCardProps) {
  return (
    <Link href={href}>
      <div
        className={cn(
          'group relative flex flex-col justify-between h-full rounded-xl p-8 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl',
          color
        )}
      >
        <div className={cn('mb-8', textColor)}><Icon className="h-12 w-12" /></div>
        <div>
          <h3 className={cn('text-2xl font-bold font-headline mb-2', textColor)}>{title}</h3>
          <p className={cn('text-base opacity-80', textColor)}>{description}</p>
        </div>
         <ArrowRightCircle className={cn('absolute top-6 right-6 h-6 w-6 opacity-30 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-1', textColor)} />
      </div>
    </Link>
  );
}
