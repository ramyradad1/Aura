import SEOHead from '../components/SEOHead';
import { Link } from 'react-router-dom';
import { SITE_URL } from '../utils/absoluteUrl';

const PAGE_PATH = '/عرض-عطور-أورا';
const WHATSAPP_NUMBER = '201030769960';

function orderUrl(productName: string, price: number): string {
  const message = `مرحبًا أورا، عايز أطلب ${productName} بسعر ${price} جنيه. من فضلكم أكدوا التوفر والتوصيل.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const BUNDLE_ORDER_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'مرحبًا أورا، عايز أطلب باقة الثلاثة (Aura Noir + Aura Rose + Aura Oud) بسعر 365 جنيه. من فضلكم أكدوا التوفر والتوصيل.',
)}`;

const DUO_ORDER_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'مرحبًا أورا، عايز أطلب باقة الاثنين (Aura Noir + Aura Rose) بسعر 215 جنيه. من فضلكم أكدوا التوفر والتوصيل.',
)}`;

const FULL_SET_ORDER_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'مرحبًا أورا، عايز أطلب الطقم الكامل (الستة عطور) بسعر 690 جنيه. من فضلكم أكدوا التوفر والتوصيل.',
)}`;

interface OfferProduct {
  name: string;
  arabicName: string;
  price: number;
  category: string;
  inspiredBy: string;
  notes: string;
  image: string;
  path: string;
}

const PRODUCTS: OfferProduct[] = [
  {
    name: 'Aura Noir',
    arabicName: 'أورا نوار',
    price: 120,
    category: 'رجالي',
    inspiredBy: 'Creed Aventus',
    notes: 'أناناس وبرغموت وتفاح، ثم باتشولي وياسمين وورد، وقاعدة مسك وطحلب بلوط وفانيليا.',
    image: '/images/perfumes/aura_noir.png',
    path: '/perfume/aura-noir--1',
  },
  {
    name: 'Aura Rose',
    arabicName: 'أورا روز',
    price: 95,
    category: 'نسائي',
    inspiredBy: 'Baccarat Rouge 540',
    notes: 'زعفران وياسمين، ثم خشب عنبر، وقاعدة راتنج تنوب وأرز.',
    image: '/images/perfumes/aura_rose.png',
    path: '/perfume/aura-rose--2',
  },
  {
    name: 'Aura Oud',
    arabicName: 'أورا عود',
    price: 150,
    category: 'للجنسين',
    inspiredBy: 'Tom Ford Oud Wood',
    notes: 'خشب ورد وهيل، ثم عود وخشب صندل، وقاعدة تونكا وعنبر.',
    image: '/images/perfumes/aura_oud.png',
    path: '/perfume/aura-oud--3',
  },
  {
    name: 'Aura Blanc',
    arabicName: 'أورا بلان',
    price: 85,
    category: 'نسائي',
    inspiredBy: 'Chanel No. 5',
    notes: 'ألدهيدات ويلانغ يلانغ، ثم ورد وياسمين، وقاعدة خشب صندل وفانيليا.',
    image: '/images/perfumes/aura_blanc.png',
    path: '/perfume/aura-blanc--4',
  },
  {
    name: 'Aura Bleu',
    arabicName: 'أورا بلو',
    price: 110,
    category: 'رجالي',
    inspiredBy: 'Bleu de Chanel',
    notes: 'جريب فروت وليمون، ثم زنجبيل وجوزة طيب، وقاعدة بخور وخشب أرز.',
    image: '/images/perfumes/aura_bleu.png',
    path: '/perfume/aura-bleu--5',
  },
  {
    name: 'Aura Gold',
    arabicName: 'أورا جولد',
    price: 130,
    category: 'للجنسين',
    inspiredBy: 'Amouage Reflection Man',
    notes: 'إكليل جبل وفلفل أحمر، ثم جذور سوسن وياسمين، وقاعدة خشب صندل ونجيل هند.',
    image: '/images/perfumes/aura_gold.png',
    path: '/perfume/aura-gold--6',
  },
];

