// src/components/ui/SpiderChart.tsx

import * as React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';
import { ChartContainer } from '@/components/ui/chart';

// داده نمونه
const sampleChartData = [
  { factor: 'مرزگذاری', score: 4 },
  { factor: 'مدیریت انرژی', score: 2 },
  { factor: 'انعطاف‌پذیری', score: 3 },
  { factor: 'اهمیت کار', score: 2 },
  { factor: 'ارتباط با تکنولوژی', score: 4 },
];

// Tooltip سفارشی
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-md bg-gray-900 text-white px-3 py-2 text-sm shadow-lg border border-gray-700">
        <p className="font-bold">{payload[0].payload.factor}</p>
        <p style={{ color: payload[0].color }}>
          امتیاز: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export function SpiderChart() {
  const chartColor = '#3b82f6'; // آبی پیش‌فرض
  const domain: [number, number] = [0, 5]; // دامنه امتیاز

  return (
    <ChartContainer
      config={{
        score: { label: 'امتیاز', color: chartColor },
      }}
      className="mx-auto aspect-square max-h-[420px] rounded-2xl shadow-lg bg-[#0b0f19] p-4"
    >
      <ResponsiveContainer>
        <RadarChart data={sampleChartData}>
          {/* حلقه‌های شعاعی */}
          <PolarGrid
            gridType="polygon"
            stroke="#555"
            strokeDasharray="3 3"
            radialLines={true}
          />

          {/* لیبل‌ها */}
          <PolarAngleAxis
            dataKey="factor"
            tick={{ fill: '#fff', fontSize: 13, fontWeight: 600 }}
          />

          {/* محور امتیاز */}
          <PolarRadiusAxis
            angle={90}
            domain={domain}
            tick={{ fill: '#888', fontSize: 12 }}
            stroke="#666"
            axisLine={false}
          />

          {/* گرادیان برای پر شدن رادار */}
          <defs>
            <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chartColor} stopOpacity={0.6} />
              <stop offset="100%" stopColor={chartColor} stopOpacity={0.2} />
            </linearGradient>
          </defs>

          {/* نمودار */}
          <Radar
            name="امتیاز کاربر"
            dataKey="score"
            stroke={chartColor}
            strokeWidth={2.5}
            fill="url(#radarGradient)"
            fillOpacity={0.6}
            dot={{ r: 4, fill: chartColor, stroke: '#fff', strokeWidth: 1.5 }}
            activeDot={{ r: 6 }}
          />

          {/* Tooltip و Legend */}
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            wrapperStyle={{
              color: 'white',
              fontSize: '14px',
              fontWeight: 600,
              paddingTop: '10px',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
