import Link from "next/link";
import { getDb } from "@/db/client";
import { requireAdmin } from "@/server/auth";
import { ActionForm } from "@/components/ActionForm";
import { listAllPrices } from "@/server/admin";
import { saveBulkPricesAction } from "../../actions";

export const dynamic = "force-dynamic";

/** Every price on one page, saved in one go: wigs, combos, frontals and services. */
export default async function PricesPage() {
  const a = await requireAdmin();
  const rows = await listAllPrices(await getDb());
  const groups = [
    { title: "Wigs, combos & frontals", items: rows.filter((r) => r.kind === "physical") },
    { title: "Services", items: rows.filter((r) => r.kind === "service") },
  ];
  if (a.role !== "owner") return <><h1>Prices</h1><p className="notice">Only the store owner can change prices.</p></>;
  return (
    <>
      <h1>Prices</h1>
      <p className="muted">Change any price below, then press <strong>Save all prices</strong> once at the bottom. Type the amount in naira, e.g. <strong>35000</strong>. Leave <em>Sale price</em> empty for no sale. If a row has a mistake, nothing is saved and the message tells you which one.</p>
      <ActionForm action={saveBulkPricesAction} submitLabel="Save all prices" className="admin-form price-form">
        {groups.map((g) => g.items.length > 0 && (
          <div className="panel" key={g.title}>
            <h2 style={{ marginTop: 0 }}>{g.title}</h2>
            <div className="price-list">
              {g.items.map((r) => (
                <div className="price-row" key={r.id}>
                  <div className="price-row__name">
                    <Link className="mini-link" href={`/admin/products/${r.productId}`}>{r.productName}</Link>
                    {r.title !== "Default" && <span className="muted"> · {r.title}</span>}
                    {r.status !== "published" && <span className="badge warn" style={{ marginLeft: 6 }}>hidden</span>}
                  </div>
                  <input type="hidden" name="id" value={r.id} />
                  <label className="fld"><span>Price ₦</span>
                    <input name={`price_${r.id}`} inputMode="numeric" defaultValue={String(r.priceKobo / 100)} required aria-label={`Price for ${r.productName} ${r.title}`} />
                  </label>
                  <label className="fld"><span>Sale price ₦</span>
                    <input name={`sale_${r.id}`} inputMode="numeric" defaultValue={r.salePriceKobo != null ? String(r.salePriceKobo / 100) : ""} placeholder="none" aria-label={`Sale price for ${r.productName} ${r.title}`} />
                  </label>
                </div>
              ))}
            </div>
          </div>
        ))}
      </ActionForm>
    </>
  );
}
