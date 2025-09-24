// src/components/ui/SpiderChart.tsx

import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Competency } from '@/contexts/assessment-context';

interface SpiderChartProps {
  data: Competency[];
}

const SpiderChart: React.FC<SpiderChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-full text-muted-foreground">داده‌ای برای نمایش وجود ندارد.</div>;
  }
  
  // recharts expects the data key for the value to be consistent, e.g., 'score'
  const chartData = data.map(item => ({
    subject: item.factor,
    score: item.score,
    fullMark: 4, // Assuming the full mark for each competency is 4
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
        <PolarGrid />
        <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} />
        <PolarRadiusAxis angle={30} domain={[0, 4]} tickCount={5} />
        <Radar 
          name="امتیاز شما" 
          dataKey="score" 
          stroke="hsl(var(--primary))" 
          fill="hsl(var(--primary))" 
          fillOpacity={0.6} 
        />
        <Tooltip
            contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                borderColor: 'hsl(var(--border))',
                color: 'hsl(var(--card-foreground))'
            }}
        />
        <Legend />
      </RadarChart>
    </ResponsiveContainer>
  );
};

// ✅ Correction: Using export default for the main component in the file.
export default SpiderChart;
