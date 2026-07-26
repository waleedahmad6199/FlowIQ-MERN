import * as React from 'react';
import { cn } from '@/lib/utils';

type As = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';

interface AnimatedTextProps extends React.HTMLAttributes<HTMLElement> {
  text: string;
  as?: As;
}

/**
 * AnimatedText — renders text with a subtle fade-in.
 * The animation is CSS-only so it works without JS.
 */
export function AnimatedText({ text, as: Tag = 'p', className, ...props }: AnimatedTextProps) {
  return (
    <Tag className={cn('animate-in fade-in duration-500', className)} {...props}>
      {text}
    </Tag>
  );
}
