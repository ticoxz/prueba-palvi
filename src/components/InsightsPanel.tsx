import React from 'react';
import { AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import type { DynamicInsight } from '../hooks/useMetrics';

interface InsightsPanelProps {
  insights: DynamicInsight[];
  winRate7: number | null;
  winRate30: number | null;
}

const iconMap = {
  positive: <TrendingUp size={18} />,
  negative: <TrendingDown size={18} />,
  warning: <AlertTriangle size={18} />,
};

const colorMap = {
  positive: 'var(--success)',
  negative: 'var(--error)',
  warning: '#f59e0b',
};

const InsightsPanel: React.FC<InsightsPanelProps> = ({ insights, winRate7, winRate30 }) => {
  return (
    <div className="glass-card insights-card">
      <div className="insights-header">
        <h3 className="chart-title">Resumen Ejecutivo</h3>
        <div className="win-rate-badges">
          <div className="win-rate-badge">
            <span className="win-rate-label">Tasa Cierre 7d</span>
            <span className="win-rate-value" style={{ color: winRate7 !== null && winRate7 > 35 ? 'var(--success)' : 'var(--error)' }}>
              {winRate7 !== null ? `${winRate7.toFixed(1)}%` : '—'}
            </span>
          </div>
          <div className="win-rate-badge">
            <span className="win-rate-label">Tasa Cierre 30d</span>
            <span className="win-rate-value">
              {winRate30 !== null ? `${winRate30.toFixed(1)}%` : '—'}
            </span>
          </div>
        </div>
      </div>
      <div className="insights-list">
        {insights.map((insight, i) => (
          <div key={i} className="insight-item" style={{ borderLeftColor: colorMap[insight.type] }}>
            <div className="insight-icon" style={{ color: colorMap[insight.type] }}>
              {iconMap[insight.type]}
            </div>
            <div>
              <p className="insight-title">{insight.title}</p>
              <p className="insight-body">{insight.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InsightsPanel;
