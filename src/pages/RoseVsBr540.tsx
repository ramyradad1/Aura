import SEOHead from '../components/SEOHead';
import { Link } from 'react-router-dom';
import { SITE_URL, absoluteUrl } from '../utils/absoluteUrl';

const PAGE_URL = `${SITE_URL}/rose-vs-baccarat-rouge-540`;
const ROSE_URL = `${SITE_URL}/perfume/aura-rose--2`;
const ROSE_IMAGE = absoluteUrl('/images/perfumes/aura_rose.png');
const WHATSAPP_ORDER_URL =
  'https://wa.me/201030769960?text=Hi%20Aura%20Perfumes%2C%20I%20want%20to%20order%20Aura%20Rose%20(95%20EGP).%20Please%20confirm%20availability%20and%20delivery.';

const PRODUCT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Aura Rose',
  description:
    'Aura Rose is a fragrance inspired by Baccarat Rouge 540. Same fragrance family, never the same experience. 95 EGP.',
  image: [ROSE_IMAGE],
  sku: 'AURA-2',
  brand: { '@type': 'Brand', name: 'Aura Perfumes' },
  category: "Women's fragrances",
  url: ROSE_URL,
  offers: {
    '@type': 'Offer',
    url: ROSE_URL,
    priceCurrency: 'EGP',
    price: '95.00',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: 'Aura Perfumes' },
  },
};

