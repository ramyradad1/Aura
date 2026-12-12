import SEOHead from '../components/SEOHead';
import { Link } from 'react-router-dom';
import { SITE_URL, absoluteUrl } from '../utils/absoluteUrl';

const PAGE_URL = `${SITE_URL}/oud-vs-tom-ford-oud-wood`;
const OUD_URL = `${SITE_URL}/perfume/aura-oud--3`;
const OUD_IMAGE = absoluteUrl('/images/perfumes/aura_oud.png');
const WHATSAPP_ORDER_URL =
  'https://wa.me/201030769960?text=Hi%20Aura%20Perfumes%2C%20I%20want%20to%20order%20Aura%20Oud%20(150%20EGP).%20Please%20confirm%20availability%20and%20delivery.';

const PRODUCT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Aura Oud',
  description:
    'Aura Oud is a fragrance inspired by Tom Ford Oud Wood. Same fragrance family, never the same experience. 150 EGP.',
  image: [OUD_IMAGE],
  sku: 'AURA-3',
  brand: { '@type': 'Brand', name: 'Aura Perfumes' },
  category: 'Unisex fragrances',
  url: OUD_URL,
  offers: {
    '@type': 'Offer',
    url: OUD_URL,
    priceCurrency: 'EGP',
    price: '150.00',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: 'Aura Perfumes' },
  },
};

