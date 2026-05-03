import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, Bitcoin } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useStore } from '../store/useStore';

const formatTRY = (n: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(n);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-[#2A2A2A] border border-[#333] rounded-lg px-3 py-2 text-xs">
        <p className="text-gray-400 mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name}: {formatTRY(p.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { transactions, cryptoAssets } = useStore();

  const totals = useMemo(() => {
    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount), 0);
    const totalExpense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount), 0);
    const totalCryptoValue = cryptoAssets.reduce(
      (s, a) => s + Number(a.amount) * Number(a.buy_price_try),
      0
    );
    const netWorth = totalIncome + totalCryptoValue - totalExpense;
    return { totalIncome, totalExpense, totalCryptoValue, netWorth };
  }, [transactions, cryptoAssets]);

  const monthlyData = useMemo(() => {
    const months: Record<string, { income: number; expense: number }> = {};
    transactions.forEach((t) => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!months[key]) months[key] = { income: 0, expense: 0 };
      if (t.type === 'income') months[key].income += Number(t.amount);
      else months[key].expense += Number(t.amount);
    });
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([key, val]) => ({
        name: key.slice(5) + '/' + key.slice(2, 4),
        Gelir: val.income,
        Gider: val.expense,
      }));
  }, [transactions]);

  const assetBreakdown = useMemo(() => {
    const fiatBalance = totals.totalIncome - totals.totalExpense;
    const data = [];
    if (fiatBalance > 0) data.push({ name: 'Fiat', value: fiatBalance, color: '#22C55E' });
    if (totals.totalCryptoValue > 0) data.push({ name: 'Kripto', value: totals.totalCryptoValue, color: '#DC2626' });
    return data;
  }, [totals]);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };
  const item = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="px-4 space-y-4">
      {/* Net Worth Card */}
      <motion.div variants={item} className="bg-gradient-to-br from-[#1E1E1E] to-[#1A1A1A] rounded-2xl p-5 border border-[#2A2A2A]">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Toplam Net Varlık</p>
        <p className="text-3xl font-bold text-white tracking-tight">{formatTRY(totals.netWorth)}</p>
        <div className="flex gap-4 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <div>
              <p className="text-[10px] text-gray-500">Toplam Gelir</p>
              <p className="text-sm font-semibold text-emerald-400">{formatTRY(totals.totalIncome)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-red-500/10 flex items-center justify-center">
              <TrendingDown className="w-3.5 h-3.5 text-red-500" />
            </div>
            <div>
              <p className="text-[10px] text-gray-500">Toplam Gider</p>
              <p className="text-sm font-semibold text-red-400">{formatTRY(totals.totalExpense)}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div variants={item} className="grid grid-cols-2 gap-3">
        <div className="bg-[#1E1E1E] rounded-xl p-4 border border-[#2A2A2A]">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-emerald-500" />
            <span className="text-xs text-gray-500">Fiat Bakiye</span>
          </div>
          <p className="text-lg font-bold text-white">{formatTRY(totals.totalIncome - totals.totalExpense)}</p>
        </div>
        <div className="bg-[#1E1E1E] rounded-xl p-4 border border-[#2A2A2A]">
          <div className="flex items-center gap-2 mb-2">
            <Bitcoin className="w-4 h-4 text-[#DC2626]" />
            <span className="text-xs text-gray-500">Kripto Değer</span>
          </div>
          <p className="text-lg font-bold text-white">{formatTRY(totals.totalCryptoValue)}</p>
        </div>
      </motion.div>

      {/* Income vs Expense Chart */}
      {monthlyData.length > 0 && (
        <motion.div variants={item} className="bg-[#1E1E1E] rounded-2xl p-4 border border-[#2A2A2A]">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Gelir vs Gider</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
              <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Gelir" fill="#22C55E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Gider" fill="#DC2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Asset Breakdown Donut */}
      {assetBreakdown.length > 0 && (
        <motion.div variants={item} className="bg-[#1E1E1E] rounded-2xl p-4 border border-[#2A2A2A]">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Varlık Dağılımı</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={160}>
              <PieChart>
                <Pie
                  data={assetBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {assetBreakdown.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatTRY(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {assetBreakdown.map((a) => (
                <div key={a.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: a.color }} />
                  <div>
                    <p className="text-xs text-gray-400">{a.name}</p>
                    <p className="text-sm font-semibold text-white">{formatTRY(a.value)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {transactions.length === 0 && cryptoAssets.length === 0 && (
        <motion.div variants={item} className="text-center py-12 text-gray-500">
          <Wallet className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Henüz veri yok. İşlem veya kripto ekleyin.</p>
        </motion.div>
      )}
    </motion.div>
  );
}
