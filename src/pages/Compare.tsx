import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useUserPreferences } from '../context/UserPreferencesContext';
import { GitCompare, X, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useCart } from '../context/CartContext';
import { mockPerfumes } from '../data/mockData';
import SEOHead from '../components/SEOHead';
import { useTranslation } from '../context/TranslationContext';

export default function Compare() {
  const { t, language } = useTranslation();
  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const { compareList, toggleCompare, clearCompare } = useUserPreferences();
  const { addToCart } = useCart();
  const [perfumes, setPerfumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComparePerfumes = async () => {
      if (compareList.length === 0) {
        setPerfumes([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const snapshot = await getDocs(collection(db, 'perfumes'));
        const allPerfumes = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
        
        // If snapshot is empty, use mock data for demonstration
        if (allPerfumes.length === 0) {
           const mockData = mockPerfumes;
          setPerfumes(mockData.filter(p => compareList.includes(p.id)));
        } else {
          setPerfumes(allPerfumes.filter(p => compareList.includes(p.id)));
        }
      } catch (error) {
        console.error("Error fetching compare list:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchComparePerfumes();
  }, [compareList]);

  return (
    <div className="min-h-screen bg-surface py-12 px-4" dir={dir}>
      <SEOHead title={t("مقارنة عطور أورا المستوحاة بالأسعار")} description={t("قارن عطور أورا المستوحاة جنبًا إلى جنب: النوتات والفئة والسعر، وسعر العطر الأصلي في مصر بمصدره. رائحة من نفس العائلة، ليست مطابقة للأصلي. أسعار أورا من 85 إلى 150 جنيهًا.")} keywords={t("مقارنة عطور, مقارنة العطور, عطور مستوحاة, بدائل العطور, Aura Perfumes")} ogUrl="/compare" />
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
              <GitCompare className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-serif font-bold text-primary">{t('مقارنة العطور')}</h1>
              <p className="text-on-surface-variant">{t('قارن بين عطورك المفضلة لاختيار الأنسب لك')}</p>
            </div>
          </div>
          {compareList.length > 0 && (
            <button 
              onClick={clearCompare}
              className="flex items-center gap-2 text-red-600 hover:text-red-800 font-medium"
            >
              <Trash2 className="h-5 w-5" />
              {t('مسح القائمة')}
            </button>
          )}
        </div>

        {/* Sourced price comparison: every number here comes from the men's 2026 guide, with its source and check date */}
        <div className="mb-10 overflow-x-auto rounded-2xl border border-primary/15 bg-surface-container-low/40">
          <table className="w-full text-sm text-right">
            <caption className="p-4 text-base font-serif text-primary text-right">سعر عطور Aura مقابل سعر العطر الأصلي في مصر</caption>
            <thead>
              <tr className="text-on-surface-variant">
                <th scope="col" className="p-3 font-semibold">العطر</th>
                <th scope="col" className="p-3 font-semibold">سعر Aura</th>
                <th scope="col" className="p-3 font-semibold">مستوحى من</th>
                <th scope="col" className="p-3 font-semibold">سعر الأصل في مصر</th>
                <th scope="col" className="p-3 font-semibold">المصدر وتاريخ التحقق</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-primary/10">
                <th scope="row" className="p-3 font-medium">Aura Noir</th>
                <td className="p-3">120 ج.م</td>
                <td className="p-3">Creed Aventus</td>
                <td className="p-3">28,850 ج.م لـ100 مل</td>
                <td className="p-3 text-on-surface-variant">رامفا بيوتي — 12 ديسمبر 2026</td>
              </tr>
              <tr className="border-t border-primary/10">
                <th scope="row" className="p-3 font-medium">Aura Bleu</th>
                <td className="p-3">110 ج.م</td>
                <td className="p-3">Bleu de Chanel EDP</td>
                <td className="p-3">12,975 ج.م لـ EDP 100 مل، و15,937 ج.م لـ Parfum 100 مل</td>
                <td className="p-3 text-on-surface-variant">دليل أسعار رامفا — 7 ديسمبر 2026</td>
              </tr>
              <tr className="border-t border-primary/10">
                <th scope="row" className="p-3 font-medium">Aura Oud</th>
                <td className="p-3">150 ج.م</td>
                <td className="p-3">Tom Ford Oud Wood</td>
                <td className="p-3">17,305 إلى 23,845 ج.م لـ100 مل</td>
                <td className="p-3 text-on-surface-variant">سويت كير 17,305، صيدلية مي 21,855، بلوم فارماسي 23,845 — 9 ديسمبر 2026</td>
              </tr>
              <tr className="border-t border-primary/10">
                <th scope="row" className="p-3 font-medium">Aura Gold</th>
                <td className="p-3">130 ج.م</td>
                <td className="p-3">Amouage Reflection Man</td>
                <td className="p-3">20,790 ج.م لـ100 مل (قبل التخفيض 23,100)</td>
                <td className="p-3 text-on-surface-variant">رامفا — 9 ديسمبر 2026</td>
              </tr>
              <tr className="border-t border-primary/10">
                <th scope="row" className="p-3 font-medium">Aura Rose</th>
                <td className="p-3">95 ج.م</td>
                <td className="p-3">Baccarat Rouge 540</td>
                <td className="p-3">37,500 ج.م لإكستريت 70 مل، و26,877 ج.م في صيدلية مي</td>
                <td className="p-3 text-on-surface-variant">رامفا وصيدلية مي — 12 ديسمبر 2026</td>
              </tr>
              <tr className="border-t border-primary/10">
                <th scope="row" className="p-3 font-medium">Aura Blanc</th>
                <td className="p-3">85 ج.م</td>
                <td className="p-3">Chanel No. 5</td>
                <td className="p-3">12,430 ج.م لـ100 مل</td>
                <td className="p-3 text-on-surface-variant">رامفا بيوتي — 12 ديسمبر 2026</td>
              </tr>
            </tbody>
          </table>
          <p className="px-4 pb-4 text-xs text-on-surface-variant leading-relaxed">
            أسعار Aura من كتالوج المتجر في 9 ديسمبر 2026. الأسعار تتغير، وسعر صفحة المنتج وقت الطلب هو المرجع النهائي. عطور Aura مستوحاة من عطور عالمية معروفة وليست نسخاً مطابقة لها.
          </p>
        </div>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : perfumes.length > 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className={`w-full ${language === 'ar' ? 'text-right' : 'text-left'} border-collapse`}>
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="p-6 border-b border-gray-100 min-w-[200px] text-gray-500 font-medium">{t('المواصفات')}</th>
                    {perfumes.map(perfume => (
                      <th key={perfume.id} className="p-6 border-b border-gray-100 min-w-[250px] relative">
                        <button 
                          title={t('إزالة من المقارنة')}
                          onClick={() => toggleCompare(perfume.id)}
                          className={`absolute top-4 ${language === 'ar' ? 'right-4' : 'left-4'} p-1 rounded-full bg-gray-100 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <div className="flex flex-col items-center text-center">
                          <img 
                            src={perfume.imageUrl} 
                            alt={`عطر ${perfume.name}`} 
                            className="w-32 h-32 object-cover rounded-xl mb-4 shadow-sm"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                          />
                          <h3 className="font-serif text-lg font-bold text-gray-900">{perfume.name}</h3>
                          <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider mb-2">
                            {t(perfume.category === 'men' ? 'عطور رجالية' : perfume.category === 'women' ? 'عطور نسائية' : 'عطور للجنسين')}
                          </p>
                          <div className="text-xl font-bold text-gray-900 mb-4">{perfume.price} {t('ج.م')}</div>
                          <button 
                            onClick={() => addToCart(perfume)}
                            className="w-full py-2 bg-gray-900 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-indigo-600 transition-colors"
                          >
                            <ShoppingCart className="h-4 w-4" />
                            {t('أضف للسلة')}
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-6 border-b border-gray-50 font-bold text-gray-900 bg-gray-50/30">{t('مستوحى من')}</td>
                    {perfumes.map(p => (
                      <td key={p.id} className="p-6 border-b border-gray-50 text-gray-600">{p.inspiredBy}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-6 border-b border-gray-50 font-bold text-gray-900 bg-gray-50/30">{t('النوتات العليا')}</td>
                    {perfumes.map(p => (
                      <td key={p.id} className="p-6 border-b border-gray-50 text-gray-600 text-sm leading-relaxed">{p.notes?.top ? t(p.notes.top) : '-'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-6 border-b border-gray-50 font-bold text-gray-900 bg-gray-50/30">{t('النوتات الوسطى')}</td>
                    {perfumes.map(p => (
                      <td key={p.id} className="p-6 border-b border-gray-50 text-gray-600 text-sm leading-relaxed">{p.notes?.middle ? t(p.notes.middle) : '-'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-6 border-b border-gray-50 font-bold text-gray-900 bg-gray-50/30">{t('النوتات القاعدية')}</td>
                    {perfumes.map(p => (
                      <td key={p.id} className="p-6 border-b border-gray-50 text-gray-600 text-sm leading-relaxed">{p.notes?.base ? t(p.notes.base) : '-'}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200"
          >
            <GitCompare className="h-16 w-16 text-gray-200 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">{t('قائمة المقارنة فارغة')}</h2>
            <p className="text-gray-500 mb-8">{t('أضف عطوراً من المتجر لتبدأ المقارنة بينهم')}</p>
            <Link 
              to="/shop/all" 
              className="inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-600 transition-colors"
            >
              {t('تسوق الآن')}
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
