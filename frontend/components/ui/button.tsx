import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const buttonVariants: Record<string, string> = {
  default:
    'bg-primary text-primary-foreground shadow-sm shadow-primary/15 hover:bg-primary/92 hover:shadow-md hover:shadow-primary/20 active:bg-primary/88 transition-[background-color,box-shadow,color,border-color] duration-200',
  destructive:
    'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/92 hover:shadow-md active:bg-destructive/88 transition-[background-color,box-shadow,color,border-color] duration-200',
  outline:
    'border border-input bg-transparent hover:bg-accent hover:text-accent-foreground shadow-sm shadow-transparent hover:shadow-md transition-[background-color,box-shadow,color,border-color] duration-200',
  secondary:
    'bg-secondary text-secondary-foreground shadow-sm shadow-transparent hover:bg-secondary/80 hover:shadow-md transition-[background-color,box-shadow,color,border-color] duration-200',
  ghost:
    'bg-transparent hover:bg-accent hover:text-accent-foreground transition-[background-color,color] duration-200',
  link: 'text-primary underline-offset-4 hover:underline',
};

const buttonSizes: Record<string, string> = {
  default: 'h-10 px-4',
  sm: 'h-9 px-3',
  lg: 'h-11 px-8',
  icon: 'h-10 w-10',
};

export function Button({ className, variant = 'default', size = 'default', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    />
  );
}
