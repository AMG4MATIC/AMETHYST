import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';

const formatTRY = (n: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(n);

export default function Transactions() {
  const { transactions, categories, addTransaction, deleteTransaction } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;

    let catId = categoryId;
    if (useCustom && customCategory.trim()) {
      const { addCategory } = useStore.getState();
      await addCategory(data.user.id, customCategory.trim(), type);
      const cats = useStore.getState().categories;
      const newCat = cats.find((c) => c.name === customCategory.trim() && c.type === type);
      catId = newCat?.id || '';
    }

    await addTransaction(data.user.id, {
      type,
      amount: parseFloat(amount),
      category_id: catId || null,
      description,
      date,
    });

    setShowModal(false);
    setAmount('');
    setCategoryId('');
    setCustomCategory('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setUseCustom(false);
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.04 } },
  };
  const item = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0 },
  };

  return (
    <div className="px-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">İşlemler</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[#DC2626] hover:bg-[#B91C1C] text-white p-2.5 rounded-xl shadow-lg shadow-[#DC2626]/20 transition-all"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <ArrowUpCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Henüz işlem yok. Eklemek için + butonuna dokunun.</p>
        </div>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-2">
          {transactions.map((t) => (
            <motion.div
              key={t.id}
              variants={item}
              className="bg-[#1E1E1E] rounded-xl p-4 border border-[#2A2A2A] flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  t.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'
                }`}>
                  {t.type === 'income' ? (
                    <ArrowUpCircle className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <ArrowDownCircle className="w-5 h-5 text-red-500" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    {t.categories?.name || (t.type === 'income' ? 'Gelir' : 'Gider')}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(t.date).toLocaleDateString('tr-TR')}
                    {t.description && ` - ${t.description}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${
                  t.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {t.type === 'income' ? '+' : '-'}{formatTRY(Number(t.amount))}
                </span>
                <button
                  onClick={() => deleteTransaction(t.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setShowModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-[#1E1E1E] rounded-t-3xl p-6 z-50 border-t border-[#2A2A2A] max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold">Yeni İşlem</h3>
                <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-[#2A2A2A] text-gray-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Type Toggle */}
                <div className="flex bg-[#121212] rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => { setType('income'); setCategoryId(''); }}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      type === 'income' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-400'
                    }`}
                  >
                    Gelir
                  </button>
                  <button
                    type="button"
                    onClick={() => { setType('expense'); setCategoryId(''); }}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      type === 'expense' ? 'bg-red-600 text-white shadow-lg' : 'text-gray-400'
                    }`}
                  >
                    Gider
                  </button>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Tutar (₺)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all"
                    placeholder="0.00"
                    required
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Kategori</label>
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => setUseCustom(false)}
                      className={`text-xs px-3 py-1 rounded-lg transition-all ${
                        !useCustom ? 'bg-[#DC2626] text-white' : 'bg-[#121212] text-gray-400'
                      }`}
                    >
                      Mevcut
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseCustom(true)}
                      className={`text-xs px-3 py-1 rounded-lg transition-all ${
                        useCustom ? 'bg-[#DC2626] text-white' : 'bg-[#121212] text-gray-400'
                      }`}
                    >
                      Özel Kategori
                    </button>
                  </div>
                  {useCustom ? (
                    <input
                      type="text"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all"
                      placeholder="Kategori adı yazın..."
                      required
                    />
                  ) : (
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all appearance-none"
                    >
                      <option value="">Kategori seçin</option>
                      {filteredCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Açıklama</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all"
                    placeholder="Opsiyonel not..."
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Tarih</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#DC2626] hover:bg-[#B91C1C] text-white font-medium py-3 rounded-xl text-sm transition-all shadow-lg shadow-[#DC2626]/20"
                >
                  İşlem Ekle
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
