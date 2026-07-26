/**
 * -------------------------------------------------------
 * File: dashboard/page.tsx
 *
 * Purpose:
 * Primary landing view after a successful user login.
 *
 * Responsibilities:
 * - Fetch high-level analytics summary data (total projects, active tasks, etc.)
 * - Display data using visually engaging `GlassCard` components
 * - Gracefully show a `DashboardSkeleton` while initial data loads
 * -------------------------------------------------------
 */
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardSkeleton } from './skeleton';
import { analyticsService } from '@/services/api-analytics';
import { CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { GlassCard } from '@/components/ui/glass-card';
import { AnimatedText } from '@/components/ui/animated-text';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await analyticsService.getDashboard();
        if (response.success) {
          setData(response.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <AnimatedText text="Dashboard" as="h1" className="text-3xl font-bold tracking-tight" />
            <p className="text-muted-foreground mt-2">Overview of your projects and tasks</p>
          </div>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <AnimatedText text="Dashboard" as="h1" className="text-3xl font-bold tracking-tight" />
          <p className="text-muted-foreground mt-2">Overview of your projects and tasks</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        <Link href="/projects">
          <GlassCard tilt className="cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-1">{data?.totalProjects || 0}</div>
              <p className="text-xs text-muted-foreground">vs last period</p>
            </CardContent>
          </GlassCard>
        </Link>

        <Link href="/projects">
          <GlassCard tilt className="cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-1">{data?.activeTasks || 0}</div>
              <p className="text-xs text-muted-foreground">in progress across all projects</p>
            </CardContent>
          </GlassCard>
        </Link>

        <Link href="/projects">
          <GlassCard tilt className="cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-1">{data?.completedTasks || 0}</div>
              <p className="text-xs text-muted-foreground">tasks finished this period</p>
            </CardContent>
          </GlassCard>
        </Link>

        <Link href="/projects">
          <GlassCard tilt className="cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Team Size</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-1">{data?.teamSize || 0}</div>
              <p className="text-xs text-muted-foreground">active team members</p>
            </CardContent>
          </GlassCard>
        </Link>

        <Link href="/workspaces">
          <GlassCard tilt className="cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Workspaces</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-1">{data?.totalWorkspaces || 0}</div>
              <p className="text-xs text-muted-foreground">active workspaces</p>
            </CardContent>
          </GlassCard>
        </Link>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Chart 1: Total Projects - Bar Chart */}
        <GlassCard className="p-4 flex flex-col h-[320px]">
          <h3 className="font-semibold mb-4 text-sm text-muted-foreground">Projects Over Time</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.projectsOverTime || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff'}} />
                <Bar dataKey="projects" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Chart 2: Active Tasks - Line Chart */}
        <GlassCard className="p-4 flex flex-col h-[320px]">
          <h3 className="font-semibold mb-4 text-sm text-muted-foreground">Active Tasks Trend</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.activeTasksTrend || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                <XAxis dataKey="day" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff'}} />
                <Line type="monotone" dataKey="tasks" stroke="#10b981" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Chart 3: Completed Tasks - Area Chart */}
        <GlassCard className="p-4 flex flex-col h-[320px]">
          <h3 className="font-semibold mb-4 text-sm text-muted-foreground">Completed Tasks</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.completedTasksTrend || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                <XAxis dataKey="week" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff'}} />
                <Area type="monotone" dataKey="completed" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Chart 4: Team Size - Pie Chart */}
        <GlassCard className="p-4 flex flex-col h-[320px]">
          <h3 className="font-semibold mb-4 text-sm text-muted-foreground">Team Distribution</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.teamDistribution || []} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  <Cell fill="#3b82f6" />
                  <Cell fill="#10b981" />
                  <Cell fill="#8b5cf6" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#ef4444" />
                  <Cell fill="#ec4899" />
                </Pie>
                <Tooltip contentStyle={{backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Chart 5: Workspaces - Radar Chart */}
        <GlassCard className="p-4 flex flex-col h-[320px] md:col-span-2 lg:col-span-1">
          <h3 className="font-semibold mb-4 text-sm text-muted-foreground">Workspace Activity</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data?.workspaceActivity?.length ? data.workspaceActivity : [{ subject: 'No Workspaces', A: 0 }]}>
                <PolarGrid strokeOpacity={0.2} />
                <PolarAngleAxis dataKey="subject" fontSize={10} />
                <Radar name="Activity" dataKey="A" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.4} />
                <Tooltip contentStyle={{backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff'}} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
