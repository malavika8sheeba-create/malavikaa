import React, {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, Award, PackageCheck, RefreshCw, ShieldCheck} from 'lucide-react';
import {CATEGORIES, HERO_IMAGE, PRODUCTS} from '../data/catalog';
import {useStore} from '../context/StoreContext';
import type {SignatureGroup} from '../types';
import {JewelryImage} from '../components/JewelryImage';
import {ProductCard} from '../components/ProductCard';

const SIGNATURE_TABS: SignatureGroup[] = [
  'Best Sellers',
  'New Arrivals',
  'Minimalist Essentials',
];

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Certified Conflict-Free',
    description: 'Responsibly sourced diamonds & recycled precious metals.',
  },
  {
    icon: Award,
    title: 'Lifetime Warranty',
    description: 'Comprehensive atelier care for prongs, settings & polish.',
  },
  {
    icon: RefreshCw,
    title: '30-Day Free Returns',
    description: 'Complimentary exchanges and hassle-free returns.',
  },
  {
    icon: PackageCheck,
    title: 'Insured Shipping',
    description: 'Fully insured delivery in signature alabaster packaging.',
  },
];

export const HomePage: React.FC = () => {
  const {showToast} = useStore();
  const [activeTab, setActiveTab] = useState<SignatureGroup>('Best Sellers');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const signatureProducts = useMemo(() => {
    return PRODUCTS.filter((p) => p.signatureGroups.includes(activeTab)).slice(0, 6);
  }, [activeTab]);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showToast('Enter a valid email', 'Please check your email address and try again.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    showToast('Welcome to Zenvia', 'Private previews and atelier releases are on their way.');
  };

  return (
    <div className="bg-[#FAF9F6]">
      {/* Hero Section — Balanced editorial split */}
      <section className="border-b border-[#E7E5E4]">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-4 py-14 sm:px-8 lg:col-span-5 lg:py-24 lg:pr-12">
            <p className="text-[11px] font-medium tracking-[0.14em] text-[#937343] uppercase">
              Fine Jewelry Atelier
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2.5rem,4.4vw,4rem)] leading-[1.06] font-medium tracking-[-0.015em] text-[#1C1917]">
              Quiet permanence, sculpted in light.
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#78716C]">
              Architectural pieces cast in solid 18k gold, rose gold, sterling silver, and 950 platinum—designed to live effortlessly beside your daily rhythm.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-[#1C1917] px-7 py-3.5 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#937343] whitespace-nowrap shrink-0"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/collections"
                className="border-b border-[#1C1917]/30 py-1 text-xs font-medium tracking-[0.06em] text-[#1C1917] transition-colors hover:border-[#B08D57] hover:text-[#937343] whitespace-nowrap shrink-0"
              >
                View Curated Edits
              </Link>
            </div>
          </div>

          <div className="relative min-h-[340px] bg-[#F2F0EC] lg:col-span-7 lg:min-h-[560px]">
            <JewelryImage
              frame={{
                src: HERO_IMAGE,
                alt: 'Zenvia 18k yellow gold solitaire diamond ring and delicate chain necklace on warm travertine stone',
                objectPosition: '56% 50%',
              }}
              aspectClass="h-full w-full"
              priority
            />
          </div>
        </div>
      </section>

      {/* Category Showcase Grid */}
      <section className="mx-auto max-w-[1360px] px-4 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E7E5E4] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.12em] text-[#78716C] uppercase">
              Browse by Form
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] leading-tight font-medium text-[#1C1917] sm:text-[38px]">
              Signature Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] text-[#1C1917] hover:text-[#937343] whitespace-nowrap shrink-0"
          >
            <span>Shop all {PRODUCTS.length} pieces</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category.name}
              to={`/shop?category=${encodeURIComponent(category.name)}`}
              className="group flex flex-col border border-[#E7E5E4] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6D3D1] hover:shadow-[0_10px_28px_rgba(28,25,23,0.05)]"
            >
              <JewelryImage frame={category.image} aspectClass="aspect-[4/3]" />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-[#1C1917] transition-colors group-hover:text-[#937343]">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#78716C]">
                    {category.tagline}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium tracking-[0.06em] text-[#1C1917]">
                  <span>Explore</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Filterable Signature Pieces Showcase */}
      <section className="border-t border-[#E7E5E4] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#E7E5E4] pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-medium tracking-[0.12em] text-[#78716C] uppercase">
                Selected Works
              </p>
              <h2 className="mt-1.5 font-serif text-[32px] leading-tight font-medium text-[#1C1917] sm:text-[38px]">
                Signature Pieces
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter signature pieces"
              className="flex flex-wrap items-center gap-2 border border-[#E7E5E4] bg-[#FAF9F6] p-1"
            >
              {SIGNATURE_TABS.map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-xs font-medium tracking-[0.03em] whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#1C1917] text-[#FAF9F6]'
                        : 'text-[#78716C] hover:text-[#1C1917]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {signatureProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 border border-[#1C1917] px-8 py-3 text-xs font-medium tracking-[0.08em] text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-[#FAF9F6]"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="border-t border-b border-[#E7E5E4] bg-[#FAF9F6]">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 divide-y divide-[#E7E5E4] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {TRUST_ITEMS.map(({icon: Icon, title, description}) => (
            <div key={title} className="px-6 py-10 sm:px-8">
              <Icon className="h-5 w-5 stroke-[1.4] text-[#B08D57]" />
              <h3 className="mt-4 font-serif text-xl font-medium text-[#1C1917]">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#78716C]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Minimalist Newsletter Signup */}
      <section className="mx-auto max-w-[1360px] px-4 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#937343] uppercase">
            Atelier Dispatches
          </p>
          <h2 className="mt-3 font-serif text-[32px] leading-tight font-medium text-[#1C1917] sm:text-[38px]">
            Private access to new editions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#78716C]">
            Receive seasonal notes on limited releases, care guides, and complimentary sizing invitations. No clutter, strictly occasional.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
            noValidate
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (subscribed) setSubscribed(false);
              }}
              placeholder="Your email address"
              aria-label="Email address for newsletter"
              className="flex-1 border border-[#E7E5E4] bg-white px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#78716C]/70 focus:border-[#B08D57] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#1C1917] px-8 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#937343] whitespace-nowrap shrink-0"
            >
              {subscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
