import SEOHead from '../components/SEOHead';
import { Link } from 'react-router-dom';
import { SITE_URL, absoluteUrl } from '../utils/absoluteUrl';

const PAGE_URL = `${SITE_URL}/noir-vs-creed-aventus`;
const NOIR_URL = `${SITE_URL}/perfume/aura-noir--1`;
const NOIR_IMAGE = absoluteUrl('/images/perfumes/aura_noir.png');
const WHATSAPP_ORDER_URL =
  'https://wa.me/201030769960?text=Hi%20Aura%20Perfumes%2C%20I%20want%20to%20order%20Aura%20Noir%20(120%20EGP).%20Please%20confirm%20availability%20and%20delivery.';

const PRODUCT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Aura Noir',
  description:
    'Aura Noir is a fragrance inspired by Creed Aventus. Same fragrance family, never the same experience. 120 EGP.',
  image: [NOIR_IMAGE],
  sku: 'AURA-1',
  brand: { '@type': 'Brand', name: 'Aura Perfumes' },
  category: "Men's fragrances",
  url: NOIR_URL,
  offers: {
    '@type': 'Offer',
    url: NOIR_URL,
    priceCurrency: 'EGP',
    price: '120.00',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: 'Aura Perfumes' },
  },
};

const FAQ_ITEMS = [
  {
    q: 'Is Aura Noir the same perfume as Creed Aventus?',
    a: 'No. Noir is inspired by Aventus. It shares the same fragrance family and nine of the twelve notes listed for Aventus, but it is a different perfume made by a different house. It is not affiliated with Creed, and it does not smell identical.',
  },
  {
    q: 'How much cheaper is Noir than Aventus?',
    a: 'Noir costs 120 EGP. Creed Aventus Eau de Parfum 100ml cost 28,850 EGP at Ramfa Beauty in Egypt on 11 December 2026. Noir is about 0.4% of that price. Aventus costs about 240 times more.',
  },
  {
    q: 'What notes does Aura Noir have?',
    a: 'Top: pineapple, bergamot, apple. Heart: patchouli, jasmine, rose. Base: musk, oakmoss, vanilla. These are the nine notes in Aura’s own catalog.',
  },
  {
    q: 'What does Noir leave out compared with Aventus?',
    a: 'Three notes: blackcurrant, birch, and ambergris. Blackcurrant is the tart snap in the opening, birch is the dry smoky wood in the heart, and ambergris is the warm depth in the base.',
  },
  {
    q: 'Can I return Noir if I do not like it?',
    a: 'Yes, within 14 days of delivery, if the bottle is unopened and in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned unless there is a manufacturing defect.',
  },
  {
    q: 'Where do the original prices on this page come from?',
    a: 'Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co), checked 11 December 2026. Prices change. Where two stores list different prices for the same bottle — Tom Ford Oud Wood 100ml was 44,100 EGP at Ramfa Beauty and 21,855 EGP at Mai Pharmacy, both checked 12 December 2026 — we list both, with the store, rather than picking one.',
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

export default function NoirVsAventus() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16" dir="ltr" lang="en">
      <SEOHead
        title="Aura Noir vs Creed Aventus: The Honest Value Test"
        description="Aura Noir costs 120 EGP. Creed Aventus EDP 100ml is 28,850 EGP at Ramfa Beauty, checked 11 Dec 2026. Same family, never the same scent."
        keywords="Creed Aventus dupe, Aura Noir, Aventus alternative, cheap Aventus, Noir vs Aventus"
        ogUrl="/noir-vs-creed-aventus"
        ogType="article"
        canonicalUrl="/noir-vs-creed-aventus"
        locale="en_US"
        hreflangs={[
          { lang: 'en', href: PAGE_URL },
          { lang: 'x-default', href: PAGE_URL },
        ]}
        schema={[PRODUCT_SCHEMA, FAQ_SCHEMA]}
      />

      <div className="mb-10">
        <h1 className="text-4xl font-serif font-bold text-gray-900 mb-4">
          Aura Noir vs Creed Aventus: 120 EGP vs 28,850 EGP
        </h1>
        <p className="text-xl text-gray-600">
          Same fragrance family. Never the same experience. Here are the numbers, the notes, and
          what to expect. Prices checked 11 December 2026.
        </p>
      </div>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The short answer</h2>
        <p className="text-gray-700 mb-4">
          Aura Noir costs 120 EGP. Creed Aventus Eau de Parfum 100ml costs 28,850 EGP at Ramfa
          Beauty in Egypt, checked 11 December 2026. That makes Noir about 0.4% of the price of
          Aventus. Put the other way, Aventus costs about 240 times what Noir costs. Noir is
          inspired by Aventus. It shares the same fragrance family and nine of the twelve notes
          listed for Aventus. It is not Aventus, it is not made by Creed, and it does not smell
          identical. This page gives you the numbers and the notes so you can decide whether the
          family resemblance is worth 120 EGP to you, and whether the original is worth 28,850
          EGP.
        </p>
      </section>

      <div className="mb-10">
        <a
          href={WHATSAPP_ORDER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 font-bold text-white transition-opacity hover:opacity-90 sm:w-auto"
        >
          Order Noir on WhatsApp (120 EGP)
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
              <th className="border-b border-gray-200 py-2 text-left font-bold">Aura Noir</th>
              <th className="border-b border-gray-200 py-2 text-left font-bold">Creed Aventus</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Price</td>
              <td className="border-b border-gray-100 py-2 pr-2">120 EGP</td>
              <td className="border-b border-gray-100 py-2">28,850 EGP</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Size</td>
              <td className="border-b border-gray-100 py-2 pr-2">50ml / 100ml</td>
              <td className="border-b border-gray-100 py-2">Eau de Parfum, 100ml</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Where checked</td>
              <td className="border-b border-gray-100 py-2 pr-2">Aura Perfumes, own price</td>
              <td className="border-b border-gray-100 py-2">Ramfa Beauty, Egypt</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Checked</td>
              <td className="border-b border-gray-100 py-2 pr-2">11 December 2026</td>
              <td className="border-b border-gray-100 py-2">11 December 2026</td>
            </tr>
            <tr>
              <td className="border-b border-gray-100 py-2 pr-2">Ratio</td>
              <td className="border-b border-gray-100 py-2 pr-2">About 0.4% of Aventus</td>
              <td className="border-b border-gray-100 py-2">About 240 times Noir</td>
            </tr>
          </tbody>
        </table>
        <p className="text-gray-700">
          The Aventus price is the Eau de Parfum 100ml bottle at Ramfa Beauty, a sealed retail
          listing in Egypt. A second Ramfa listing, Aventus Cologne EDP 100ml, was 24,900 EGP on
          the same day. Prices change. These are the numbers on 11 December 2026.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">What 0.4% means</h2>
        <p className="text-gray-700 mb-4">
          0.4% is not a small discount. It is a different price universe. For the price of one
          bottle of Aventus EDP 100ml, you could buy about 240 bottles of Noir. That gap is the
          whole point of an inspired fragrance: the scent family of a famous perfume at a price
          that does not need a special occasion.
        </p>
        <p className="text-gray-700 mb-4">
          The gap does not mean Noir is the same perfume for less money. It means Noir gives you
          the family, the fruity opening, the floral heart, the mossy base, without the
          original&rsquo;s exact formula, its blackcurrant snap, its birch smoke, or its ambergris
          warmth. Whether that trade is worth it depends on what you want the perfume for. If
          you want the style, the family is enough. If you want the exact original, no inspired
          version will do, at any price.
        </p>
        <p className="text-gray-700">
          Per millilitre, the gap is the same story. Noir at 120 EGP for 100ml is 1.20 EGP per
          millilitre. Aventus at 28,850 EGP for 100ml is 288.50 EGP per millilitre. A spray is
          about a tenth of a millilitre, so one spray of Aventus costs about 29 EGP, and one
          spray of Noir costs about 0.12 EGP. The arithmetic does not change the smell. It
          changes what the smell costs you.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The notes, side by side</h2>
        <p className="text-gray-700 mb-4">
          A fragrance is its notes. Here are the two lists. Noir&rsquo;s nine notes come from
          Aura&rsquo;s own catalog. Aventus&rsquo;s twelve come from the fragrance references that
          list it, including Fragrantica.
        </p>
        <p className="text-gray-700 mb-4">
          <strong>Noir.</strong> Top: pineapple, bergamot, apple. Heart: patchouli, jasmine,
          rose. Base: musk, oakmoss, vanilla.
        </p>
        <p className="text-gray-700 mb-4">
          <strong>Aventus.</strong> Top: pineapple, blackcurrant, apple, bergamot. Heart: birch,
          patchouli, jasmine, rose. Base: musk, oakmoss, ambergris, vanilla.
        </p>
        <p className="text-gray-700">
          Nine notes are shared: pineapple, bergamot, apple, patchouli, jasmine, rose, musk,
          oakmoss, vanilla. Three notes in Aventus are not in Noir: blackcurrant, birch, and
          ambergris. Blackcurrant gives Aventus its tart snap at the opening. Birch gives it the
          dry, smoky wood in the heart, the note most people name when they describe Aventus.
          Ambergris gives the base its warm, salty depth. Noir has the fruit, the flowers, and
          the moss. It does not have the snap, the smoke, or the ambergris. That is the
          difference you are most likely to notice.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">What &ldquo;inspired by&rdquo; means</h2>
        <p className="text-gray-700 mb-4">
          Aura Noir is inspired by Creed Aventus. That sentence has a precise meaning here. It
          means the perfumers used Aventus as the reference for the scent family: fruity at the
          top, floral and woody in the middle, mossy and musky at the base. It does not mean Noir
          is Aventus in a different bottle. It is a different perfume, made by a different house,
          with a different formula. Aura is not affiliated with Creed, and Creed does not make
          Noir.
        </p>
        <p className="text-gray-700">
          We do not claim a similarity percentage. We do not measure one, and a number would
          pretend to a precision nobody can defend. What we can say, and what the note lists
          above show, is that the two share a family and nine notes, and differ in three. Even
          Aventus varies from batch to batch, so the original is not a single fixed smell either.
          If you want the exact original, buy the original. If you want the family at 120 EGP,
          Noir is the honest way to get it.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Who should buy which</h2>
        <p className="text-gray-700 mb-4">
          Buy Noir if you want to wear this style of scent every day without thinking about the
          price. Buy it if you are curious about the Aventus family and want to try the shape of
          it before spending more. Buy it if you want a gift that smells expensive and costs 120
          EGP. It is also the low-risk way to learn whether this family suits your skin, before
          you spend 28,850 EGP on a bottle you have never worn.
        </p>
        <p className="text-gray-700">
          Buy Aventus if you want the exact original: the blackcurrant, the birch, the ambergris,
          the Creed bottle, and the name. Buy it if you have worn Aventus before and you know
          the difference matters to you. Buy it if the bottle itself, and what it stands for,
          is part of what you are paying for. There is no wrong answer. There is only the
          question of what the extra 28,730 EGP is worth to you.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">The same pattern, two more pairs</h2>
        <p className="text-gray-700 mb-4">
          The same pattern holds across Aura&rsquo;s range. Aura Rose costs 95 EGP. Baccarat Rouge
          540 Extrait 70ml was listed at 37,500 EGP at Ramfa and 26,877 EGP at Mai Pharmacy on 11
          December 2026. Mai listed it on sale, down from 35,000 EGP. That puts Rose at about
          0.25% to 0.35% of the original&rsquo;s listed price, depending on the store.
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
        <h2 className="text-2xl font-bold text-gray-900 mb-3">How to buy Noir</h2>
        <p className="text-gray-700 mb-4">
          Aura Noir costs 120 EGP, in 50ml and 100ml. You can order it from the Aura store or on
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
            Order Noir on WhatsApp (120 EGP)
          </a>
          <Link
            to="/perfume/aura-noir--1"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
          >
            See Aura Noir — 120 EGP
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
          Prices checked 11 December 2026: Aura&rsquo;s own catalog for Noir (120 EGP); Ramfa Beauty
          (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co) for the originals, read live by
          Aura&rsquo;s price monitor. Aventus notes as listed by Fragrantica and other fragrance
          references; Noir notes from Aura&rsquo;s catalog. Prices change. Check the store before
          you buy.
        </p>
        <p className="text-gray-700">
          <Link to="/shop/men" className="text-indigo-600 font-medium hover:underline">
            Shop men&rsquo;s fragrances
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
