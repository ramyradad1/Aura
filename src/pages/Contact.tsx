import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { MessageCircle, Truck, Banknote } from 'lucide-react';
import { useTranslation } from '../context/TranslationContext';
import { useStoreSettings } from '../context/StoreSettingsContext';

export default function Contact() {
  const { t, language } = useTranslation();
  const { settings, whatsappLink } = useStoreSettings();
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <div className="max-w-3xl mx-auto px-4 py-16" dir={dir}>
      <SEOHead
        title={t("اتصل بنا")}
        description={t("تواصل مع خدمة عملاء أورا للعطور عبر واتساب لأي استفسار أو لتأكيد طلبك.")}
        keywords={t("اتصل بنا, خدمة عملاء أورا للعطور, واتساب أورا")}
        ogUrl="/contact"
        canonicalUrl="/contact"
      />
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif font-bold text-gray-900 mb-4">{t('اتصل بنا')}</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          {t('نحن هنا لمساعدتك. تواصل معنا لأي استفسار أو مساعدة تحتاجها.')}
        </p>
      </div>

      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center shrink-0">
            <MessageCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg">{t('واتساب')}</h2>
            <p className="text-gray-600">{t('قناة التواصل الوحيدة هي واتساب.')}</p>
            <a
              href={whatsappLink(
                language === 'ar'
                  ? 'مرحباً أورا للعطور، أريد تأكيد طلب / الاستفسار عن حالة طلبي. اسم العطر: ... المقاس: ...'
                  : 'Hi Aura Perfumes, I want to confirm an order / ask about my order status. Perfume: ... Size: ...'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-700 font-medium"
              dir="ltr"
            >
              +{settings.whatsappNumber}
            </a>
            <p className="text-gray-600 mt-2">{t('لتأكيد طلبك، راسلنا على واتساب واذكر اسم العطر والمقاس المطلوب.')}</p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shrink-0">
            <Banknote className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg">{t('الدفع')}</h2>
            <p className="text-gray-600">{t('الدفع عند الاستلام. الدفع الإلكتروني غير متاح. يتم تأكيد الطلبات عن طريق واتساب.')}</p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shrink-0">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg">{t('الشحن والتوصيل')}</h2>
            <p className="text-gray-600">
              {t('رسوم الشحن')}: {settings.shippingFee} {settings.currency}
            </p>
            <p className="text-gray-600">{t('مدة التوصيل')}: {settings.deliveryTimeText}</p>
          </div>
        </div>
      </div>

      <div className="mt-12 border-t border-gray-200 pt-8">
        <h2 className="font-bold text-lg mb-3">{t('قبل ما تراسلنا')}</h2>
        <p className="text-gray-600 mb-4">
          {t('الدفع عند الاستلام، والتوصيل خلال 2–5 أيام عمل، والاسترجاع خلال 14 يوماً من الاستلام للمنتجات غير المفتوحة في غلافها الأصلي.')}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li><Link to="/refund" className="text-indigo-700 font-medium">{t('سياسة الاسترجاع')}</Link></li>
          <li><Link to="/terms" className="text-indigo-700 font-medium">{t('الشروط والأحكام')}</Link></li>
          <li><Link to="/privacy" className="text-indigo-700 font-medium">{t('سياسة الخصوصية')}</Link></li>
          <li><Link to="/about" className="text-indigo-700 font-medium">{t('من نحن')}</Link></li>
        </ul>
      </div>
    </div>
  );
}
