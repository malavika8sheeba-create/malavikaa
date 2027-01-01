import React from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {COLLECTIONS} from '../data/catalog';
import {JewelryImage} from '../components/JewelryImage';

export const CollectionsPage: React.FC = () => {
  return (
    <div className="bg-[#FAF9F6]">
      <section className="border-b border-[#E7E5E4] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-8 sm:py-20">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#937343] uppercase">
            Editorial Capsules
          </p>
          <h1 className="mt-2 font-serif text-[38px] leading-tight font-medium text-[#1C1917] sm:text-[48px]">
            Curated Collections
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#78716C]">
            Four distinct material studies exploring brushed gold, micro-pavé brilliance, seamless daily forms, and cool architectural platinum.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1360px] space-y-10 px-4 py-14 sm:px-8 sm:py-20">
        {COLLECTIONS.map((col, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <article
              key={col.slug}
              className="grid grid-cols-1 items-stretch border border-[#E7E5E4] bg-white lg:grid-cols-12"
            >
              <div
                className={`lg:col-span-7 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
              >
                <JewelryImage frame={col.image} aspectClass="aspect-[4/3] lg:h-full lg:aspect-auto" />
              </div>

              <div
                className={`flex flex-col justify-center p-8 sm:p-12 lg:col-span-5 ${
                  reversed ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <p className="text-[11px] font-medium tracking-[0.1em] text-[#78716C]">
                  <span>0{idx + 1}.</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums">{col.pieceCount} pieces</span>
                </p>
                <h2 className="mt-3 font-serif text-[34px] leading-tight font-medium text-[#1C1917]">
                  {col.title}
                </h2>
                <p className="mt-1 text-xs font-medium tracking-[0.04em] text-[#937343]">
                  {col.subtitle}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#78716C]">
                  {col.description}
                </p>

                <div className="mt-8">
                  <Link
                    to={`/shop?collection=${col.slug}`}
                    className="inline-flex items-center gap-2 bg-[#1C1917] px-7 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#937343]"
                  >
                    <span>Explore {col.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