const FAQ_ITEMS = [
  {
    q: 'إزاي أطلب من عرض عطور أورا؟',
    a: 'اختار العطر واضغط زر الطلب على واتساب. الرسالة بتتجهز باسم العطر وسعره، ابعتها وهنأكد معاك التوفر والتوصيل قبل الشحن.',
  },
  {
    q: 'الدفع إزاي؟',
    a: 'الدفع عند الاستلام. الشحن 90 جنيهًا، والتوصيل من 2 إلى 5 أيام عمل داخل مصر.',
  },
  {
    q: 'هل عطور أورا هي نفس العطور العالمية؟',
    a: 'لأ. عطور أورا مستوحاة من عطور عالمية معروفة: رائحة من نفس العائلة، ليست مطابقة للأصلي، ومش تابعة لأي ماركة عالمية.',
  },
  {
    q: 'سعر باقة الثلاثة كام؟',
    a: 'باقة الثلاثة فيها Aura Noir بـ120 جنيهًا وAura Rose بـ95 جنيهًا وAura Oud بـ150 جنيهًا، ومجموعها 365 جنيهًا قبل الشحن.',
  },
  {
    q: 'سعر باقة الاثنين والطقم الكامل كام؟',
    a: 'باقة الاثنين فيها Aura Noir بـ120 جنيهًا وAura Rose بـ95 جنيهًا، ومجموعها 215 جنيهًا قبل الشحن. والطقم الكامل فيه الستة عطور ومجموعه 690 جنيهًا قبل الشحن.',
  },
  {
    q: 'ينفع أرجع العطر؟',
    a: 'الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع.',
  },
];

const ITEM_LIST_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'عرض عطور أورا المستوحاة',
  itemListElement: PRODUCTS.map((product, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: product.name,
    url: `${SITE_URL}${product.path}`,
  })),
};

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

function OrderButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'inline-block',
        backgroundColor: '#25D366',
        color: '#ffffff',
        fontWeight: 700,
        padding: '12px 24px',
        borderRadius: '9999px',
        textDecoration: 'none',
      }}
    >
      {label}
    </a>
  );
}

