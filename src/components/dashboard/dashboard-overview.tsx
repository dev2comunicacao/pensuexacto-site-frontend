'use client';

import { useState, type ReactNode } from 'react';

const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const monthlySales = [230, 310, 270, 390, 210, 170, 260, 270, 150, 80, 180, 120];
const sales = [180, 190, 170, 160, 175, 165, 170, 205, 230, 210, 240, 235];
const revenue = [40, 30, 50, 40, 55, 40, 70, 100, 110, 120, 150, 140];

const orders = [
  { icon: 'laptop', name: 'MacBook Pro 13”', variants: '2 variantes', category: 'Laptop', price: '$2,399.00', status: 'Entregue', tone: 'success' },
  { icon: 'watch', name: 'Apple Watch Ultra', variants: '1 variante', category: 'Relógio', price: '$879.00', status: 'Pendente', tone: 'warning' },
  { icon: 'phone', name: 'iPhone 15 Pro Max', variants: '2 variantes', category: 'Smartphone', price: '$1,869.00', status: 'Entregue', tone: 'success' },
  { icon: 'tablet', name: 'iPad Pro 3ª geração', variants: '2 variantes', category: 'Eletrônicos', price: '$1,699.00', status: 'Cancelado', tone: 'error' },
  { icon: 'audio', name: 'AirPods Pro 2ª geração', variants: '1 variante', category: 'Acessórios', price: '$240.00', status: 'Entregue', tone: 'success' },
];

function MetricIcon({ type }: { type: 'users' | 'box' }) {
  return <svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{type === 'users' ? <><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1.5A4.5 4.5 0 0 1 7 14h4a4.5 4.5 0 0 1 4.5 4.5V20M16 4.8a3.5 3.5 0 0 1 0 6.7M17 14h.5a4 4 0 0 1 4 4v2"/></> : <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9"/></>}</svg>;
}

function ProductThumbnail({ type }: { type: string }) {
  const shape: Record<string, ReactNode> = {
    laptop: <><rect x="4" y="4.5" width="16" height="12" rx="1.5"/><path d="M2.5 19h19l-1.5-2.5h-16L2.5 19Z"/></>,
    watch: <><rect x="7.5" y="7" width="9" height="10" rx="3"/><path d="m9 7-.8-3h7.6L15 7m-6 10-.8 3h7.6L15 17"/><circle cx="12" cy="12" r="1.8"/></>,
    phone: <><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10 5h4m-2 13.5h.01"/></>,
    tablet: <><rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M11.5 18h1"/></>,
    audio: <><path d="M5 13V9a7 7 0 0 1 14 0v4M5 12H4a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h3v-8H5Zm14 0h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3v-8h2Z"/></>,
  };
  return <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"><svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{shape[type] ?? shape.box}</svg></span>;
}

function CardMenu() {
  return <button aria-label="Mais opções" className="grid size-8 place-items-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/5 dark:hover:text-gray-200"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg></button>;
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</h2>{subtitle && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}</div><CardMenu /></div>;
}

