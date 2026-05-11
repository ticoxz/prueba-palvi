import React from 'react';
import type { FunnelStep } from '../hooks/useMetrics';

interface FunnelChartProps {
  steps: FunnelStep[];
}

const FunnelChart: React.FC<FunnelChartProps> = ({ steps }) => {
  const maxValue = steps[0]?.value || 1;

  return (
    <div className="glass-card funnel-card">
      <h3 className="chart-title">Embudo de Ventas — Últimos 30 Días</h3>
      <div className="funnel-container">
        {steps.map((step, i) => {
          const widthPct = Math.max((step.value / maxValue) * 100, 8);
          return (
            <div key={step.label} className="funnel-row">
              <div className="funnel-label-col">
                <span className="funnel-label">{step.label}</span>
                {step.rate !== null && (
                  <span className="funnel-rate">{step.rate.toFixed(1)}%</span>
                )}
              </div>
              <div className="funnel-bar-wrapper">
                <div
                  className="funnel-bar"
                  style={{
                    width: `${widthPct}%`,
                    opacity: 1 - i * 0.15,
                  }}
                />
                <span className="funnel-value">{step.value.toLocaleString()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FunnelChart;
