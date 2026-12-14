import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, Truck, Shield, ChevronDown } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import Breadcrumbs, { generateBreadcrumbSchema } from '../components/Breadcrumbs';
import { useTranslation } from '../context/TranslationContext';

const faqItems = [
  { q: 'ما أفضل عطر رجالي مستوحى في مصر؟', a: 'Aura Noir المستوحى من Creed Aventus بسعر 120 ج.م، وAura Bleu المستوحى من Bleu de Chanel بسعر 110 ج.م. رائحة من نفس العائلة، ليست مطابقة للأصلي.' },
  { q: 'كم سعر العطور الرجالية في Aura?', a: 'Aura Bleu بسعر 110 ج.م، وAura Noir بسعر 120 ج.م، وAura Oud بسعر 150 ج.م، والحجمان المتاحان 50 و100 مل.' },
  { q: 'هل العطور الرجالية المستوحاة فيها فرق عن الأصلية؟', a: 'عطور Aura مستوحاة من عطور عالمية ومن نفس العائلة العطرية، وليست مطابقة للأصلي. الفرق الأساسي في السعر والعلامة التجارية.' },
  { q: 'هل فيه شحن لجميع محافظات مصر؟', a: 'نعم، التوصيل من 2 إلى 5 أيام عمل داخل مصر، والشحن 90 ج.م، والدفع عند الاستلام. تأكيد الطلب على واتساب قبل الشحن.' },
];

