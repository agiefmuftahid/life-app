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

export const BASE_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        boxWidth: 10,
        usePointStyle: true,
        color: '#6E6A65',
        font: { size: 11 },
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#6E6A65', font: { size: 11 } },
    },
    y: {
      grid: { color: '#E8E5DF' },
      ticks: { color: '#6E6A65', font: { size: 11 } },
    },
  },
};
