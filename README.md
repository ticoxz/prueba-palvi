# PALVI — Executive Sales Dashboard

A real-time executive dashboard for a Sales Lead to review B2B SaaS metrics across 4 scenarios (A, B, C, D) in under 5 minutes.

```bash
npm install
npm run dev
```

---

## Decisiones técnicas

**Stack:** React + TypeScript + Vite + Recharts + Lucide React + Vanilla CSS.

- **Vite** por velocidad de desarrollo y builds sub-segundo. Sin boilerplate innecesario.
- **Recharts** sobre D3 directo o Chart.js porque ofrece componentes React nativos con control total sobre gradientes, tooltips y manejo de `null`. El dataset tiene 365 días × 11 métricas × 4 escenarios — Recharts renderiza esto sin jank.
- **Vanilla CSS** sobre Tailwind porque el diseño requiere `backdrop-filter`, gradientes lineales y transiciones que son más claros de leer y mantener en CSS puro. No hay beneficio real de utility classes cuando cada componente tiene estilos únicos.
- **Custom hook (`useMetrics`)** centraliza toda la lógica de datos: segmentación por períodos (7d, 30d), cálculo de win rate, funnel de conversión, y generación de insights dinámicos. Los componentes solo reciben props procesados.
- **Insights dinámicos** calculados desde los datos reales de cada dataset — no son texto estático. El hook analiza win rate, response times, stale deals, traffic trends y support volume para detectar patrones y generar alertas contextuales.
- **Funnel de conversión** visualiza la cadena completa: tráfico → leads → calificados → deals → ganados, con tasas de conversión entre cada paso.
- **Manejo de `null`:** `safeSum()` y `safeAvg()` ignoran valores nulos. Los gráficos usan `connectNulls` para mantener continuidad visual. Las KPI cards muestran "—" cuando no hay dato.
- **Comparación 7d vs 7d anterior** en vez de día vs día, para reducir el ruido de métricas volátiles y dar una señal más confiable al Sales Lead.

## Segunda iteración

- **Filtro de rango de fechas** con un date picker para que el usuario elija períodos personalizados (ej. "últimas 2 semanas" o "Q1 2026"). Actualmente los períodos son fijos (7d, 30d).
- **Comparador lado a lado entre datasets** — abrir dos escenarios simultáneamente para identificar diferencias. Hoy se navega uno a la vez.
- **Persistencia de selección** en localStorage para que al reabrir el dashboard se mantenga el último dataset seleccionado.
- **Code splitting** con `React.lazy()` para separar Recharts del bundle principal (~900KB) y reducir el tiempo de carga inicial.
- **Tests de integración** con Vitest + Testing Library para validar que el cambio de dataset actualiza correctamente los KPIs, el funnel y los insights.
