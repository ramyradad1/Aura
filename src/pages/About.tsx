import SEOHead from '../components/SEOHead';
import { Link } from 'react-router-dom';
import { Sparkles, CheckCircle, Shield, ThumbsUp } from 'lucide-react';
import { useTranslation } from '../context/TranslationContext';

export default function About() {
  const { t, language } = useTranslation();
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <div className="max-w-4xl mx-auto px-4 py-16" dir={dir}>
      <SEOHead
        title={t("من نحن: عطور أورا المستوحاة في مصر من 85 جنيهًا")}
        description={t("أورا للعطور: 6 عطور مستوحاة من عطور عالمية مشهورة من 85 إلى 150 جنيهًا، رائحة من نفس العائلة وليست مطابقة للأصلي. دفع عند الاستلام وتوصيل 2-5 أيام عمل في مصر.")}
        keywords={t("من نحن أورا للعطور, جودة العطور, عطور مستوحاة")}
        ogUrl="/about"
        canonicalUrl="/about"
      />
      <div className="text-center mb-16">
        <Sparkles className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
        <h1 className="text-4xl font-serif font-bold text-gray-900 mb-4">{t('أورا للعطور')}</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          {t('نحن نقدم عطوراً مستوحاة من عطور عالمية مشهورة.')}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="text-center p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-lg mb-2">{t('عطور مستوحاة')}</h3>
          <p className="text-gray-600 text-sm">{t('كل عطورنا مستوحاة من عطور عالمية مشهورة، برائحة من نفس العائلة — ليست مطابقة للأصلي.')}</p>
        </div>
        <div className="text-center p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ThumbsUp className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-lg mb-2">{t('التوصيل والدفع')}</h3>
          <p className="text-gray-600 text-sm">{t('الدفع عند الاستلام، ورسوم الشحن 90 جنيه، والتوصيل خلال 2–5 أيام عمل.')}</p>
        </div>
        <div className="text-center p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-lg mb-2">{t('الاسترجاع')}</h3>
          <p className="text-gray-600 text-sm">{t('يمكنك إرجاع المنتجات خلال 14 يوماً من استلام الطلب، بشرط أن تكون غير مفتوحة وفي غلافها الأصلي مع الفاتورة أو إثبات الشراء.')}</p>
        </div>
      </div>

      <div className="text-center">
        <Link to="/contact" className="text-indigo-600 font-medium hover:underline">
          {t('لأي استفسار، تواصل معنا عبر صفحة اتصل بنا.')}
        </Link>
      </div>
    </div>
  );
}