export default function LandingMenPerfumes() {
  const { t, language } = useTranslation();
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  const breadcrumbItems = [
    { label: t('المتجر'), href: '/shop/all' },
    { label: t('عطور رجالية مصر') },
  ];
  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbItems);

  const landingSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'أفضل عطور رجالي في مصر 2026',
    description: 'عطور رجالي مستوحاة من Creed Aventus وBleu de Chanel في مصر من 110 جنيهات: رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.',
    url: 'https://www.aura-perfumes.online/عطور-رجالي-مصر',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  const perfumes = [
    { name: 'Aura Noir', arabicName: 'أورا نوار', price: 120, inspired: 'Creed Aventus', desc: 'أناناس وبرغموت وتفاح، ثم باتشولي وياسمين وورد، وقاعدة مسك وطحلب بلوط وفانيليا.' },
    { name: 'Aura Bleu', arabicName: 'أورا بلو', price: 110, inspired: 'Bleu de Chanel', desc: 'جريب فروت وليمون، ثم زنجبيل وجوزة طيب، وقاعدة بخور وخشب أرز.' },
    { name: 'Aura Oud', arabicName: 'أورا عود', price: 150, inspired: 'Tom Ford Oud Wood', desc: 'خشب ورد وهيل، ثم عود وخشب صندل، وقاعدة تونكا وعنبر.' },
  ];

  return (
    <div className="min-h-screen bg-surface" dir={dir}>
      <SEOHead
        title="أفضل عطور رجالية فاخرة ومستوحاة في مصر | Aura Perfumes"
        description="عطور رجالي مستوحاة من Creed Aventus وBleu de Chanel في مصر من 110 جنيهات: رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام."
        keywords="عطور رجالي مصر, أفضل عطور رجالية 2026, عطور رجالية فاخرة, عطر كريد أفينتوس مصر, عطور مستوحاة رجالي, عطر خشبي رجالي, برفانات رجالي, احسن برفان رجالي, برفان رجالي ثابت وفواح, عطور رجالي تركيب, fragrances, fragrance, scents, scent, luxury fragrances, aura fragrances, برفانات, برفيوز, برفيومز, محاكاه, ريحه, برفان تركيب, برفان, برفيوم, برفيوم محاكاه, دار محاكاه, دور محاكاه, اورا, اورا للبرفانات, اورا برفيوم, اورا برفيومز, هاله"
        ogUrl="/best-men-perfumes"
        canonicalUrl="/عطور-رجالي-مصر"
        schema={[breadcrumbSchema, landingSchema, faqSchema]}
      />

      {/* Hero */}
      <section className="pt-32 pb-16 px-6 md:px-12 max-w-[1100px] mx-auto">
        <Breadcrumbs items={breadcrumbItems} />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mt-8 space-y-4">
          <span className="text-tertiary tracking-[0.2em] text-xs uppercase font-bold">{t('عطور رجالية مستوحاة')}</span>
          <h1 className="text-4xl md:text-6xl font-serif text-primary">{t('أفضل عطور رجالي في مصر')}</h1>
          <p className="text-on-surface-variant text-sm max-w-2xl mx-auto leading-relaxed">
            {t('عطور رجالي مستوحاة من عطور عالمية معروفة مثل Creed Aventus وBleu de Chanel، من 110 إلى 150 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل في مصر.')}
          </p>
        </motion.div>
      </section>

      {/* Benefits */}
      <section className="pb-12 px-6 md:px-12 max-w-[1100px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Shield, title: t('دفع عند الاستلام'), desc: t('تأكيد الطلب على واتساب قبل الشحن') },
            { icon: Truck, title: t('توصيل في مصر'), desc: t('2-5 أيام عمل، والشحن 90 جنيهًا') },
            { icon: Star, title: t('إرجاع بشروط واضحة'), desc: t('14 يومًا لغير المفتوح بعلبته الأصلية مع الفاتورة') },
          ].map((b, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center p-6 bg-white rounded-xl border border-outline-variant/10">
              <b.icon className="h-8 w-8 text-tertiary mx-auto mb-3" />
              <h3 className="text-sm font-bold text-primary mb-1">{b.title}</h3>
              <p className="text-xs text-on-surface/50">{b.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Perfume Cards */}
      <section className="pb-16 px-6 md:px-12 max-w-[1100px] mx-auto">
        <h2 className="text-3xl font-serif text-primary mb-8 text-center">{t('أشهر العطور الرجالية')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {perfumes.map((p, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-6 border border-outline-variant/10 hover:shadow-xl transition-shadow"
            >
              <p className="font-bold text-primary mb-3">{p.price} جنيهًا</p>
              <h3 className="text-xl font-serif text-primary mb-1">{p.name}</h3>
              <p className="text-xs text-tertiary mb-3">{t('مستوحى من')} {p.inspired}</p>
              <p className="text-sm text-on-surface/60 leading-relaxed mb-4">{t(p.desc)}</p>
              <a
                href={`https://wa.me/201030769960?text=${encodeURIComponent(`مرحبًا أورا، عايز أطلب ${p.name} بسعر ${p.price} جنيه. من فضلكم أكدوا التوفر والتوصيل.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-2.5 text-white rounded-lg text-xs font-bold hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#25D366' }}
              >
                {t('اطلب')} {p.arabicName} {t('على واتساب')} ({p.price} {t('جنيهًا')})
              </a>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-20 px-6 md:px-12 max-w-[800px] mx-auto">
        <h2 className="text-3xl font-serif text-primary mb-8 text-center">{t('أسئلة شائعة')}</h2>
        <div className="space-y-3">
          {faqItems.map((item, idx) => (
            <details key={idx} className="group bg-white rounded-xl border border-outline-variant/10 overflow-hidden">
              <summary className="flex items-center justify-between cursor-pointer px-6 py-4 text-sm font-bold text-primary hover:bg-surface-container-low transition-colors">
                {t(item.q)}
                <ChevronDown className="h-4 w-4 text-primary/40 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 text-sm text-on-surface/70 leading-relaxed border-t border-outline-variant/10 pt-4">
                {t(item.a)}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20 px-6 md:px-12 max-w-[800px] mx-auto text-center">
        <div className="bg-linear-to-l from-primary/5 to-tertiary-gold/5 border border-outline-variant/20 rounded-2xl p-10 space-y-4">
          <h2 className="text-2xl font-serif text-primary">{t('ابدأ التسوق الآن')}</h2>
          <p className="text-on-surface-variant text-sm">{t('دفع عند الاستلام وتوصيل 2-5 أيام عمل في مصر. قارن أسعار عطور أورا بأسعار الأصول قبل ما تطلب.')}</p>
          <Link to="/shop/men" className="inline-block px-8 py-3 bg-tertiary-gold text-[#241a00] rounded-lg text-sm font-bold hover:brightness-110 transition-all">
            {t('تصفح العطور الرجالية')}
          </Link>
        </div>
      </section>
    </div>
  );
}
