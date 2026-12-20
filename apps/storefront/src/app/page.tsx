import { headers } from "next/headers";
import StorefrontPage from "./[slug]/page";
import { WinWholesaleShop } from "../components/wholesale/WinWholesaleShop";
import { loadHomepageData } from "../lib/homepage";

export default async function RootStorefrontPage({
  searchParams,
}: {
  searchParams?: { search?: string };
}) {
  const headersList = headers();
  const tenantSlug = headersList.get("x-tenant-slug");

  // If a tenant subdomain is provided, render their individual retail store.
  // Otherwise, render the main wholesale / reseller homepage.
  if (!tenantSlug) {
    const { content, faqs } = await loadHomepageData();
    return <WinWholesaleShop content={content} faqs={faqs} />;
  }

  return <StorefrontPage params={{ slug: tenantSlug }} searchParams={searchParams} />;
}
