import React, { useState, useEffect } from 'react';
import { X, ShoppingCart, AlertCircle, Heart, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { Link, useNavigate } from 'react-router-dom';
import { useUserPreferences } from '../context/UserPreferencesContext';
import { generateProductSlug } from '../utils/slugUtils';
import { motion, AnimatePresence } from 'motion/react';

interface QuickViewModalProps {
  perfume: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickViewModal({ perfume, isOpen, onClose }: QuickViewModalProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { settings, formatPrice } = useStoreSettings();
  const { toggleWishlist, isInWishlist } = useUserPreferences();
  const navigate = useNavigate();

  const [selectedSize, setSelectedSize] = useState<string>(() => {
    return perfume?.sizes?.[0] || '100ml';
  });
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!perfume) return null;

  const isOutOfStock = perfume.stock !== undefined && perfume.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast('هذا العطر غير متوفر حالياً بالمخزون', 'error');
      return;
    }
    addToCart({
      id: perfume.id,
      name: perfume.name,
      price: perfume.price,
      quantity,
      size: selectedSize,
      imageUrl: perfume.imageUrl || perfume.images?.[0],
      stock: perfume.stock,
    });
    toast(`تمت إضافة "${perfume.name}" إلى السلة 🛍️`, 'success', {
      label: 'عرض السلة',
      onClick: () => {
        onClose();
        navigate('/cart');
      },
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={perfume.name}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden relative flex flex-col md:flex-row border border-outline-variant/10"
            dir="rtl"
          >
            <button
              title="إغلاق النافذة"
              aria-label="إغلاق النافذة"
              onClick={onClose}
              className="absolute top-4 left-4 z-10 p-2 bg-white/90 backdrop-blur-md rounded-full text-slate-600 hover:text-slate-900 shadow-md transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="md:w-1/2 h-64 md:h-auto bg-surface-container-low">
              {perfume.imageUrl || perfume.images?.[0] ? (
                <img
                  src={perfume.imageUrl || perfume.images?.[0]}
                  alt={perfume.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full" aria-hidden="true" />
              )}
            </div>

            <div className="md:w-1/2 p-8 flex flex-col justify-center text-right">
              <div className="mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-tertiary bg-tertiary-fixed/20 px-3 py-1 rounded-full">
                  {perfume.category === 'men' ? 'رجالي' : perfume.category === 'women' ? 'نسائي' : 'للجنسين'}
                </span>
              </div>
              <h2 className="text-2xl font-serif font-bold text-primary mb-1">{perfume.name}</h2>
              <p className="text-xs text-on-surface/50 mb-4">مستوحى من: {perfume.inspiredBy}</p>
              
              <div className="text-2xl font-bold font-mono text-tertiary mb-4">
                {formatPrice(perfume.price)}
              </div>

              {perfume.sizes && perfume.sizes.length > 0 && (
                <div className="mb-4">
                  <span className="block text-xs font-bold text-slate-500 mb-2">الحجم:</span>
                  <div className="flex gap-2">
                    {perfume.sizes.map((s: string) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSize(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          selectedSize === s
                            ? 'bg-primary text-white border-primary'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-primary/40'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(perfume.notes?.top || perfume.notes?.heart || perfume.notes?.base) && (
                <div className="text-xs text-slate-600 mb-4 bg-slate-50 p-3 rounded-xl space-y-1">
                  {perfume.notes?.top && <p><span className="font-bold text-primary">الافتتاحية: </span>{perfume.notes.top}</p>}
                  {perfume.notes?.heart && <p><span className="font-bold text-primary">القلب: </span>{perfume.notes.heart}</p>}
                  {perfume.notes?.base && <p><span className="font-bold text-primary">القاعدة: </span>{perfume.notes.base}</p>}
                </div>
              )}

              {/* Quantity stepper */}
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xs font-bold text-slate-500">الكمية:</span>
                <button type="button" aria-label="تقليل الكمية" onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-11 h-11 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"><Minus className="h-4 w-4" /></button>
                <span className="font-mono font-bold" aria-live="polite">{quantity}</span>
                <button type="button" aria-label="زيادة الكمية" onClick={() => setQuantity(q => q + 1)} className="w-11 h-11 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"><Plus className="h-4 w-4" /></button>
                <button
                  type="button"
                  aria-pressed={isInWishlist(perfume.id)}
                  aria-label={isInWishlist(perfume.id) ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
                  onClick={() => toggleWishlist(perfume.id)}
                  className="w-11 h-11 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer ms-auto"
                >
                  <Heart className={`h-4 w-4 ${isInWishlist(perfume.id) ? 'fill-current text-red-500' : ''}`} />
                </button>
              </div>

              {/* Delivery / returns facts (verified; returns with conditions) */}
              <p className="text-[11px] leading-relaxed text-slate-500 mb-4">
                التوصيل: {settings.deliveryTimeText || '2-5 أيام عمل'} · الإرجاع خلال 14 يوم من الاستلام، بشرط أن يكون المنتج غير مستخدم وبالتغليف الكامل، مع فاتورة الشراء أو إثبات الشراء.
              </p>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className={`w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : 'bg-primary text-white hover:opacity-95 shadow-primary/20'
                }`}
              >
                {isOutOfStock ? (
                  <>
                    <AlertCircle className="h-4 w-4" />
                    نفذ من المخزون
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    إضافة إلى السلة
                  </>
                )}
              </button>
              <Link
                to={`/perfume/${generateProductSlug(perfume.name, perfume.id)}`}
                onClick={onClose}
                className="mt-3 text-center text-xs font-bold text-primary underline underline-offset-4"
              >
                عرض التفاصيل الكاملة
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
