// src/app/calendar/page.tsx
import { CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { GlassCard } from '@/components/ui/glass-card';
import { AnimatedText } from '@/components/ui/animated-text';

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <AnimatedText text="Calendar" as="h1" className="text-3xl font-bold tracking-tight mb-6" />

      {/* Month view placeholder */}
      <GlassCard tilt className="overflow-hidden">
        <CardHeader>
          <CardTitle>October 2024</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Calendar grid would render here with dates and events */}
          <div className="grid grid-cols-7 gap-1 text-center p-4 border-b border-white/10">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <span key={day} className="text-xs font-medium text-muted-foreground">{day}</span>
            ))}

            {[1, 2, 3, 4, 5, 6, 7].map((date) => (
              <div key={`empty-${date}`} />
            ))}

            {Array.from({ length: 29 }, (_, i) => i + 8).map((date) => (
              <div key={date} className="aspect-square flex items-center justify-center rounded-md text-sm border border-white/10 hover:bg-white/10 transition-colors cursor-pointer">
                {date}
              </div>
            ))}
          </div>
        </CardContent>
      </GlassCard>
    </div>
  );
}
