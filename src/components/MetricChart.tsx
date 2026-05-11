import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface MetricChartProps {
  data: any[];
  dataKey: string;
  label: string;
  color?: string;
  unit?: string;
}

const MetricChart: React.FC<MetricChartProps> = ({
  data,
  dataKey,
  label,
  color = '#3b82f6',
  unit = '',
}) => {
  // Flatten the nested metrics.key into a top-level key for Recharts
  const chartData = data.map(d => ({
    date: d.date,
    value: d.metrics[dataKey] ?? null,
  }));

  return (
    <div className="glass-card chart-card">
      <h3 className="chart-title">{label}</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              stroke="var(--text-secondary)"
              fontSize={11}
              tickFormatter={(str: string) => {
                const date = new Date(str + 'T00:00:00');
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              }}
              minTickGap={40}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="var(--text-secondary)"
              fontSize={11}
              axisLine={false}
              tickLine={false}
              width={45}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(10, 10, 10, 0.95)',
                borderColor: 'rgba(255,255,255,0.1)',
                borderRadius: '10px',
                color: '#fff',
                fontSize: '13px',
              }}
              labelFormatter={(label) => {
                const date = new Date(label + 'T00:00:00');
                return date.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                });
              }}
              formatter={(value: any) => [
                value !== null ? `${Number(value).toLocaleString()} ${unit}` : 'No data',
                label,
              ]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              fillOpacity={1}
              fill={`url(#gradient-${dataKey})`}
              strokeWidth={2}
              connectNulls
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: color }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MetricChart;
