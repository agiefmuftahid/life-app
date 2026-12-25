'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const MODERN_TOOLTIP = {
  backgroundColor: '#2B2A29',
  titleColor: '#FAF9F6',
  bodyColor: '#FAF9F6',
  borderColor: 'rgba(255,255,255,0.08)',
  borderWidth: 1,
  cornerRadius: 12,
  padding: 10,
  displayColors: true,
  boxPadding: 5,
  titleFont: { size: 11, weight: '600' },
  bodyFont: { size: 12, weight: '500' },
};

function formatCompactRupiah(val) {
  const num = Number(val) || 0;
  if (Math.abs(num) >= 1000000) {
    const jt = num / 1000000;
    return `Rp ${jt % 1 === 0 ? jt : jt.toFixed(1)} jt`;
  }
  if (Math.abs(num) >= 1000) {
    return `Rp ${Math.round(num / 1000)} rb`;
  }
  return `Rp ${num}`;
}

export const BASE_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  datasets: {
    bar: {
      maxBarThickness: 42,
      barPercentage: 0.55,
      categoryPercentage: 0.72,
      borderRadius: 10,
      borderSkipped: false,
    },
    line: {
      borderWidth: 2.5,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointBackgroundColor: '#FFFFFF',
      pointBorderWidth: 2.5,
    },
  },
  plugins: {
    legend: {
      position: 'top',
      align: 'end',
      labels: {
        boxWidth: 8,
        boxHeight: 8,
        usePointStyle: true,
        pointStyle: 'circle',
        color: '#6E6A65',
        padding: 12,
        font: { size: 11, weight: '500' },
      },
    },
    tooltip: MODERN_TOOLTIP,
  },
  scales: {
    x: {
      border: { display: false },
      grid: { display: false },
      ticks: {
        color: '#6E6A65',
        font: { size: 11 },
        padding: 6,
      },
    },
    y: {
      beginAtZero: true,
      border: { display: false, dash: [4, 4] },
      grid: {
        color: '#EFECE6',
        tickLength: 0,
      },
      ticks: {
        color: '#8A847C',
        font: { size: 11 },
        padding: 8,
        maxTicksLimit: 5,
      },
    },
  },
};

export const RUPIAH_CHART_OPTIONS = {
  ...BASE_CHART_OPTIONS,
  plugins: {
    ...BASE_CHART_OPTIONS.plugins,
    tooltip: {
      ...MODERN_TOOLTIP,
      callbacks: {
        label: (ctx) => {
          const label = ctx.dataset?.label ? `${ctx.dataset.label}: ` : '';
          const val = Number(ctx.parsed?.y ?? ctx.parsed ?? 0);
          return `${label}Rp ${Math.round(val).toLocaleString('id-ID')}`;
        },
      },
    },
  },
  scales: {
    ...BASE_CHART_OPTIONS.scales,
    y: {
      ...BASE_CHART_OPTIONS.scales.y,
      ticks: {
        ...BASE_CHART_OPTIONS.scales.y.ticks,
        callback: (value) => formatCompactRupiah(value),
      },
    },
  },
};

export const DOUGHNUT_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '70%',
  datasets: {
    doughnut: {
      borderWidth: 3,
      borderColor: '#FFFFFF',
      borderRadius: 6,
      hoverOffset: 4,
    },
  },
  plugins: {
    legend: {
      position: 'right',
      labels: {
        boxWidth: 10,
        boxHeight: 10,
        usePointStyle: true,
        pointStyle: 'circle',
        color: '#2B2A29',
        padding: 12,
        font: { size: 11, weight: '500' },
      },
    },
    tooltip: MODERN_TOOLTIP,
  },
};
