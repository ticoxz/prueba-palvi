import { useMetrics } from './hooks/useMetrics';
import KPICard from './components/KPICard';
import MetricChart from './components/MetricChart';
import FunnelChart from './components/FunnelChart';
import InsightsPanel from './components/InsightsPanel';
import './App.css';

function App() {
  const {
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
  } = useMetrics();

  if (!dataset) return <div className="loading">Cargando dashboard…</div>;

  // Categorize metrics for organized display
  const salesMetrics = kpis.filter(k =>
    ['traffic', 'leads_created', 'leads_qualified', 'deals_created', 'deals_won', 'deals_lost'].includes(k.key)
  );
  const performanceMetrics = kpis.filter(k =>
    ['avg_response_time_min', 'avg_deal_cycle_days', 'stale_deals'].includes(k.key)
  );
  const supportMetrics = kpis.filter(k =>
    ['support_tickets_opened', 'support_avg_resolution_hours'].includes(k.key)
  );

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-section">
          <h1>PALVI</h1>
          <p className="logo-sub">Panel de Ventas</p>
        </div>

        <nav className="segment-selector">
          <p className="section-label">ESCENARIO</p>
          {availableSegments.map(seg => (
            <button
              key={seg}
              className={`segment-button ${currentSegment === seg ? 'active' : ''}`}
              onClick={() => setCurrentSegment(seg)}
            >
              <span className="seg-letter">{seg}</span>
              <span className="seg-name">Escenario {seg}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-info">
          <div className="glass-card sidebar-meta">
            <p className="meta-row">
              <span className="meta-label">Período</span>
              <span className="meta-value">
                {new Date(dataset.metadata.start_date + 'T00:00:00').toLocaleDateString('es-CL', { month: 'short', year: 'numeric' })}
                {' → '}
                {new Date(dataset.metadata.end_date + 'T00:00:00').toLocaleDateString('es-CL', { month: 'short', year: 'numeric' })}
              </span>
            </p>
            <p className="meta-row">
              <span className="meta-label">Días</span>
              <span className="meta-value">{dataset.metadata.days}</span>
            </p>
            <p className="meta-row">
              <span className="meta-label">Métricas</span>
              <span className="meta-value">{dataset.metadata.metrics.length}</span>
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="dashboard-header">
          <div>
            <h2>Reporte Matutino — Escenario {currentSegment}</h2>
            <p className="header-sub">KPIs comparan últimos 7 días vs 7 días anteriores · Gráficos muestran últimos 30 días</p>
          </div>
        </header>

        {/* Dynamic Insights + Win Rate — TOP PRIORITY for the Sales Lead */}
        <InsightsPanel insights={insights} winRate7={winRate7} winRate30={winRate30} />

        {/* Sales Funnel */}
        <FunnelChart steps={funnel} />

        {/* KPIs: Sales Pipeline */}
        <section className="kpi-section">
          <p className="section-label">PIPELINE DE VENTAS</p>
          <div className="kpi-grid">
            {salesMetrics.map(m => (
              <KPICard
                key={m.key}
                label={m.label}
                value={m.currentValue}
                unit={m.unit}
                change={m.change}
                direction={m.direction}
                isAverage={m.key.includes('avg_')}
              />
            ))}
          </div>
        </section>

        {/* KPIs: Sales Performance */}
        <section className="kpi-section">
          <p className="section-label">RENDIMIENTO COMERCIAL</p>
          <div className="kpi-grid">
            {performanceMetrics.map(m => (
              <KPICard
                key={m.key}
                label={m.label}
                value={m.currentValue}
                unit={m.unit}
                change={m.change}
                direction={m.direction}
                isAverage={m.key.includes('avg_')}
              />
            ))}
          </div>
        </section>

        {/* KPIs: Customer Support */}
        <section className="kpi-section">
          <p className="section-label">SOPORTE AL CLIENTE</p>
          <div className="kpi-grid">
            {supportMetrics.map(m => (
              <KPICard
                key={m.key}
                label={m.label}
                value={m.currentValue}
                unit={m.unit}
                change={m.change}
                direction={m.direction}
                isAverage={m.key.includes('avg_')}
              />
            ))}
          </div>
        </section>

        {/* Charts */}
        <section className="charts-section">
          <p className="section-label">TENDENCIAS — ÚLTIMOS 30 DÍAS</p>
          <div className="charts-grid">
            <MetricChart data={last30} dataKey="traffic" label="Tráfico Diario" color="#3b82f6" unit="visitas" />
            <MetricChart data={last30} dataKey="leads_created" label="Leads Creados" color="#8b5cf6" unit="leads" />
            <MetricChart data={last30} dataKey="deals_won" label="Deals Ganados" color="#10b981" unit="deals" />
            <MetricChart data={last30} dataKey="deals_lost" label="Deals Perdidos" color="#ef4444" unit="deals" />
            <MetricChart data={last30} dataKey="avg_response_time_min" label="Tiempo de Respuesta Promedio" color="#f59e0b" unit="min" />
            <MetricChart data={last30} dataKey="stale_deals" label="Deals Estancados (>60 días)" color="#ec4899" unit="deals" />
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
