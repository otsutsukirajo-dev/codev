import { useMemo, useState } from 'react';

const SERVICE_SERIES = [
  { id: 'transport', label: 'Transport adapté', color: '#18ce72' },
  { id: 'security', label: 'Accompagnement', color: '#159ef0' },
  { id: 'interpretation', label: 'Interprétation', color: '#ff8b1a' },
];

const PERIODS = [
  { id: '7d', label: '7 jours' },
  { id: '30d', label: '30 jours' },
  { id: '6m', label: '6 mois' },
];

const VIEWBOX_WIDTH = 760;
const VIEWBOX_HEIGHT = 260;
const PLOT = { left: 44, right: 18, top: 18, bottom: 42 };
const PLOT_WIDTH = VIEWBOX_WIDTH - PLOT.left - PLOT.right;
const PLOT_HEIGHT = VIEWBOX_HEIGHT - PLOT.top - PLOT.bottom;

function dayOrdinal(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

function dateFromOrdinal(ordinal) {
  return new Date(ordinal * 86_400_000);
}

function labelForDate(date, options) {
  return new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(date);
}

function createBuckets(period, now = new Date()) {
  if (period === '6m') {
    const currentMonth = now.getFullYear() * 12 + now.getMonth();
    return Array.from({ length: 6 }, (_, index) => {
      const month = currentMonth - 5 + index;
      const date = new Date(Date.UTC(Math.floor(month / 12), month % 12, 1));
      return {
        key: month,
        label: labelForDate(date, { month: 'short' }),
        total: 0,
      };
    });
  }

  const bucketCount = 7;
  const days = period === '7d' ? 7 : 30;
  const currentDay = dayOrdinal(now);
  return Array.from({ length: bucketCount }, (_, index) => {
    const bucketEnd = Math.floor((index + 1) * days / bucketCount);
    const labelDay = currentDay - days + bucketEnd;
    return {
      key: index,
      label: period === '7d'
        ? labelForDate(dateFromOrdinal(currentDay - (6 - index)), { weekday: 'short' })
        : labelForDate(dateFromOrdinal(labelDay), { day: '2-digit', month: '2-digit' }),
      total: 0,
    };
  });
}

function createChartData(requests, period) {
  const buckets = createBuckets(period);
  const counts = Object.fromEntries(
    SERVICE_SERIES.map(({ id }) => [id, buckets.map(() => 0)]),
  );
  const today = new Date();
  const todayOrdinal = dayOrdinal(today);
  const currentMonth = today.getFullYear() * 12 + today.getMonth();
  const daySpan = period === '7d' ? 7 : 30;

  requests.forEach((request) => {
    const serviceCounts = counts[request.category];
    if (!serviceCounts || !request.created_at) return;

    const date = new Date(request.created_at);
    if (Number.isNaN(date.getTime())) return;

    let bucketIndex = -1;
    if (period === '6m') {
      const monthDifference = currentMonth - (date.getFullYear() * 12 + date.getMonth());
      if (monthDifference >= 0 && monthDifference < buckets.length) {
        bucketIndex = buckets.length - 1 - monthDifference;
      }
    } else {
      const daysAgo = todayOrdinal - dayOrdinal(date);
      if (daysAgo >= 0 && daysAgo < daySpan) {
        bucketIndex = Math.min(
          buckets.length - 1,
          Math.floor((daySpan - 1 - daysAgo) * buckets.length / daySpan),
        );
      }
    }

    if (bucketIndex >= 0) {
      serviceCounts[bucketIndex] += 1;
      buckets[bucketIndex].total += 1;
    }
  });

  const lines = SERVICE_SERIES.map((series) => ({
    ...series,
    values: counts[series.id],
  }));
  const maximum = Math.max(0, ...lines.flatMap((line) => line.values));
  const scaleMax = Math.max(4, Math.ceil(maximum / 4) * 4);

  return { buckets, lines, scaleMax, total: buckets.reduce((sum, bucket) => sum + bucket.total, 0) };
}

function pointFor(value, index, length, scaleMax) {
  const x = PLOT.left + (length === 1 ? 0 : (index / (length - 1)) * PLOT_WIDTH);
  const y = PLOT.top + PLOT_HEIGHT - (value / scaleMax) * PLOT_HEIGHT;
  return { x, y };
}

function ActivityChart({ requests }) {
  const [period, setPeriod] = useState('6m');
  const [activePoint, setActivePoint] = useState(null);
  const { buckets, lines, scaleMax, total } = useMemo(
    () => createChartData(requests, period),
    [requests, period],
  );
  const activeBucket = activePoint ? buckets[activePoint.index] : null;
  const activeLine = activePoint ? lines.find((line) => line.id === activePoint.seriesId) : null;
  const tickValues = Array.from({ length: 5 }, (_, index) => (scaleMax / 4) * (4 - index));

  function linePath(values) {
    return values.map((value, index) => {
      const point = pointFor(value, index, values.length, scaleMax);
      return `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`;
    }).join(' ');
  }

  function areaPath(values) {
    const line = linePath(values);
    const first = pointFor(values[0], 0, values.length, scaleMax);
    const last = pointFor(values[values.length - 1], values.length - 1, values.length, scaleMax);
    const baseline = PLOT.top + PLOT_HEIGHT;
    return `${line} L ${last.x} ${baseline} L ${first.x} ${baseline} Z`;
  }

  return (
    <section className="admin-widget admin-activity-chart" aria-labelledby="activity-chart-title">
      <div className="admin-widget-heading activity-chart-heading">
        <div>
          <span className="admin-widget-kicker">ANALYSE DES DEMANDES</span>
          <h2 id="activity-chart-title">Activité globale</h2>
        </div>
        <div className="activity-chart-controls" role="group" aria-label="Période du graphique">
          {PERIODS.map(({ id, label }) => (
            <button
              aria-pressed={period === id}
              className={period === id ? 'activity-period-active' : ''}
              key={id}
              onClick={() => { setPeriod(id); setActivePoint(null); }}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="activity-chart-summary">
        <strong>{total.toLocaleString('fr-FR')}</strong>
        <span>demandes sur {PERIODS.find((item) => item.id === period)?.label.toLowerCase()}</span>
        {activeBucket && activeLine && (
          <span className="activity-chart-focus" aria-live="polite">
            {activeBucket.label} · {activeLine.label} : {activeLine.values[activePoint.index]}
          </span>
        )}
      </div>

      <div className="activity-chart-plot">
        <svg
          aria-label={`Demandes par service sur les ${PERIODS.find((item) => item.id === period)?.label.toLowerCase()}`}
          className="activity-chart-svg"
          role="group"
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        >
          {tickValues.map((value, index) => {
            const y = PLOT.top + (index / 4) * PLOT_HEIGHT;
            return (
              <g key={value}>
                <line className="activity-chart-gridline" x1={PLOT.left} x2={VIEWBOX_WIDTH - PLOT.right} y1={y} y2={y} />
                <text className="activity-chart-y-label" textAnchor="end" x={PLOT.left - 10} y={y + 4}>{Math.round(value)}</text>
              </g>
            );
          })}
          {buckets.map((bucket, index) => {
            const x = PLOT.left + (index / Math.max(1, buckets.length - 1)) * PLOT_WIDTH;
            return (
              <text className="activity-chart-x-label" key={bucket.key} textAnchor="middle" x={x} y={VIEWBOX_HEIGHT - 12}>
                {bucket.label}
              </text>
            );
          })}
          {lines.map((line) => (
            <g key={line.id}>
              <path className="activity-chart-area" d={areaPath(line.values)} fill={line.color} />
              <path className="activity-chart-line" d={linePath(line.values)} stroke={line.color} />
              {line.values.map((value, index) => {
                const point = pointFor(value, index, line.values.length, scaleMax);
                const accessibleLabel = `${buckets[index].label}, ${line.label}: ${value} demande${value === 1 ? '' : 's'}`;
                return (
                  <circle
                    aria-label={accessibleLabel}
                    className={`activity-chart-point${activePoint?.index === index && activePoint?.seriesId === line.id ? ' activity-chart-point-active' : ''}`}
                    cx={point.x}
                    cy={point.y}
                    fill={line.color}
                    key={`${line.id}-${buckets[index].key}`}
                    onBlur={() => setActivePoint(null)}
                    onFocus={() => setActivePoint({ index, seriesId: line.id })}
                    onMouseEnter={() => setActivePoint({ index, seriesId: line.id })}
                    onMouseLeave={() => setActivePoint(null)}
                    r="4.5"
                    role="img"
                    tabIndex="0"
                  >
                    <title>{accessibleLabel}</title>
                  </circle>
                );
              })}
            </g>
          ))}
        </svg>
      </div>

      <div className="activity-chart-legend" aria-label="Légende">
        {lines.map((line) => (
          <span key={line.id}><i style={{ backgroundColor: line.color }} />{line.label}</span>
        ))}
      </div>

      <details className="activity-chart-data">
        <summary>Consulter les données en tableau</summary>
        <div className="activity-chart-table-wrap">
          <table>
            <caption>Nombre de demandes par service et par période</caption>
            <thead><tr><th scope="col">Période</th>{lines.map((line) => <th scope="col" key={line.id}>{line.label}</th>)}<th scope="col">Total</th></tr></thead>
            <tbody>{buckets.map((bucket, index) => <tr key={bucket.key}><th scope="row">{bucket.label}</th>{lines.map((line) => <td key={line.id}>{line.values[index]}</td>)}<td>{bucket.total}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
      <p className="admin-widget-footnote">Source : demandes récentes retournées par l’API (maximum 100).</p>
    </section>
  );
}

export default ActivityChart;