const FAQ_ITEMS = [
  {
    q: 'Is Aura Rose the same perfume as Baccarat Rouge 540?',
    a: 'No. Rose is inspired by Baccarat Rouge 540. It shares the same fragrance family and five of the six notes listed for the original, but it is a different perfume made by a different house. It is not affiliated with Maison Francis Kurkdjian, and it does not smell identical.',
  },
  {
    q: 'How much cheaper is Rose than Baccarat Rouge 540?',
    a: 'Rose costs 95 EGP. Baccarat Rouge 540 Extrait de Parfum 70ml cost 37,500 EGP at Ramfa Beauty in Egypt on 12 December 2026, and 26,877 EGP at Mai Pharmacy on sale the same day. Rose is about 0.25% of the Ramfa price. The Extrait costs about 395 times more.',
  },
  {
    q: 'What notes does Aura Rose have?',
    a: 'Top: saffron, jasmine. Heart: amberwood. Base: fir resin, cedar. These are the five notes in Aura’s own catalog.',
  },
  {
    q: 'What does Rose leave out compared with Baccarat Rouge 540?',
    a: 'One note: ambergris. It is the warm, mineral depth under the amberwood in the original. Rose shares the other five listed notes: saffron, jasmine, amberwood, fir resin, and cedar.',
  },
  {
    q: 'Can I return Rose if I do not like it?',
    a: 'Yes, within 14 days of delivery, if the bottle is unopened and in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned unless there is a manufacturing defect.',
  },
  {
    q: 'Where do the original prices on this page come from?',
    a: 'Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co), checked 12 December 2026. Prices change. Where two stores list different prices for the same bottle, we list both, with the store, rather than picking one. The Extrait 70ml was 37,500 EGP at Ramfa and 26,877 EGP at Mai on sale.',
  },
];

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function RoseVsBr540() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16" dir="ltr" lang="en">
      <SEOHead
        title="Aura Rose vs Baccarat Rouge 540: The Honest Value Test"
        description="Aura Rose costs 95 EGP. Baccarat Rouge 540 Extrait 70ml is 37,500 EGP at Ramfa, checked 12 Dec 2026. Same family, never the same scent."
        keywords="Baccarat Rouge 540 dupe, Aura Rose, BR540 alternative, cheap Baccarat Rouge, Rose vs Baccarat Rouge 540"
        ogUrl="/rose-vs-baccarat-rouge-540"
        ogType="article"
        canonicalUrl="/rose-vs-baccarat-rouge-540"
        locale="en_US"
        hreflangs={[
          { lang: 'en', href: PAGE_URL },
          { lang: 'x-default', href: PAGE_URL },
        ]}
        schema={[PRODUCT_SCHEMA, FAQ_SCHEMA]}
      />

      <div className="mb-10">
        <h1 className="text-4xl font-serif font-bold text-gray-900 mb-4">
          Aura Rose vs Baccarat Rouge 540: 95 EGP vs 37,500 EGP
        </h1>
        <p className="text-xl text-gray-600">
          Same fragrance family. Never the same experience. Here are the numbers, the notes, and
          what to expect. Prices checked 12 December 2026.
        </p>
      </div>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The short answer</h2>
        <p className="text-gray-700 mb-4">
          Aura Rose costs 95 EGP. Baccarat Rouge 540 Extrait de Parfum 70ml costs 37,500 EGP at
          Ramfa Beauty in Egypt, checked 12 December 2026. That makes Rose about 0.25% of the
          price of the Extrait. Put the other way, the Extrait costs about 395 times what Rose
          costs. Rose is inspired by Baccarat Rouge 540. It shares the same fragrance family and
          five of the six notes listed for the original. It is not Baccarat Rouge 540, it is not
          made by Maison Francis Kurkdjian, and it does not smell identical. This page gives you
          the numbers and the notes so you can decide whether the family resemblance is worth 95
          EGP to you, and whether the original is worth 37,500 EGP.
        </p>
      </section>

      <div className="mb-10">
        <a
          href={WHATSAPP_ORDER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 font-bold text-white transition-opacity hover:opacity-90 sm:w-auto"
        >
          Order Rose on WhatsApp (95 EGP)
        </a>
        <p className="mt-3 text-sm text-gray-600">
          WhatsApp is our order channel. Cash on delivery.
        </p>
      </div>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The price, side by side</h2>
        <table className="w-full border-collapse mb-4">
          <thead>
            <tr>
              <th className="border-b border-gray-200 py-2 text-left font-bold"> </th>
              <th className="border-b border-gray-200 py-2 text-left font-bold">Aura Rose</th>
              <th className="border-b border-gray-200 py-2 text-left font-bold">
                Baccarat Rouge 540
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Price</td>
              <td className="border-b border-gray-100 py-2 pr-2">95 EGP</td>
              <td className="border-b border-gray-100 py-2">37,500 EGP</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Size</td>
              <td className="border-b border-gray-100 py-2 pr-2">50ml / 100ml</td>
              <td className="border-b border-gray-100 py-2">Extrait de Parfum, 70ml</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Where checked</td>
              <td className="border-b border-gray-100 py-2 pr-2">Aura Perfumes, own price</td>
              <td className="border-b border-gray-100 py-2">Ramfa Beauty, Egypt</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Checked</td>
              <td className="border-b border-gray-100 py-2 pr-2">12 December 2026</td>
              <td className="border-b border-gray-100 py-2">12 December 2026</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Ratio</td>
              <td className="border-b border-gray-100 py-2 pr-2">About 0.25% of the Extrait</td>
              <td className="border-b border-gray-100 py-2">About 395 times Rose</td>
            </tr>
          </tbody>
        </table>
        <p className="text-gray-700">
          The Baccarat Rouge 540 price is the Extrait de Parfum 70ml bottle at Ramfa Beauty, a
          sealed retail listing in Egypt. Mai Pharmacy listed the same Extrait 70ml at 26,877 EGP
          on the same day, on sale from 35,000 EGP. Ramfa also listed the eau de parfum 70ml at
          31,500 EGP. Two stores, two prices for the Extrait, and we list both rather than picking
          one. Prices change. These are the numbers on 12 December 2026.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">What 0.25% means</h2>
        <p className="text-gray-700 mb-4">
          0.25% is not a small discount. It is a different price universe. For the price of one
          bottle of Baccarat Rouge 540 Extrait, you could buy about 395 bottles of Rose. Even at
          Mai Pharmacy&rsquo;s sale price of 26,877 EGP, one Extrait costs about 283 bottles of
          Rose. That gap is the whole point of an inspired fragrance: the scent family of a famous
          perfume at a price that does not need a special occasion.
        </p>
        <p className="text-gray-700 mb-4">
          The gap does not mean Rose is the same perfume for less money. It means Rose gives you
          the family, the saffron and jasmine opening, the amberwood heart, the fir resin and
          cedar base, without the original&rsquo;s exact formula and without its ambergris. Whether
          that trade is worth it depends on what you want the perfume for. If you want the style,
          the family is enough. If you want the exact original, no inspired version will do, at
          any price.
        </p>
        <p className="text-gray-700">
          Per millilitre, the gap is the same story. Rose at 95 EGP for 100ml is 0.95 EGP per
          millilitre. The Extrait at 37,500 EGP for 70ml is about 536 EGP per millilitre at Ramfa,
          and about 384 EGP per millilitre at Mai&rsquo;s sale price. A spray is about a tenth of a
          millilitre, so one spray of the Extrait costs about 54 EGP at Ramfa&rsquo;s price, and one
          spray of Rose costs about 0.10 EGP. The arithmetic does not change the smell. It changes
          what the smell costs you.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The notes, side by side</h2>
        <p className="text-gray-700 mb-4">
          A fragrance is its notes. Here are the two lists. Rose&rsquo;s five notes come from
          Aura&rsquo;s own catalog. Baccarat Rouge 540&rsquo;s six come from the fragrance references
          that list it.
        </p>
        <p className="text-gray-700 mb-4">
          <strong>Rose.</strong> Top: saffron, jasmine. Heart: amberwood. Base: fir resin, cedar.
        </p>
        <p className="text-gray-700 mb-4">
          <strong>Baccarat Rouge 540.</strong> Top: saffron, jasmine. Heart: amberwood, ambergris.
          Base: fir resin, cedar.
        </p>
        <p className="text-gray-700">
          Five notes are shared: saffron, jasmine, amberwood, fir resin, cedar. One note in
          Baccarat Rouge 540 is not in Rose: ambergris. Ambergris is the warm, mineral depth under
          the amberwood, the note that gives the original its glowing, skin-like warmth. Rose has
          the saffron, the jasmine, the amberwood, and the dry cedar base. It does not have the
          ambergris. That is the difference you are most likely to notice.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">What &ldquo;inspired by&rdquo; means</h2>
        <p className="text-gray-700 mb-4">
          Aura Rose is inspired by Baccarat Rouge 540. That sentence has a precise meaning here. It
          means the perfumers used Baccarat Rouge 540 as the reference for the scent family:
          saffron and jasmine at the top, amberwood in the middle, fir resin and cedar at the base.
          It does not mean Rose is Baccarat Rouge 540 in a different bottle. It is a different
          perfume, made by a different house, with a different formula. Aura is not affiliated with
          Maison Francis Kurkdjian, and Maison Francis Kurkdjian does not make Rose.
        </p>
        <p className="text-gray-700">
          We do not claim a similarity percentage. We do not measure one, and a number would
          pretend to a precision nobody can defend. What we can say, and what the note lists above
          show, is that the two share a family and five notes, and differ in one. The Extrait is
          also the denser, more concentrated version of Baccarat Rouge 540, which is part of what
          its price pays for. If you want the exact original, buy the original. If you want the
          family at 95 EGP, Rose is the honest way to get it.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Who should buy which</h2>
        <p className="text-gray-700 mb-4">
          Buy Rose if you want to wear this style of scent every day without thinking about the
          price. Buy it if you are curious about the Baccarat Rouge 540 family and want to try the
          shape of it before spending more. Buy it if you want a gift that smells expensive and
          costs 95 EGP. It is also the low-risk way to learn whether this family suits your skin,
          before you spend 37,500 EGP on a bottle you have never worn.
        </p>
        <p className="text-gray-700">
          Buy Baccarat Rouge 540 if you want the exact original: the ambergris, the Maison Francis
          Kurkdjian bottle, and the name. Buy it if you have worn it before and you know the
          difference matters to you. Buy it if the bottle itself, and what it stands for, is part
          of what you are paying for. There is no wrong answer. There is only the question of what
          the extra 37,405 EGP is worth to you.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The same pattern, two more pairs</h2>
        <p className="text-gray-700 mb-4">
          The same pattern holds across Aura&rsquo;s range. Aura Noir costs 120 EGP. Creed Aventus
          Eau de Parfum 100ml was listed at 28,850 EGP at Ramfa Beauty on 12 December 2026. That
          puts Noir at about 0.4% of the original&rsquo;s listed price.{' '}
          <Link
            to="/noir-vs-creed-aventus"
            className="text-indigo-600 font-medium hover:underline"
          >
            Read the Noir vs Aventus test
          </Link>
          .
        </p>
        <p className="text-gray-700">
          Aura Oud costs 150 EGP. Tom Ford Oud Wood EDP 100ml was listed at 44,100 EGP at Ramfa
          and 21,855 EGP at Mai Pharmacy the same day. Those are two different stores with two
          different prices for the same bottle, and we list both rather than picking one. At
          Ramfa&rsquo;s price, Oud is about 0.34% of Oud Wood. At Mai&rsquo;s, about 0.69%. The pattern
          is the same: the inspired version costs well under 1% of the original&rsquo;s listed price
          in Egypt.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">How to buy Rose</h2>
        <p className="text-gray-700 mb-4">
          Aura Rose costs 95 EGP, in 50ml and 100ml. You can order it from the Aura store or on
          WhatsApp at +20 103 076 9960. Payment is cash on delivery. Shipping is 90 EGP, and
          delivery takes 2 to 5 working days in Egypt.
        </p>
        <p className="text-gray-700">
          If the perfume does not suit you, you can return it within 14 days of delivery, as long
          as it is unopened, in its original packaging, and you have the invoice or proof of
          purchase. Opened perfumes cannot be returned, except when there is a manufacturing
          defect. Those are the store&rsquo;s own terms, and they are the same terms on the{' '}
          <Link to="/refund" className="text-indigo-600 font-medium hover:underline">
            returns page
          </Link>
          .
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <a
            href={WHATSAPP_ORDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 font-bold text-white transition-opacity hover:opacity-90"
          >
            Order Rose on WhatsApp (95 EGP)
          </a>
          <Link
            to="/perfume/aura-rose--2"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
          >
            See Aura Rose — 95 EGP
          </Link>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Frequently asked questions</h2>
        {FAQ_ITEMS.map((item) => (
          <div key={item.q} className="mb-5">
            <h3 className="font-bold text-lg text-gray-900 mb-1">{item.q}</h3>
            <p className="text-gray-700">{item.a}</p>
          </div>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Sources</h2>
        <p className="text-gray-700 mb-4">
          Prices checked 12 December 2026: Aura&rsquo;s own catalog for Rose (95 EGP); Ramfa Beauty
          (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co) for the originals, read live by
          Aura&rsquo;s price monitor. Baccarat Rouge 540 notes as listed by fragrance references;
          Rose notes from Aura&rsquo;s catalog. Prices change. Check the store before you buy.
        </p>
        <p className="text-gray-700">
          <Link to="/shop/women" className="text-indigo-600 font-medium hover:underline">
            Shop women&rsquo;s fragrances
          </Link>
          {' · '}
          <Link to="/noir-vs-creed-aventus" className="text-indigo-600 font-medium hover:underline">
            Noir vs Aventus
          </Link>
          {' · '}
          <Link to="/compare" className="text-indigo-600 font-medium hover:underline">
            Compare perfumes
          </Link>
          {' · '}
          <Link to="/about" className="text-indigo-600 font-medium hover:underline">
            About Aura
          </Link>
          {' · '}
          <Link to="/contact" className="text-indigo-600 font-medium hover:underline">
            Contact us
          </Link>
        </p>
      </section>
    </div>
  );
}
