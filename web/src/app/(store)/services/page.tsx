import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getDb } from "@/db/client";
import { listServices } from "@/server/catalog";
import { formatNaira } from "@/lib/money";
import { env, whatsappLink } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description: "Wig installation, straightening, curl styling and glueless hairline customisation by Doreen in Owerri. See her work and prices, then book on WhatsApp.",
  alternates: { canonical: "/services" },
};

// The salon side of the business, kept apart from the wigs for sale:
// each service shows the owner's own work first, then her price list.
export default async function ServicesPage() {
  const services = await listServices(await getDb());

  return (
    <div className="page services-page">
      <div className="container">
        <div className="page-head">
          <div className="section-eyebrow">Salon services</div>
          <h1>Styling by Doreen</h1>
          <p>See the work, check the price, then book your slot on WhatsApp. Looking for a wig to buy? <Link href="/shop?category=wigs">Shop wigs</Link>.</p>
        </div>

        {services.length === 0 && <p className="notice">Services will be listed here soon. Message us on WhatsApp to book in the meantime.</p>}

        <div className="svc-list">
          {services.map(({ product: p, variants, images }) => {
            const wa = whatsappLink(`Hi Doreen! I'd like to book ${p.name}. ${env.siteUrl}/services#${p.slug}`);
            return (
              <section className="svc" id={p.slug} key={p.id} aria-labelledby={`${p.slug}-title`}>
                <div className={`svc-gallery svc-gallery-${Math.min(images.length, 5)}`}>
                  {images.slice(0, 5).map((img, i) => (
                    <figure key={img.id} className={i === 0 ? "svc-photo svc-photo-lead" : "svc-photo"}>
                      <Image src={img.url} alt={img.alt || p.name} fill sizes={i === 0 ? "(max-width: 860px) 92vw, 520px" : "(max-width: 860px) 45vw, 250px"} />
                    </figure>
                  ))}
                </div>
                <div className="svc-info">
                  <h2 id={`${p.slug}-title`}>{p.name}</h2>
                  <p className="svc-desc">{p.description}</p>
                  <table className="service-prices">
                    <caption className="sr-only">Prices for {p.name}</caption>
                    <tbody>
                      {variants.map((v) => (
                        <tr key={v.id}>
                          <th scope="row">{variants.length === 1 ? p.name : v.title}</th>
                          <td>{v.salePriceKobo !== null && <s>{formatNaira(v.priceKobo)}</s>} {formatNaira(v.salePriceKobo ?? v.priceKobo)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <a className="btn btn-primary" href={wa} target="_blank" rel="noopener">Book on WhatsApp</a>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
