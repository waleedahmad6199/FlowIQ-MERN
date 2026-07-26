'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedTextProps extends React.HTMLAttributes<HTMLHeadingElement | HTMLParagraphElement | HTMLDivElement> {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div' | 'span';
  stagger?: number;
  delay?: number;
}

export function AnimatedText({ text, as: Component = 'div', className, stagger = 0.05, delay = 0, ...props }: AnimatedTextProps) {
  const textRef = useRef<HTMLElement>(null);
  const words = text.split(' ');

  useGSAP(() => {
    if (!textRef.current) return;

    gsap.fromTo(
      textRef.current.children,
      {
        y: 40,
        opacity: 0,
        rotateX: -45,
      },
      {
        y: 0,
        opacity: 1,
        rotateX: 0,
        duration: 0.8,
        stagger: stagger,
        ease: 'power3.out',
        delay: delay,
        scrollTrigger: {
          trigger: textRef.current,
          start: 'top 85%',
        },
      }
    );
  }, { scope: textRef });

  return (
    <Component
      ref={textRef as any}
      className={cn('perspective-1000 flex flex-wrap', className)}
      {...props}
    >
      {words.map((word, i) => (
        <span key={i} className="inline-block mr-[0.25em] preserve-3d will-change-transform opacity-0">
          {word}
        </span>
      ))}
    </Component>
  );
}
