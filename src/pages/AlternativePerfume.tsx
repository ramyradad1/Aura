import SEOHead from '../components/SEOHead';
import { Link } from 'react-router-dom';
import { SITE_URL } from '../utils/absoluteUrl';
import { ALTERNATIVES, type AlternativeData } from '../data/alternatives';

const WHATSAPP_NUMBER = '201030769960';

function orderUrl(data: AlternativeData): string {
  const message = `مرحبًا أورا، عايز أطلب ${data.productName} بسعر ${data.price} جنيه. من فضلكم أكدوا التوفر والتوصيل.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export default function AlternativePerfume({ data }: { data: AlternativeData }) {
  const title = `بديل ${data.originalArabic} في مصر: ${data.arabicName} بـ${data.price} جنيهًا`;
  const description = `${data.arabicName} (${data.productName}) عطر ${data.category} مستوحى من ${data.originalName} بسعر ${data.price} جنيهًا، وسعر الأصل في مصر ${data.originalPriceText}. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.`;
  const faqs = [
    {
      q: `هل ${data.arabicName} هو نفس عطر ${data.originalArabic}؟`,
      a: `لأ. ${data.arabicName} عطر مستوحى من ${data.originalName} ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة.`,
    },
    {
      q: `سعر ${data.originalArabic} الأصلي في مصر كام؟`,
      a: `سعر الأصل ${data.originalPriceText} (${data.originalSource}). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع.`,
    },
    {
      q: `سعر ${data.arabicName} كام وإزاي أطلب؟`,
      a: `${data.arabicName} بسعر ${data.price} جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا.`,
    },
    {
      q: 'ينفع أرجع العطر؟',
      a: 'الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع.',
    },
  ];
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: data.productName,
      image: `${SITE_URL}${data.image}`,
      description,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'EGP',
        price: data.price.toFixed(2),
        url: `${SITE_URL}${data.path}`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-surface">
      <SEOHead
        title={title}
        description={description}
        keywords={`بديل ${data.originalArabic}, ${data.originalName} بديل, عطر مستوحى من ${data.originalName}, ${data.productName}, عطور مستوحاة مصر`}
        ogUrl={data.path}
        canonicalUrl={data.path}
        schema={schema}
      />
      <main className="px-6 md:px-12 py-16 max-w-[900px] mx-auto space-y-8">
        <header className="space-y-4">
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-primary leading-tight">
            بديل {data.originalArabic} في مصر: {data.arabicName} بـ{data.price} جنيهًا
          </h1>
          <p className="text-on-surface-variant leading-relaxed">
            {data.arabicName} ({data.productName}) عطر {data.category} مستوحى من {data.originalName}،
            رائحة من نفس العائلة العطرية وليست مطابقة للأصلي. سعره {data.price} جنيهًا قبل الشحن،
            وسعر الأصل في مصر {data.originalPriceText} ({data.originalSource}).
          </p>
          <img
            src={data.image}
            alt={`${data.arabicName} ${data.productName}`}
            width={400}
            height={400}
            loading="lazy"
            className="w-full max-w-sm rounded-2xl"
          />
          <a
            href={orderUrl(data)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-8 py-3 text-white rounded-full font-bold hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#25D366' }}
          >
            اطلب {data.arabicName} على واتساب ({data.price} جنيهًا)
          </a>
          <p className="text-sm text-on-surface-variant">
            دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر والشحن 90 جنيهًا. إرجاع خلال 14 يومًا من
            الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-2xl font-serif font-bold text-primary">النوتات: إيه المشترك وإيه المختلف؟</h2>
          <p className="text-on-surface-variant leading-relaxed">
            نوتات {data.arabicName}: {data.notes}.
          </p>
          <p className="text-on-surface-variant leading-relaxed">
            نوتات الأصل {data.originalName} حسب مراجع العطور: {data.originalNotes}.
          </p>
          <p className="text-on-surface-variant leading-relaxed">
            الفرق بصراحة: {data.missingNotes}. عشان كده الريحة من نفس العائلة، لكنها مش نسخة
            مطابقة، وده لازم يبقى واضح قبل ما تطلب.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-serif font-bold text-primary">السعر جنب السعر</h2>
          <p className="text-on-surface-variant leading-relaxed">
            {data.arabicName} بـ{data.price} جنيهًا قبل الشحن، والأصل {data.originalPriceText} (
            {data.originalSource}). الفرق ده هو سبب وجود العطور المستوحاة أصلاً: تجرب عائلة الريحة
            بسعر صغير قبل ما تدفع سعر الأصل، أو تفضل عليها لو ناسبتك.
          </p>
          <p className="text-on-surface-variant leading-relaxed">
            شوف <Link to="/compare" className="underline">مقارنة أسعار عطور أورا بأسعار الأصول</Link>{' '}
            أو <Link to="/عرض-عطور-أورا" className="underline">عرض عطور أورا والباقات</Link> أو{' '}
            <Link to={data.productPath} className="underline">صفحة {data.arabicName}</Link>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-serif font-bold text-primary">محتار بين عائلتين؟ شوف الباقات</h2>
          <p className="text-on-surface-variant leading-relaxed">
            باقة الاثنين (Aura Noir + Aura Rose) بـ215 جنيهًا، وباقة الثلاثة (Aura Noir + Aura Rose +
            Aura Oud) بـ365 جنيهًا، والطقم الكامل (الستة عطور) بـ690 جنيهًا. دي مجموع أسعار العطور
            منفردة قبل الشحن، من غير خصم موعود. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2
            إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا، والإرجاع خلال 14 يومًا من الاستلام لغير المفتوح
            بعلبته الأصلية مع الفاتورة.
          </p>
          <Link
            to="/عرض-عطور-أورا"
            className="inline-block px-8 py-3 rounded-full font-bold border border-primary text-primary hover:opacity-80 transition-opacity"
          >
            شوف الباقات في صفحة العرض
          </Link>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-serif font-bold text-primary">بدائل تانية من أورا</h2>
          <ul className="space-y-2">
            {ALTERNATIVES.filter((item) => item.path !== data.path).map((item) => (
              <li key={item.path}>
                <Link to={item.path} className="underline">
                  بديل {item.originalArabic}: {item.arabicName} بـ{item.price} جنيهًا
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-serif font-bold text-primary">الأسئلة الشائعة</h2>
          {faqs.map((item) => (
            <div key={item.q} className="space-y-1">
              <h3 className="font-bold text-primary">{item.q}</h3>
              <p className="text-on-surface-variant leading-relaxed">{item.a}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
