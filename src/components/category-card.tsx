
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface CategoryCardProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: React.ReactNode;
  title: string;
  href: string;
}

export default function CategoryCard({ icon, title, href, className, ...props }: CategoryCardProps) {
  return (
    <Link href={href} passHref>
        <div 
            className={cn(
                "group block cursor-pointer",
                className
            )}
            {...props}
        >
            <Card className="h-full w-full overflow-hidden transition-all duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-xl group-hover:border-primary">
                <CardContent className="flex flex-col items-center justify-center p-4 sm:p-6 aspect-square">
                <div className="text-primary transition-colors duration-300 ease-in-out group-hover:text-primary">
                    {icon}
                </div>
                <h3 className="mt-4 text-base sm:text-lg font-semibold text-center text-foreground transition-colors duration-300 ease-in-out group-hover:text-primary">
                    {title}
                </h3>
                </CardContent>
            </Card>
        </div>
    </Link>
  );
}
