import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bitcoin, Plus, X, Trash2, Coins } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';

const formatTRY = (n: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(n);

const CRYPTO_SYMBOLS = ['BTC', 'USDT', 'ETH', 'MNT', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'AVAX'];

export default function CryptoPortfolio() {
  const { cryptoAssets, addCryptoAsset, deleteCryptoAsset } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [symbol, setSymbol] = useState('USDT');
  const [customSymbol, setCustomSymbol] = useState('');
  const [useCustomSymbol, setUseCustomSymbol] = useState(false);
  const [amount, setAmount] = useState('');
  const [buyPrice, setBuyPrice] = useState('');

  const totalValue = cryptoAssets.reduce(
    (s, a) => s + Number(a.amount) * Number(a.buy_price_try),
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;

    const finalSymbol = useCustomSymbol ? customSymbol.trim().toUpperCase() : symbol;

    await addCryptoAsset(data.user.id, {
      symbol: finalSymbol,
      amount: parseFloat(amount),
      buy_price_try: parseFloat(buyPrice),
    });

    setShowModal(false);
    setAmount('');
    setBuyPrice('');
    setCustomSymbol('');
    setUseCustomSymbol(false);
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };
  const item = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="px-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bitcoin className="w-5 h-5 text-[#DC2626]" />
          <h2 className="text-xl font-bold">Kripto Portföy</h2>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[#DC2626] hover:bg-[#B91C1C] text-white p-2.5 rounded-xl shadow-lg shadow-[#DC2626]/20 transition-all"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Total Value */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[#1E1E1E] to-[#1A1A1A] rounded-2xl p-5 border border-[#2A2A2A] mb-4"
      >
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Toplam Kripto Değeri</p>
        <p className="text-2xl font-bold text-white">{formatTRY(totalValue)}</p>
      </motion.div>

      {cryptoAssets.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Coins className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Henüz kripto varlık yok. Eklemek için + butonuna dokunun.</p>
        </div>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-2">
          {cryptoAssets.map((asset) => {
            const value = Number(asset.amount) * Number(asset.buy_price_try);
            return (
              <motion.div
                key={asset.id}
                variants={item}
                className="bg-[#1E1E1E] rounded-xl p-4 border border-[#2A2A2A] group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#DC2626]/10 flex items-center justify-center">
                      <span className="text-xs font-bold text-[#DC2626]">{asset.symbol.slice(0, 3)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{asset.symbol}</p>
                      <p className="text-xs text-gray-500">
                        Miktar: {Number(asset.amount).toLocaleString('tr-TR', { maximumFractionDigits: 8 })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="text-sm font-bold text-white">{formatTRY(value)}</p>
                      <p className="text-[10px] text-gray-500">Alış: {formatTRY(Number(asset.buy_price_try))}</p>
                    </div>
                    <button
                      onClick={() => deleteCryptoAsset(asset.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Add Crypto Modal */}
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
              className="fixed bottom-0 left-0 right-0 bg-[#1E1E1E] rounded-t-3xl p-6 z-50 border-t border-[#2A2A2A]"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold">Kripto Ekle</h3>
                <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-[#2A2A2A] text-gray-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Symbol */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Varlık</label>
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => setUseCustomSymbol(false)}
                      className={`text-xs px-3 py-1 rounded-lg transition-all ${
                        !useCustomSymbol ? 'bg-[#DC2626] text-white' : 'bg-[#121212] text-gray-400'
                      }`}
                    >
                      Seç
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseCustomSymbol(true)}
                      className={`text-xs px-3 py-1 rounded-lg transition-all ${
                        useCustomSymbol ? 'bg-[#DC2626] text-white' : 'bg-[#121212] text-gray-400'
                      }`}
                    >
                      Özel Sembol
                    </button>
                  </div>
                  {useCustomSymbol ? (
                    <input
                      type="text"
                      value={customSymbol}
                      onChange={(e) => setCustomSymbol(e.target.value.toUpperCase())}
                      className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all"
                      placeholder="BTC, ETH, vb."
                      required
                    />
                  ) : (
                    <select
                      value={symbol}
                      onChange={(e) => setSymbol(e.target.value)}
                      className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all appearance-none"
                    >
                      {CRYPTO_SYMBOLS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Miktar</label>
                  <input
                    type="number"
                    step="any"
                    min="0.00000001"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all"
                    placeholder="0.00"
                    required
                  />
                </div>

                {/* Buy Price */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Alış Fiyatı (₺)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]/50 transition-all"
                    placeholder="0.00"
                    required
                  />
                </div>

                {/* Preview */}
                {amount && buyPrice && (
                  <div className="bg-[#121212] rounded-xl p-3 border border-[#333]">
                    <p className="text-xs text-gray-500">Toplam Değer</p>
                    <p className="text-lg font-bold text-white">
                      {formatTRY(parseFloat(amount) * parseFloat(buyPrice))}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#DC2626] hover:bg-[#B91C1C] text-white font-medium py-3 rounded-xl text-sm transition-all shadow-lg shadow-[#DC2626]/20"
                >
                  Varlık Ekle
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
