
import { NextResponse } from 'next/server';

/**
 * @fileOverview Local sample API for development testing of the exchange rate configuration.
 * Returns a fixed set of mock currency data.
 */

export async function GET() {
  const rates = [
    { code: "USD", buying: "115.4200", selling: "117.7284" },
    { code: "EUR", buying: "121.3400", selling: "123.7668" },
    { code: "GBP", buying: "145.2100", selling: "148.1142" },
    { code: "AED", buying: "31.4200", selling: "32.0484" },
    { code: "SAR", buying: "30.7600", selling: "31.3752" },
    { code: "ETB", buying: "1.0000", selling: "1.0000" }
  ];

  return NextResponse.json(rates);
}
