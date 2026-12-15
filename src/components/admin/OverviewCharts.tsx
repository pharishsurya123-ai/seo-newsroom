"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { format } from "date-fns";

interface DailyViewItem {
  date: string;
  views: number;
}

interface CategoryTrafficItem {
  name: string;
  count: number;
  color: string;
}

interface OverviewChartsProps {
  dailyViews: DailyViewItem[];
  categoryBreakdown: CategoryTrafficItem[];
}

const COLORS = ["#C8102E", "#0066CC", "#7B2CBF", "#059669", "#D97706", "#2563EB", "#4B5563", "#B91C1C"];

export function OverviewCharts({ dailyViews, categoryBreakdown }: OverviewChartsProps) {
  const [range, setRange] = useState<7 | 14 | 30>(30);

  const displayViews = dailyViews.slice(-range);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* 30-Day Views Area Chart (8 cols) */}
      <div className="lg:col-span-8 bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-lg text-foreground">
              Editorial Readership Telemetry
            </h3>
            <p className="text-xs text-muted-foreground">
              Aggregated page view sessions across all published stories
            </p>
          </div>

          {/* Range Switcher */}
          <div className="inline-flex rounded-lg border border-border p-1 bg-muted/40 text-xs">
            <button
              onClick={() => setRange(7)}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                range === 7 ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setRange(14)}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                range === 14 ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              14 Days
            </button>
            <button
              onClick={() => setRange(30)}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                range === 30 ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              30 Days
            </button>
          </div>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={displayViews} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="viewGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C8102E" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#C8102E" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(150, 150, 150, 0.2)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "currentColor" }}
                stroke="transparent"
              />
              <YAxis
                tick={{ fontSize: 11, fill: "currentColor" }}
                stroke="transparent"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "0.5rem",
                  fontSize: "12px",
                  color: "hsl(var(--foreground))",
                }}
              />
              <Area
                type="monotone"
                dataKey="views"
                stroke="#C8102E"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#viewGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Traffic By Category Pie Chart (4 cols) */}
      <div className="lg:col-span-4 bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <h3 className="font-serif font-bold text-lg text-foreground">
            Dispatches by Editorial Desk
          </h3>
          <p className="text-xs text-muted-foreground">
            Active content distribution by category
          </p>
        </div>

        <div className="h-72 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryBreakdown}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={4}
              >
                {categoryBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "0.5rem",
                  fontSize: "12px",
                  color: "hsl(var(--foreground))",
                }}
              />
              <Legend
                formatter={(val) => <span className="text-xs text-foreground font-medium">{val}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