export default function AuraOffer() {
  return (
    <div className="min-h-screen bg-surface py-12 px-4" dir="rtl">
      <SEOHead
        title="عرض عطور أورا المستوحاة في مصر من 85 جنيهًا"
        description="ستة عطور مستوحاة من عطور عالمية من 85 إلى 150 جنيهًا: باقة الاثنين بـ215 جنيهًا، وباقة الثلاثة بـ365 جنيهًا، والطقم الكامل بـ690 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام."
        keywords="عرض عطور, عطور مستوحاة مصر, عطور أورا, اطلب واتساب, دفع عند الاستلام, بديل كريد أفينتوس, بديل باكارات روج, Aura Perfumes"
        ogUrl={PAGE_PATH}
        canonicalUrl={PAGE_PATH}
        schema={[ITEM_LIST_SCHEMA, FAQ_SCHEMA]}
      />
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="space-y-4">
          <h1 className="text-4xl font-serif font-bold text-primary">
            عرض عطور أورا المستوحاة: من 85 جنيهًا والدفع عند الاستلام
          </h1>
          <p className="text-on-surface-variant leading-relaxed">
            ستة عطور مستوحاة من عطور عالمية معروفة، أسعارها من 85 إلى 150 جنيهًا. رائحة من نفس
            العائلة، ليست مطابقة للأصلي. الطلب على واتساب، والدفع عند الاستلام، والتوصيل من 2 إلى 5
            أيام عمل داخل مصر.
          </p>
          <p className="text-on-surface-variant leading-relaxed">
            اختار عطرك واضغط زر الطلب. الرسالة بتتجهز باسم العطر وسعره، ابعتها وهنأكد معاك التوفر
            والتوصيل قبل الشحن. الشحن 90 جنيهًا.
          </p>
        </header>

        <section className="rounded-2xl border border-primary/15 bg-surface-container-low/40 p-6 space-y-4">
          <h2 className="text-2xl font-serif font-bold text-primary">باقة الثلاثة: 365 جنيهًا</h2>
          <p className="text-on-surface-variant leading-relaxed">
            Aura Noir بـ120 جنيهًا، وAura Rose بـ95 جنيهًا، وAura Oud بـ150 جنيهًا. مجموع الباقة
            365 جنيهًا قبل الشحن، وطلبها برسالة واتساب واحدة.
          </p>
          <OrderButton href={BUNDLE_ORDER_URL} label="اطلب باقة الثلاثة على واتساب (365 جنيهًا)" />
          <p className="text-sm text-on-surface-variant">
            دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر. إرجاع خلال 14 يومًا من الاستلام لغير
            المفتوح بعلبته الأصلية مع الفاتورة.
          </p>
        </section>

        <section className="rounded-2xl border border-primary/15 bg-surface-container-low/40 p-6 space-y-4">
          <h2 className="text-2xl font-serif font-bold text-primary">باقة الاثنين: 215 جنيهًا</h2>
          <p className="text-on-surface-variant leading-relaxed">
            Aura Noir بـ120 جنيهًا مستوحى من Creed Aventus، وAura Rose بـ95 جنيهًا مستوحى من
            Baccarat Rouge 540. مجموع الباقة 215 جنيهًا قبل الشحن، وطلبها برسالة واتساب واحدة.
          </p>
          <OrderButton href={DUO_ORDER_URL} label="اطلب باقة الاثنين على واتساب (215 جنيهًا)" />
          <p className="text-sm text-on-surface-variant">دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p>
        </section>

        <section className="rounded-2xl border border-primary/15 bg-surface-container-low/40 p-6 space-y-4">
          <h2 className="text-2xl font-serif font-bold text-primary">الطقم الكامل: 690 جنيهًا</h2>
          <p className="text-on-surface-variant leading-relaxed">
            الستة عطور كلها: Aura Noir بـ120 جنيهًا، وAura Rose بـ95 جنيهًا، وAura Oud بـ150
            جنيهًا، وAura Blanc بـ85 جنيهًا، وAura Bleu بـ110 جنيهات، وAura Gold بـ130 جنيهًا.
            مجموع الطقم 690 جنيهًا قبل الشحن، وطلبه برسالة واتساب واحدة.
          </p>
          <OrderButton href={FULL_SET_ORDER_URL} label="اطلب الطقم الكامل على واتساب (690 جنيهًا)" />
          <p className="text-sm text-on-surface-variant">دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-serif font-bold text-primary">العطور الستة وأسعارها</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {PRODUCTS.map((product) => (
              <article
                key={product.name}
                className="rounded-2xl border border-primary/15 bg-surface-container-low/40 p-6 space-y-3"
              >
                <img
                  src={product.image}
                  alt={`${product.arabicName} ${product.name}`}
                  width={400}
                  height={400}
                  loading="lazy"
                  className="w-full rounded-xl"
                />
                <h3 className="text-xl font-serif font-bold text-primary">
                  {product.arabicName} ({product.name})
                </h3>
                <p className="text-on-surface-variant">
                  {product.category}، مستوحى من {product.inspiredBy}. {product.notes}
                </p>
                <p className="font-bold text-primary">{product.price} جنيهًا</p>
                <OrderButton
                  href={orderUrl(product.name, product.price)}
                  label={`اطلب ${product.arabicName} على واتساب (${product.price} جنيهًا)`}
                />
                <p className="text-sm">
                  <Link to={product.path} className="text-primary underline">
                    تفاصيل {product.arabicName}
                  </Link>
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-serif font-bold text-primary">قبل ما تطلب</h2>
          <p className="text-on-surface-variant leading-relaxed">
            الدفع عند الاستلام، والشحن 90 جنيهًا، والتوصيل من 2 إلى 5 أيام عمل داخل مصر. الإرجاع
            خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء،
            والعطر المفتوح لا يُرجع إلا لعيب تصنيع. التفاصيل في{' '}
            <Link to="/refund" className="text-primary underline">
              سياسة الإرجاع
            </Link>
            .
          </p>
          <p className="text-on-surface-variant leading-relaxed">
            محتار بين عطرين؟{' '}
            <Link to="/compare" className="text-primary underline">
              قارن أسعار عطور أورا بأسعار الأصول
            </Link>{' '}
            أو تصفح{' '}
            <Link to="/shop/all" className="text-primary underline">
              كل العطور
            </Link>
            .
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-serif font-bold text-primary">أسئلة شائعة</h2>
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className="space-y-1">
              <h3 className="font-bold text-primary">{item.q}</h3>
              <p className="text-on-surface-variant leading-relaxed">{item.a}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
