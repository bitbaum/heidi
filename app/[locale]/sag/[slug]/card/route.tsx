import { ImageResponse } from "next/og";
import { OG_IMAGE_COLORS } from "@/lib/config/og-image";
import { phraseDisplay, sharedPhrase } from "../data";

const size = { width: 1200, height: 630 };

/**
 * The card a shared phrase unfurls into (SH01, SH05, SH08): the phrase big,
 * its meaning, the variety's name and the Heidi brand, 1200×630 PNG, drawn
 * here with Next's own ImageResponse and its bundled font. No paid service,
 * no outside font. A page's card never changes once made (the row is not
 * edited), and its address carries a hash of what it shows (`?v=`, SH05), so
 * it is cached for a day at the edge and in the browser.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug } = await params;
  const page = await sharedPhrase(slug);
  const display = page && phraseDisplay(page);
  if (!page || !display) return new Response(null, { status: 404 });
  const { phrase, meaning } = page;
  const big = phrase.length > 40 ? 64 : 88;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: OG_IMAGE_COLORS.paper,
          color: OG_IMAGE_COLORS.ink,
        }}
      >
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: OG_IMAGE_COLORS.inkMuted }}>
          {display.endonym}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: big, fontWeight: 700, lineHeight: 1.05, color: OG_IMAGE_COLORS.isogloss }}>{phrase}</div>
          {meaning && <div style={{ display: "flex", fontSize: 36, lineHeight: 1.3, maxWidth: 1000 }}>{meaning.length > 140 ? `${meaning.slice(0, 137)}…` : meaning}</div>}
        </div>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 600 }}>Heidi</div>
      </div>
    ),
    { ...size, headers: { "cache-control": "public, max-age=86400, s-maxage=86400, immutable" } },
  );
}
