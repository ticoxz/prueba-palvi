import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  label: string;
  value: number | null;
  unit: string;
  change: number | null;
  direction: 'higher_is_better' | 'lower_is_better';
  isAverage?: boolean;
}

const KPICard: React.FC<KPICardProps> = ({ label, value, unit, change, direction, isAverage }) => {
  const isNeutral = change === null || Math.abs(change) < 0.5;

  const getStatusColor = () => {
    if (isNeutral) return 'var(--text-secondary)';
    const isPositive = change! > 0;
    if (direction === 'higher_is_better') {
      return isPositive ? 'var(--success)' : 'var(--error)';
    } else {
      return isPositive ? 'var(--error)' : 'var(--success)';
    }
  };

  const formatValue = () => {
    if (value === null) return '—';
    if (isAverage) return value.toFixed(1);
    if (value >= 1000) return value.toLocaleString();
    return value.toString();
  };

  return (
    <div className="glass-card kpi-card">
      <p className="kpi-label">{label}</p>
      <div className="kpi-value-container">
        <h3 className="kpi-value">
          {formatValue()}
          <span className="kpi-unit">{unit}</span>
        </h3>
        <div className="kpi-trend" style={{ color: getStatusColor() }}>
          {isNeutral ? (
            <Minus size={14} />
          ) : change! > 0 ? (
            <TrendingUp size={14} />
          ) : (
            <TrendingDown size={14} />
          )}
          <span>{change !== null ? `${Math.abs(change).toFixed(1)}%` : '—'}</span>
        </div>
      </div>
      <p className="kpi-period">vs 7 días anteriores</p>
    </div>
  );
};

export default KPICard;