const FAQ_ITEMS = [
  {
    q: 'Is Aura Oud the same perfume as Tom Ford Oud Wood?',
    a: 'No. Oud is inspired by Tom Ford Oud Wood. It shares the same fragrance family and six of the nine notes listed for the original, but it is a different perfume made by a different house. It is not affiliated with Tom Ford, and it does not smell identical.',
  },
  {
    q: 'How much cheaper is Oud than Oud Wood?',
    a: 'Oud costs 150 EGP. Tom Ford Oud Wood Eau de Parfum 100ml cost 44,100 EGP at Ramfa Beauty and 21,855 EGP at Mai Pharmacy in Egypt on 12 December 2026. Oud is about 0.34% of the Ramfa price and about 0.69% of the Mai price. The two stores list very different prices for the same bottle, so we give both.',
  },
  {
    q: 'What notes does Aura Oud have?',
    a: 'Top: rosewood, cardamom. Heart: oud, sandalwood. Base: tonka, amber. These are the six notes in Aura’s own catalog.',
  },
  {
    q: 'What does Oud leave out compared with Oud Wood?',
    a: 'Three notes: Chinese pepper, vetiver, and vanilla. Chinese pepper is the dry spice in the opening, vetiver is the earthy wood in the heart, and vanilla is part of the warm base. Oud shares the other six listed notes.',
  },
  {
    q: 'Can I return Oud if I do not like it?',
    a: 'Yes, within 14 days of delivery, if the bottle is unopened and in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned unless there is a manufacturing defect.',
  },
  {
    q: 'Where do the original prices on this page come from?',
    a: 'Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co), checked 12 December 2026. Prices change. The two stores list very different prices for Oud Wood EDP 100ml, 44,100 EGP at Ramfa and 21,855 EGP at Mai, so we list both, with the store, rather than picking one.',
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

export default function OudVsOudWood() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16" dir="ltr" lang="en">
      <SEOHead
        title="Aura Oud vs Tom Ford Oud Wood: The Honest Value Test"
        description="Aura Oud costs 150 EGP. Tom Ford Oud Wood EDP 100ml is 44,100 EGP at Ramfa, checked 12 Dec 2026. Same family, never the same scent."
        keywords="Tom Ford Oud Wood dupe, Aura Oud, Oud Wood alternative, cheap Oud Wood, Oud vs Oud Wood"
        ogUrl="/oud-vs-tom-ford-oud-wood"
        ogType="article"
        canonicalUrl="/oud-vs-tom-ford-oud-wood"
        locale="en_US"
        hreflangs={[
          { lang: 'en', href: PAGE_URL },
          { lang: 'x-default', href: PAGE_URL },
        ]}
        schema={[PRODUCT_SCHEMA, FAQ_SCHEMA]}
      />

      <div className="mb-10">
        <h1 className="text-4xl font-serif font-bold text-gray-900 mb-4">
          Aura Oud vs Tom Ford Oud Wood: 150 EGP vs 44,100 EGP
        </h1>
        <p className="text-xl text-gray-600">
          Same fragrance family. Never the same experience. Here are the numbers, the notes, and
          what to expect. Prices checked 12 December 2026.
        </p>
      </div>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The short answer</h2>
        <p className="text-gray-700 mb-4">
          Aura Oud costs 150 EGP. Tom Ford Oud Wood Eau de Parfum 100ml costs 44,100 EGP at Ramfa
          Beauty and 21,855 EGP at Mai Pharmacy in Egypt, checked 12 December 2026. The two stores
          list very different prices for the same bottle, so this page gives both. Against the
          Ramfa price, Oud is about 0.34%. Against the Mai price, about 0.69%. Either way, the
          original costs well over a hundred times what Oud costs. Oud is inspired by Oud Wood. It
          shares the same fragrance family and six of the nine notes listed for the original. It
          is not Oud Wood, it is not made by Tom Ford, and it does not smell identical. This page
          gives you the numbers and the notes so you can decide whether the family resemblance is
          worth 150 EGP to you.
        </p>
      </section>

      <div className="mb-10">
        <a
          href={WHATSAPP_ORDER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 font-bold text-white transition-opacity hover:opacity-90 sm:w-auto"
        >
          Order Oud on WhatsApp (150 EGP)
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
              <th className="border-b border-gray-200 py-2 text-left font-bold">Aura Oud</th>
              <th className="border-b border-gray-200 py-2 text-left font-bold">
                Tom Ford Oud Wood
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Price</td>
              <td className="border-b border-gray-100 py-2 pr-2">150 EGP</td>
              <td className="border-b border-gray-100 py-2">44,100 EGP at Ramfa; 21,855 EGP at Mai</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Size</td>
              <td className="border-b border-gray-100 py-2 pr-2">50ml / 100ml</td>
              <td className="border-b border-gray-100 py-2">Eau de Parfum, 100ml</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Where checked</td>
              <td className="border-b border-gray-100 py-2 pr-2">Aura Perfumes, own price</td>
              <td className="border-b border-gray-100 py-2">Ramfa Beauty and Mai Pharmacy, Egypt</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Checked</td>
              <td className="border-b border-gray-100 py-2 pr-2">12 December 2026</td>
              <td className="border-b border-gray-100 py-2">12 December 2026</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Ratio</td>
              <td className="border-b border-gray-100 py-2 pr-2">
                About 0.34% of the Ramfa price; about 0.69% of the Mai price
              </td>
              <td className="border-b border-gray-100 py-2">
                About 294 times Oud at Ramfa; about 146 times at Mai
              </td>
            </tr>
          </tbody>
        </table>
        <p className="text-gray-700">
          Both Oud Wood prices are the Eau de Parfum 100ml bottle, checked on the same day at two
          Egyptian stores. Ramfa Beauty listed it at 44,100 EGP. Mai Pharmacy listed it at 21,855
          EGP. That is a wide gap for the same bottle, and we do not know which listing you would
          pay, so we list both, with the store, rather than picking one. Prices change. These are
          the numbers on 12 December 2026.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">What under 1% means</h2>
        <p className="text-gray-700 mb-4">
          Under 1% is not a small discount. It is a different price universe. For the price of one
          bottle of Oud Wood at Ramfa, you could buy about 294 bottles of Oud. At Mai&rsquo;s price,
          one bottle of Oud Wood costs about 146 bottles of Oud. Whichever store you use, the gap
          is the whole point of an inspired fragrance: the scent family of a famous perfume at a
          price that does not need a special occasion.
        </p>
        <p className="text-gray-700 mb-4">
          The gap does not mean Oud is the same perfume for less money. It means Oud gives you the
          family, the rosewood and cardamom opening, the oud and sandalwood heart, the tonka and
          amber base, without the original&rsquo;s exact formula and without its Chinese pepper,
          vetiver, and vanilla. Whether that trade is worth it depends on what you want the
          perfume for. If you want the style, the family is enough. If you want the exact original,
          no inspired version will do, at any price.
        </p>
        <p className="text-gray-700">
          Per millilitre, the gap is the same story. Oud at 150 EGP for 100ml is 1.50 EGP per
          millilitre. Oud Wood at 44,100 EGP for 100ml is 441 EGP per millilitre at Ramfa, and
          about 219 EGP per millilitre at Mai&rsquo;s price. A spray is about a tenth of a
          millilitre, so one spray of Oud Wood costs about 44 EGP at Ramfa&rsquo;s price and about
          22 EGP at Mai&rsquo;s, and one spray of Oud costs about 0.15 EGP. The arithmetic does not
          change the smell. It changes what the smell costs you.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The notes, side by side</h2>
        <p className="text-gray-700 mb-4">
          A fragrance is its notes. Here are the two lists. Oud&rsquo;s six notes come from
          Aura&rsquo;s own catalog. Oud Wood&rsquo;s nine come from the fragrance references that
          list it.
        </p>
        <p className="text-gray-700 mb-4">
          <strong>Oud.</strong> Top: rosewood, cardamom. Heart: oud, sandalwood. Base: tonka,
          amber.
        </p>
        <p className="text-gray-700 mb-4">
          <strong>Oud Wood.</strong> Top: rosewood, cardamom, Chinese pepper. Heart: oud,
          sandalwood, vetiver. Base: tonka bean, vanilla, amber.
        </p>
        <p className="text-gray-700">
          Six notes are shared: rosewood, cardamom, oud, sandalwood, tonka, amber. Three notes in
          Oud Wood are not in Oud: Chinese pepper, vetiver, and vanilla. Chinese pepper gives the
          original its dry, spicy edge in the opening. Vetiver gives the heart its earthy,
          root-like wood. Vanilla softens the base. Oud has the rosewood, the cardamom, the oud,
          and the warm amber base. It does not have the pepper, the vetiver, or the vanilla. That
          is the difference you are most likely to notice.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">What &ldquo;inspired by&rdquo; means</h2>
        <p className="text-gray-700 mb-4">
          Aura Oud is inspired by Tom Ford Oud Wood. That sentence has a precise meaning here. It
          means the perfumers used Oud Wood as the reference for the scent family: rosewood and
          cardamom at the top, oud and sandalwood in the middle, tonka and amber at the base. It
          does not mean Oud is Oud Wood in a different bottle. It is a different perfume, made by a
          different house, with a different formula. Aura is not affiliated with Tom Ford, and Tom
          Ford does not make Oud.
        </p>
        <p className="text-gray-700">
          We do not claim a similarity percentage. We do not measure one, and a number would
          pretend to a precision nobody can defend. What we can say, and what the note lists above
          show, is that the two share a family and six notes, and differ in three. If you want the
          exact original, buy the original. If you want the family at 150 EGP, Oud is the honest
          way to get it.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Who should buy which</h2>
        <p className="text-gray-700 mb-4">
          Buy Oud if you want to wear this style of scent every day without thinking about the
          price. Buy it if you are curious about the Oud Wood family and want to try the shape of
          it before spending more. Buy it if you want a gift that smells expensive and costs 150
          EGP. It is also the low-risk way to learn whether this family suits your skin, before you
          spend tens of thousands of pounds on a bottle you have never worn.
        </p>
        <p className="text-gray-700">
          Buy Oud Wood if you want the exact original: the Chinese pepper, the vetiver, the
          vanilla, the Tom Ford bottle, and the name. Buy it if you have worn it before and you
          know the difference matters to you. Buy it if the bottle itself, and what it stands for,
          is part of what you are paying for. There is no wrong answer. There is only the question
          of what the extra tens of thousands of pounds are worth to you, at whichever store you
          would buy it.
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
          Aura Rose costs 95 EGP. Baccarat Rouge 540 Extrait 70ml was listed at 37,500 EGP at
          Ramfa and 26,877 EGP at Mai Pharmacy on sale the same day. That puts Rose at about 0.25%
          to 0.35% of the original&rsquo;s listed price, depending on the store.{' '}
          <Link
            to="/rose-vs-baccarat-rouge-540"
            className="text-indigo-600 font-medium hover:underline"
          >
            Read the Rose vs Baccarat Rouge 540 test
          </Link>
          . The pattern is the same: the inspired version costs well under 1% of the
          original&rsquo;s listed price in Egypt.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">How to buy Oud</h2>
        <p className="text-gray-700 mb-4">
          Aura Oud costs 150 EGP, in 50ml and 100ml. You can order it from the Aura store or on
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
            Order Oud on WhatsApp (150 EGP)
          </a>
          <Link
            to="/perfume/aura-oud--3"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
          >
            See Aura Oud — 150 EGP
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
          Prices checked 12 December 2026: Aura&rsquo;s own catalog for Oud (150 EGP); Ramfa Beauty
          (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co) for the originals, read live by
          Aura&rsquo;s price monitor. Oud Wood notes as listed by fragrance references; Oud notes
          from Aura&rsquo;s catalog. Prices change. Check the store before you buy.
        </p>
        <p className="text-gray-700">
          <Link to="/shop/unisex" className="text-indigo-600 font-medium hover:underline">
            Shop unisex fragrances
          </Link>
          {' · '}
          <Link to="/noir-vs-creed-aventus" className="text-indigo-600 font-medium hover:underline">
            Noir vs Aventus
          </Link>
          {' · '}
          <Link
            to="/rose-vs-baccarat-rouge-540"
            className="text-indigo-600 font-medium hover:underline"
          >
            Rose vs Baccarat Rouge 540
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
