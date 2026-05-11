import { useState, useMemo } from 'react';
import metricsDataRaw from '../data/metrics.json';
import type { MetricsData } from '../types/metrics';

const metricsData = metricsDataRaw as unknown as MetricsData;

export interface FunnelStep {
  label: string;
  value: number;
  rate: number | null;
}

export interface DynamicInsight {
  type: 'positive' | 'negative' | 'warning';
  title: string;
  body: string;
}

// ── REQUERIMIENTO: MANEJO DE NULOS ──
// Implementé safeSum y safeAvg para asegurar que el dashboard sea robusto.
// Si una métrica viene como null en el JSON, estas funciones la ignoran en lugar de romper el cálculo.
function safeSum(days: any[], key: string): number {
  return days.reduce((acc, d) => {
    const v = d.metrics[key];
    return v !== null && v !== undefined ? acc + v : acc;
  }, 0);
}

function safeAvg(days: any[], key: string): number | null {
  let sum = 0;
  let count = 0;
  for (const d of days) {
    const v = d.metrics[key];
    if (v !== null && v !== undefined) {
      sum += v;
      count++;
    }
  }
  return count > 0 ? sum / count : null;
}

function pctChange(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export const useMetrics = () => {
  const [currentSegment, setCurrentSegment] = useState<string>('A');

  const dataset = useMemo(() => metricsData[currentSegment], [currentSegment]);
  const availableSegments = useMemo(() => Object.keys(metricsData), []);

  // ── REQUERIMIENTO: AGREGACIÓN DE DATOS (365 días) ──
  // El dataset es extenso, por lo que segmentamos en ventanas de tiempo:
  // KPIs comparan los últimos 7 días contra los 7 anteriores para detectar tendencias recientes.
  const last7 = useMemo(() => dataset?.days.slice(-7) ?? [], [dataset]);
  const prev7 = useMemo(() => dataset?.days.slice(-14, -7) ?? [], [dataset]);
  const last30 = useMemo(() => dataset?.days.slice(-30) ?? [], [dataset]);

  const kpis = useMemo(() => {
    if (!dataset) return [];

    return dataset.metadata.metrics.map(m => {
      // Diferenciamos cómo agregar cada métrica:
      // 1. Promedios (tiempos de respuesta, ciclos)
      // 2. Snapshots (Stale deals: mostramos el estado actual del último día)
      // 3. Conteos aditivos (Leads, Deals: sumamos el período)
      const isAvgMetric = m.key.includes('avg_');
      const isSnapshotMetric = m.key === 'stale_deals';

      let currentVal: number | null;
      let prevVal: number | null;

      if (isSnapshotMetric) {
        currentVal = last7[last7.length - 1]?.metrics[m.key] ?? null;
        prevVal = prev7[prev7.length - 1]?.metrics[m.key] ?? null;
      } else if (isAvgMetric) {
        currentVal = safeAvg(last7, m.key);
        prevVal = safeAvg(prev7, m.key);
      } else {
        currentVal = safeSum(last7, m.key);
        prevVal = safeSum(prev7, m.key);
      }

      const change = pctChange(currentVal, prevVal);

      return {
        ...m,
        currentValue: currentVal,
        previousValue: prevVal,
        change,
      };
    });
  }, [dataset, last7, prev7]);

  // ── REQUERIMIENTO: LÓGICA DE NEGOCIO (WIN RATE) ──
  // Win Rate = Deals Won / (Deals Won + Deals Lost)
  const winRate7 = useMemo(() => {
    const won = safeSum(last7, 'deals_won');
    const lost = safeSum(last7, 'deals_lost');
    const total = won + lost;
    return total > 0 ? (won / total) * 100 : null;
  }, [last7]);

  const winRate30 = useMemo(() => {
    const won = safeSum(last30, 'deals_won');
    const lost = safeSum(last30, 'deals_lost');
    const total = won + lost;
    return total > 0 ? (won / total) * 100 : null;
  }, [last30]);

  // ── REQUERIMIENTO: EMBUDO (FUNNEL) ──
  // Calculamos la conversión entre etapas (Tráfico -> Leads -> Calificados -> Deals -> Won)
  const funnel = useMemo((): FunnelStep[] => {
    const traffic = safeSum(last30, 'traffic');
    const leads = safeSum(last30, 'leads_created');
    const qualified = safeSum(last30, 'leads_qualified');
    const deals = safeSum(last30, 'deals_created');
    const won = safeSum(last30, 'deals_won');

    return [
      { label: 'Tráfico', value: traffic, rate: null },
      { label: 'Leads', value: leads, rate: traffic > 0 ? (leads / traffic) * 100 : null },
      { label: 'Calificados', value: qualified, rate: leads > 0 ? (qualified / leads) * 100 : null },
      { label: 'Deals', value: deals, rate: qualified > 0 ? (deals / qualified) * 100 : null },
      { label: 'Ganados', value: won, rate: deals > 0 ? (won / deals) * 100 : null },
    ];
  }, [last30]);

  // ── REQUERIMIENTO: INSIGHTS DINÁMICOS ──
  // Esta lógica permite dar respuestas distintas según el dataset.
  // Analizamos tendencias de win rate, tiempos de respuesta, deals estancados y calidad de leads.
  const insights = useMemo((): DynamicInsight[] => {
    if (!dataset) return [];
    const result: DynamicInsight[] = [];

    // Ejemplo: Alerta si el win rate semanal cae >5% respecto al mensual
    if (winRate7 !== null && winRate30 !== null) {
      if (winRate7 > winRate30 + 5) {
        result.push({
          type: 'positive',
          title: 'Tasa de cierre al alza',
          body: `Esta semana cerramos el ${winRate7.toFixed(1)}% de los deals, por encima del promedio mensual.`,
        });
      } else if (winRate7 < winRate30 - 5) {
        result.push({
          type: 'negative',
          title: 'Caída en tasa de cierre',
          body: `Win rate semanal bajó a ${winRate7.toFixed(1)}% vs ${winRate30.toFixed(1)}% del mes.`,
        });
      }
    }

    // Alerta de respuesta lenta (Urgente para el Sales Lead)
    const avgResp7 = safeAvg(last7, 'avg_response_time_min');
    if (avgResp7 !== null && avgResp7 > 35) {
      result.push({
        type: 'warning',
        title: 'Tiempo de respuesta lento',
        body: `Promedio de ${avgResp7.toFixed(0)} min. Supera el objetivo de 30 min.`,
      });
    }

    // Alerta de salud del pipeline (Stale Deals)
    const lastDayStale = dataset.days[dataset.days.length - 1]?.metrics.stale_deals;
    if (lastDayStale !== null && lastDayStale > 100) {
      result.push({
        type: 'negative',
        title: `${lastDayStale} deals estancados`,
        body: `Oportunidades con >60 días sin actividad. Requieren limpieza urgente.`,
      });
    }

    // Alerta de calidad de leads
    const qualRate7 = safeSum(last7, 'leads_qualified');
    const leads7 = safeSum(last7, 'leads_created');
    const qualRate30 = safeSum(last30, 'leads_qualified');
    const leads30 = safeSum(last30, 'leads_created');
    const qualPct7 = leads7 > 0 ? (qualRate7 / leads7) * 100 : null;
    const qualPct30 = leads30 > 0 ? (qualRate30 / leads30) * 100 : null;
    if (qualPct7 !== null && qualPct30 !== null && qualPct7 < qualPct30 - 10) {
      result.push({
        type: 'warning',
        title: 'Calidad de leads bajando',
        body: `Calificación cayó al ${qualPct7.toFixed(0)}% esta semana.`,
      });
    }

    if (result.length === 0) {
      result.push({ type: 'positive', title: 'Operación estable', body: 'Sin alertas críticas hoy.' });
    }

    return result;
  }, [dataset, last7, last30, winRate7, winRate30]);

  return {
    currentSegment,
    setCurrentSegment,
    availableSegments,
    dataset,
    kpis,
    winRate7,
    winRate30,
    funnel,
    insights,
    last30,
  };
};
