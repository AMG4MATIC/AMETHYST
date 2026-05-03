import { motion } from 'framer-motion';
import { Tags, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Categories() {
  const { categories, deleteCategory } = useStore();

  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.04 } },
  };
  const item = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0 },
  };

  const CategoryItem = ({ cat }: { cat: typeof categories[0] }) => (
    <motion.div
      variants={item}
      className="bg-[#1E1E1E] rounded-xl p-4 border border-[#2A2A2A] flex items-center justify-between group"
    >
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
          cat.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'
        }`}>
          {cat.type === 'income' ? (
            <ArrowUpCircle className="w-4 h-4 text-emerald-500" />
          ) : (
            <ArrowDownCircle className="w-4 h-4 text-red-500" />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-white">{cat.name}</p>
          <p className="text-[10px] text-gray-500">
            {cat.type === 'income' ? 'Gelir' : 'Gider'}
            {cat.is_default && ' - Varsayılan'}
          </p>
        </div>
      </div>
      <button
        onClick={() => deleteCategory(cat.id)}
        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-all"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </motion.div>
  );

  return (
    <div className="px-4">
      <div className="flex items-center gap-2 mb-5">
        <Tags className="w-5 h-5 text-[#DC2626]" />
        <h2 className="text-xl font-bold">Kategoriler</h2>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Tags className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Henüz kategori yok.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {expenseCategories.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Gider Kategorileri</h3>
              <motion.div variants={container} initial="hidden" animate="show" className="space-y-2">
                {expenseCategories.map((cat) => (
                  <CategoryItem key={cat.id} cat={cat} />
                ))}
              </motion.div>
            </div>
          )}

          {incomeCategories.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Gelir Kategorileri</h3>
              <motion.div variants={container} initial="hidden" animate="show" className="space-y-2">
                {incomeCategories.map((cat) => (
                  <CategoryItem key={cat.id} cat={cat} />
                ))}
              </motion.div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
