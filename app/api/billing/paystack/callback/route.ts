import { verifyAndApplyPaystackPayment } from "@/lib/paystack-billing";

export const runtime = "edge";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference") || "";
  const result = reference ? await verifyAndApplyPaystackPayment(reference) : { ok: false };
  url.pathname = "/dashboard/estate";
  url.search = result.ok ? "?billing=success" : "?billing=failed";
  return Response.redirect(url, 303);
}
