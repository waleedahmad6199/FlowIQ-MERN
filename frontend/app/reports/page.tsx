// src/app/reports/page.tsx
import { CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { GlassCard } from '@/components/ui/glass-card';
import { AnimatedText } from '@/components/ui/animated-text';

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <AnimatedText text="Reports" as="h1" className="text-3xl font-bold tracking-tight mb-6" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Project Activity */}
        <GlassCard tilt>
          <CardHeader>
            <CardTitle>Project Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">An overview of task activity across your projects.</p>
          </CardContent>
        </GlassCard>

        {/* Team Performance */}
        <GlassCard tilt>
          <CardHeader>
            <CardTitle>Team Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Individual and team contribution metrics.</p>
          </CardContent>
        </GlassCard>

        {/* Analytics */}
        <GlassCard tilt>
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Detailed analytics and insights.</p>
          </CardContent>
        </GlassCard>
      </div>
    </div>
  );
}
