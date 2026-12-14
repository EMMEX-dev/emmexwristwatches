import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference") ?? request.nextUrl.searchParams.get("trxref");
  if (!reference) {
    return NextResponse.redirect(new URL("/account/orders?error=Payment+reference+missing", request.url));
  }

  const confirmationUrl = new URL("/payment/confirmation", request.url);
  confirmationUrl.searchParams.set("reference", reference);
  return NextResponse.redirect(confirmationUrl);
}
