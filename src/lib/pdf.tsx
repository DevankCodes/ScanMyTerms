/**
 * Server-side PDF report — mirrors the Flutter PdfExportService layout
 * (header with score ring, must-read, benefits/concerns, summary).
 */
import "server-only";
import {
  Document, Page, Text, View, StyleSheet, renderToBuffer,
} from "@react-pdf/renderer";
import { scoreLabel } from "./document-types";
import type { ScanReport } from "./types";

const ACCENT = "#2563EB";
const SAFE = "#16A34A";
const MODERATE = "#D97706";
const RISKY = "#DC2626";
const sc = (s: number) => (s >= 75 ? SAFE : s >= 50 ? MODERATE : RISKY);

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: "#101418", fontFamily: "Helvetica" },
  brand: { fontSize: 11, color: ACCENT, fontWeight: "bold" },
  title: { fontSize: 22, fontWeight: "bold", marginTop: 4 },
  meta: { fontSize: 8, color: "#6B7280" },
  ring: { width: 80, height: 80, borderRadius: 40, borderWidth: 4,
    alignItems: "center", justifyContent: "center" },
  score: { fontSize: 24, fontWeight: "bold" },
  section: { fontSize: 10, color: ACCENT, fontWeight: "bold", marginTop: 14,
    marginBottom: 4, letterSpacing: 1 },
  body: { fontSize: 10, lineHeight: 1.5 },
  alert: { borderWidth: 1, borderRadius: 6, padding: 8, marginBottom: 6 },
  alertTitle: { fontSize: 10, fontWeight: "bold" },
  bullet: { fontSize: 9.5, marginBottom: 3, lineHeight: 1.4 },
  row: { flexDirection: "row", justifyContent: "space-between",
    alignItems: "flex-start" },
  col: { flex: 1 },
  footer: { position: "absolute", bottom: 24, left: 40, right: 40,
    fontSize: 7, color: "#9CA3AF", textAlign: "center" },
});

const DISCLAIMER =
  "Scan My Terms provides AI-generated summaries for informational purposes only and does not constitute legal advice.";

export async function renderReportPdf(r: ScanReport): Promise<Buffer> {
  const color = sc(r.trustScore.overall);
  const doc = (
    <Document title={`Scan My Terms — ${r.documentTitle}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.row}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={styles.brand}>Scan My Terms</Text>
            <Text style={styles.title}>{r.documentTitle}</Text>
            <Text style={styles.meta}>{r.source}</Text>
            <Text style={styles.meta}>
              {r.readerRole} perspective · {new Date(r.scannedAt).toLocaleString()}
            </Text>
          </View>
          <View style={[styles.ring, { borderColor: color }]}>
            <Text style={[styles.score, { color }]}>{r.trustScore.overall}</Text>
            <Text style={{ fontSize: 8, color: "#6B7280" }}>
              /100 {scoreLabel(r.trustScore.overall)}
            </Text>
          </View>
        </View>
        <Text style={[styles.body, { marginTop: 8, color: "#374151" }]}>
          {r.trustScore.rationale}
        </Text>

        <Text style={styles.section}>WHAT IS THIS</Text>
        <Text style={styles.body}>{r.whatIsThis}</Text>

        <Text style={styles.section}>QUICK SUMMARY</Text>
        <Text style={styles.body}>{r.summary30s}</Text>

        {r.mustRead.length > 0 && (
          <>
            <Text style={styles.section}>READ THESE YOURSELF</Text>
            {r.mustRead.map((a, i) => (
              <View key={i} style={[styles.alert, { borderColor: sc(a.severity === "high" ? 0 : a.severity === "medium" ? 50 : 80) }]}>
                <Text style={styles.alertTitle}>
                  {a.severity.toUpperCase()} · {a.title}
                </Text>
                <Text style={styles.body}>{a.detail}</Text>
                {!!a.whyItMatters && (
                  <Text style={[styles.body, { color: "#6B7280" }]}>
                    Why it matters: {a.whyItMatters}
                  </Text>
                )}
              </View>
            ))}
          </>
        )}

        <View style={[styles.row, { marginTop: 10 }]}>
          <View style={styles.col}>
            <Text style={styles.section}>BENEFITS</Text>
            {r.benefits.map((b, i) => (
              <Text key={i} style={styles.bullet}>• {b}</Text>
            ))}
          </View>
          <View style={{ width: 16 }} />
          <View style={styles.col}>
            <Text style={styles.section}>CONCERNS</Text>
            {r.concerns.map((c, i) => (
              <Text key={i} style={styles.bullet}>• {c}</Text>
            ))}
          </View>
        </View>

        {r.recommendedActions.length > 0 && (
          <>
            <Text style={styles.section}>RECOMMENDED ACTIONS</Text>
            {r.recommendedActions.map((a, i) => (
              <Text key={i} style={styles.bullet}>• {a}</Text>
            ))}
          </>
        )}

        <Text style={styles.section}>DETAILED SUMMARY</Text>
        <Text style={styles.body}>{r.summaryDetailed}</Text>

        <Text style={styles.footer} fixed>{DISCLAIMER}</Text>
      </Page>
    </Document>
  );
  return renderToBuffer(doc);
}