function MetricCard({ icon, title, value, change, down = false }: { icon: ReactNode; title: string; value: string; change: string; down?: boolean }) {
  return <article className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
    <div className="grid size-12 place-items-center rounded-xl bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-white/90">{icon}</div>
    <div className="mt-5 flex items-end justify-between gap-2"><div><p className="text-sm text-gray-500 dark:text-gray-400">{title}</p><p className="mt-2 text-2xl font-bold text-gray-800 dark:text-white/90">{value}</p></div><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${down ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400' : 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'}`}><span aria-hidden="true">{down ? '↘' : '↗'}</span>{change}</span></div>
  </article>;
}

function MonthlySalesCard() {
  return <section className="rounded-2xl border border-gray-200 bg-white px-5 pt-5 pb-5 sm:px-6 sm:pt-6 dark:border-gray-800 dark:bg-white/[0.03]">
    <SectionTitle title="Vendas mensais" />
    <div className="mt-7 flex h-[220px] items-end justify-between gap-2 border-b border-gray-100 px-1 dark:border-gray-800 sm:gap-3">
      {monthlySales.map((value, index) => <div key={months[index]} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
        <span className="hidden text-[10px] text-gray-400 sm:block">{(value / 100).toFixed(1)}%</span>
        <div className="w-full max-w-8 rounded-t-lg bg-gradient-to-t from-blue-600 to-blue-300 dark:from-blue-600 dark:to-blue-300" style={{ height: `${Math.max(8, (value / 420) * 76)}%` }} />
      </div>)}
    </div>
    <div className="mt-3 flex justify-between gap-2 px-1 text-[10px] text-gray-500 sm:text-xs dark:text-gray-400">{months.map((month) => <span key={month}>{month}</span>)}</div>
  </section>;
}

function MonthlyTargetCard() {
  return <section className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-white/[0.03]">
    <div className="flex flex-1 flex-col rounded-2xl bg-white px-5 pt-5 pb-6 sm:px-6 sm:pt-6 dark:bg-gray-900">
      <SectionTitle title="Meta mensal" subtitle="Meta de vendas" />
      <div className="relative mx-auto mt-3 w-full max-w-[340px]">
        <svg viewBox="0 0 320 190" className="w-full" role="img" aria-label="Meta mensal atingida em 75,55 por cento">
          <path d="M 36 158 A 124 124 0 0 1 284 158" fill="none" stroke="currentColor" className="text-gray-200 dark:text-gray-800" strokeWidth="22" strokeLinecap="round" pathLength="100" />
          <path d="M 36 158 A 124 124 0 0 1 284 158" fill="none" stroke="url(#target-gradient)" strokeWidth="22" strokeLinecap="round" pathLength="100" strokeDasharray="75.55 100" />
          <defs><linearGradient id="target-gradient" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#93c5fd"/><stop offset="1" stopColor="#2563eb"/></linearGradient></defs>
          <text x="160" y="139" textAnchor="middle" className="fill-gray-800 text-[35px] font-semibold dark:fill-white/90">75.55%</text>
          <text x="160" y="163" textAnchor="middle" className="fill-gray-500 text-[12px] dark:fill-gray-400">da meta alcançada</text>
        </svg>
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">+10%</span>
      </div>
      <p className="mx-auto mt-1 max-w-80 text-center text-sm text-gray-500 dark:text-gray-400">Receita demonstrativa para a meta do mês</p>
    </div>
    <div className="grid grid-cols-3 items-center gap-2 px-4 py-4 text-center sm:gap-4 sm:px-6">
      {[['Meta', '$20K', '↓'], ['Receita', '$70K', '↑'], ['Hoje', '$30K', '↑']].map(([label, value, trend], index) => <div key={label} className={`text-xs sm:text-sm ${index > 0 ? 'border-l border-gray-200 dark:border-gray-800' : ''}`}><p className="text-gray-500 dark:text-gray-400">{label}</p><p className="mt-1 font-semibold text-gray-800 dark:text-white/90">{value} <span className={trend === '↑' ? 'text-blue-500' : 'text-red-500'}>{trend}</span></p></div>)}
    </div>
  </section>;
}

function StatisticsCard() {
  const [tab, setTab] = useState<'overview' | 'sales' | 'revenue'>('overview');
  const [range, setRange] = useState(12);
  const chartMonths = months.slice(-range);
  const chartSales = (tab === 'revenue' ? revenue : sales).slice(-range);
  const chartRevenue = (tab === 'overview' ? revenue.slice(-range) : []);
  const chartX = (index: number) => 30 + index * (540 / Math.max(chartMonths.length - 1, 1));
  const salesPoints = chartSales.map((value, index) => `${chartX(index)},${190 - value * 0.7}`).join(' ');
  const revenuePoints = chartRevenue.map((value, index) => `${chartX(index)},${190 - value * 1.05}`).join(' ');
  return <section className="rounded-2xl border border-gray-200 bg-white px-5 pt-5 pb-5 sm:px-6 sm:pt-6 dark:border-gray-800 dark:bg-white/[0.03]">
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">Estatísticas</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Visão geral do desempenho mensal</p></div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">{(['overview', 'sales', 'revenue'] as const).map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`h-8 rounded-md px-3 text-sm font-medium transition-colors ${tab === item ? 'bg-white text-gray-900 shadow-theme-xs dark:bg-gray-800 dark:text-white' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'}`}>{item === 'overview' ? 'Visão geral' : item === 'sales' ? 'Vendas' : 'Receita'}</button>)}</div>
        <label className="flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"><span aria-hidden="true">▦</span><select aria-label="Período do gráfico" value={range} onChange={(event) => setRange(Number(event.target.value))} className="border-0 bg-transparent p-0 pe-5 text-sm outline-none focus:ring-0"><option value={3}>Últimos 3 meses</option><option value={6}>Últimos 6 meses</option><option value={12}>Últimos 12 meses</option></select></label>
      </div>
    </div>
    <div className="max-w-full overflow-x-auto"><div className="min-w-[700px]">
      <svg viewBox="0 0 600 230" className="h-[270px] w-full" role="img" aria-label="Gráfico mensal de vendas e receita">
        <defs><linearGradient id="sales-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3b82f6" stopOpacity=".24"/><stop offset="1" stopColor="#3b82f6" stopOpacity="0"/></linearGradient><linearGradient id="revenue-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#93c5fd" stopOpacity=".3"/><stop offset="1" stopColor="#93c5fd" stopOpacity="0"/></linearGradient></defs>
        {[40, 85, 130, 175, 220].map((y) => <line key={y} x1="22" x2="590" y1={y} y2={y} className="stroke-gray-100 dark:stroke-gray-800" />)}
        {chartRevenue.length > 0 && <><polygon points={`30,220 ${revenuePoints} 570,220`} fill="url(#revenue-area)"/><polyline points={revenuePoints} fill="none" stroke="#93c5fd" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/></>}
        <polygon points={`30,220 ${salesPoints} 570,220`} fill="url(#sales-area)"/><polyline points={salesPoints} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
        {chartMonths.map((month, index) => <text key={month} x={chartX(index)} y="230" textAnchor="middle" className="fill-gray-500 text-[10px] dark:fill-gray-400">{month}</text>)}
      </svg>
      <div className="flex justify-center gap-6 text-xs text-gray-500 dark:text-gray-400"><span className="inline-flex items-center gap-2"><i className="size-2 rounded-full bg-blue-500"/>{tab === 'revenue' ? 'Receita' : 'Vendas'}</span>{chartRevenue.length > 0 && <span className="inline-flex items-center gap-2"><i className="size-2 rounded-full bg-blue-200"/>Receita</span>}</div>
    </div></div>
  </section>;
}

function DemographicCard() {
  const countries = [['🇺🇸', 'Estados Unidos', '2.379 clientes', '40,99%'], ['🇫🇷', 'França', '589 clientes', '59,01%'], ['🇾🇪', 'Iêmen', '412 clientes', '32,40%']];
  return <section className="h-full rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
    <SectionTitle title="Demografia" subtitle="Clientes por país" />
    <div className="my-6 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 px-3 py-5 dark:border-gray-800 dark:bg-gray-900">
      <svg viewBox="0 0 600 250" className="mx-auto h-48 w-full" role="img" aria-label="Mapa mundial demonstrativo">
        <g fill="currentColor" className="text-gray-300 dark:text-gray-700">
          <path d="m45 61 24-16 38 6 20 17-7 20-20 5-9 18-18-3-10-17-21-4-7-16Zm56 55 23 8 18 28-8 34-16 23-12-29-17-20 2-28Zm96-107 18 5 5 14-17 9-10-11Zm25 37 32-13 28 6 11 17-13 18-26 5-12 18-20-1-12 13-21-11-11-23 9-18 17-5Zm10 63 25 4 19 16 1 31-18 24-17-12-12-28Zm59-95 40-8 40 6 15 17-13 17-38 5-16 12-27-6-21-20Zm49 67 24-5 12 16-8 17-21 4-13-14Zm61-29 39-14 42 10 19 25-16 19-39 3-19 20-26-10-20-22 5-17Zm32 68 25-2 19 18-4 36-21 10-15-26-15-19Z"/>
        </g>
        {[[126, 92], [295, 102], [310, 70], [476, 153]].map(([x, y]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="8" fill="#3b82f6" opacity=".15"/><circle cx={x} cy={y} r="4" fill="#3b82f6" stroke="white" strokeWidth="2"/></g>)}
      </svg>
    </div>
    <div className="flex flex-col gap-4">{countries.map(([flag, name, count, percent]) => <div key={name} className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center overflow-hidden rounded-lg bg-gray-100 text-lg dark:bg-gray-800">{flag}</span><div><p className="text-sm font-semibold text-gray-800 dark:text-white/90">{name}</p><span className="text-xs text-gray-500 dark:text-gray-400">{count}</span></div></div><span className="text-sm font-medium text-gray-700 dark:text-gray-300">{percent}</span></div>)}</div>
  </section>;
}

function RecentOrdersCard() {
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'warning' | 'error'>('all');
  const visibleOrders = orders.filter((order) => statusFilter === 'all' || order.tone === statusFilter);
  return <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pt-4 pb-3 sm:px-6 dark:border-gray-800 dark:bg-white/[0.03]">
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">Pedidos recentes</h2><div className="flex items-center gap-3"><div className="relative"><button type="button" onClick={() => setFilterOpen((open) => !open)} aria-expanded={filterOpen} className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5">☷ Filtrar</button>{filterOpen && <div className="absolute right-0 top-11 z-20 w-40 rounded-lg border border-gray-200 bg-white p-1 shadow-theme-lg dark:border-gray-700 dark:bg-gray-900">{([['all', 'Todos'], ['success', 'Entregues'], ['warning', 'Pendentes'], ['error', 'Cancelados']] as const).map(([key, label]) => <button key={key} type="button" onClick={() => { setStatusFilter(key); setFilterOpen(false); }} className={`block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-white/5 ${statusFilter === key ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>{label}</button>)}</div>}</div><button type="button" onClick={() => setStatusFilter('all')} className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5">Ver tudo</button></div></div>
    <div className="max-w-full overflow-x-auto"><table className="w-full min-w-[600px] border-collapse text-left"><thead className="border-y border-gray-100 text-xs font-medium text-gray-500 dark:border-gray-800 dark:text-gray-400"><tr><th className="py-3 pr-4">Produto</th><th className="py-3 pr-4">Categoria</th><th className="py-3 pr-4">Preço</th><th className="py-3">Status</th></tr></thead><tbody className="divide-y divide-gray-100 dark:divide-gray-800">{visibleOrders.map((order) => <tr key={order.name} className="text-sm"><td className="py-3 pr-4"><div className="flex items-center gap-3"><ProductThumbnail type={order.icon}/><span><span className="block font-medium text-gray-800 dark:text-white/90">{order.name}</span><span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">{order.variants}</span></span></div></td><td className="py-3 pr-4 text-gray-500 dark:text-gray-400">{order.category}</td><td className="py-3 pr-4 font-medium text-gray-700 dark:text-gray-300">{order.price}</td><td className="py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${order.tone === 'success' ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' : order.tone === 'warning' ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'}`}>{order.status}</span></td></tr>)}</tbody></table>{visibleOrders.length === 0 && <p className="py-8 text-center text-sm text-gray-500">Nenhum pedido para esse filtro.</p>}</div>
  </section>;
}

export function DashboardOverview() {
  return <div className="grid grid-cols-12 gap-4 md:gap-6">
    <div className="col-span-12 space-y-6 xl:col-span-7"><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6"><MetricCard icon={<MetricIcon type="users"/>} title="Clientes" value="3.782" change="11,01%"/><MetricCard icon={<MetricIcon type="box"/>} title="Pedidos" value="5.359" change="9,05%" down/></div><MonthlySalesCard/></div>
    <div className="col-span-12 xl:col-span-5"><MonthlyTargetCard/></div>
    <div className="col-span-12"><StatisticsCard/></div>
    <div className="col-span-12 xl:col-span-5"><DemographicCard/></div>
    <div className="col-span-12 xl:col-span-7"><RecentOrdersCard/></div>
  </div>;
}
