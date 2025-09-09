import { cn } from '@/lib/utils';

interface LogoProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export default function Logo({ className, ...props }: LogoProps) {
  return (
    <h1 className={cn('text-2xl md:text-3xl font-semibold', className)} {...props}>
      <span className="text-primary">Gruby</span>
      <span className="text-secondary-foreground">Go</span>
    </h1>
  );
}
