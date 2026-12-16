import React from "react";
import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { formatDate, formatFCFA, getInitials } from "@/lib/format";
import { computeLineTotal, computeTotals } from "@/lib/invoice/totals";
import {
  getEffectiveStatus,
  type ClientRecord,
  type CompanySettings,
  type InvoiceRecord,
} from "@/lib/data/mock-store";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#18181B",
    backgroundColor: "#FFFFFF",
    paddingTop: 36,
    paddingBottom: 42,
    paddingHorizontal: 38,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E7E7E9",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  logoBox: {
    width: 34,
    height: 34,
    borderRadius: 7,
    backgroundColor: "#F2542D",
    alignItems: "center",
    justifyContent: "center",
  },
  logoImageWrap: {
    width: 36,
    height: 36,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "#E7E7E9",
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: {
    width: 30,
    height: 30,
    objectFit: "contain",
  },
  logoMonogram: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
  },
  companyName: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
  },
  companyTaxId: {
    fontSize: 8.5,
    color: "#71717A",
    marginTop: 2,
  },
  subjectTitle: {
    fontSize: 15,
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
    marginTop: 4,
    maxWidth: 340,
  },
  invoiceNumber: {
    fontSize: 9.5,
    color: "#71717A",
    marginTop: 3,
  },
  invoiceNumberStrong: {
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
  },
  headerRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  docTypePill: {
    backgroundColor: "#F4F4F5",
    borderWidth: 1,
    borderColor: "#E7E7E9",
    borderRadius: 5,
    paddingVertical: 4,
    paddingHorizontal: 8,
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
    textTransform: "uppercase",
  },
  statusPillsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  paidBadge: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 99,
    paddingVertical: 3,
    paddingHorizontal: 9,
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: "#047857",
  },
  sentBadge: {
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 99,
    paddingVertical: 3,
    paddingHorizontal: 9,
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: "#D9431E",
  },
  overdueBadge: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 99,
    paddingVertical: 3,
    paddingHorizontal: 9,
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: "#B91C1C",
  },
  partialBadge: {
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 99,
    paddingVertical: 3,
    paddingHorizontal: 8,
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#B45309",
  },
  datesBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E7E7E9",
    fontSize: 9.5,
  },
  mutedLabel: {
    color: "#71717A",
  },
  boldValue: {
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
  },
  partiesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E7E7E9",
  },
  partyCol: {
    width: "48%",
  },
  partyColRight: {
    width: "48%",
    alignItems: "flex-end",
  },
  sectionEyebrow: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#71717A",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  partyLine: {
    fontSize: 9.2,
    color: "#52525B",
    marginTop: 2,
  },
  partyLineRight: {
    fontSize: 9.2,
    color: "#52525B",
    marginTop: 2,
    textAlign: "right",
  },
  table: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E7E7E9",
    borderRadius: 6,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F4F4F5",
    borderBottomWidth: 1,
    borderBottomColor: "#E7E7E9",
    paddingVertical: 7,
    paddingHorizontal: 10,
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#52525B",
    textTransform: "uppercase",
  },
  tableRowOdd: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#ECECEF",
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 9.2,
  },
  tableRowEven: {
    flexDirection: "row",
    backgroundColor: "#F7F7F9",
    borderBottomWidth: 1,
    borderBottomColor: "#ECECEF",
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 9.2,
  },
  colIndex: {
    width: "7%",
    color: "#71717A",
  },
  colDesc: {
    width: "47%",
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
    paddingRight: 8,
  },
  colQty: {
    width: "10%",
    textAlign: "right",
    color: "#52525B",
  },
  colUnit: {
    width: "18%",
    textAlign: "right",
    color: "#52525B",
  },
  colTotal: {
    width: "18%",
    textAlign: "right",
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
  },
  totalsWrap: {
    alignItems: "flex-end",
    marginTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E7E7E9",
  },
  totalsBox: {
    width: 225,
    gap: 5,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 9.5,
  },
  totalDivider: {
    borderTopWidth: 1,
    borderTopColor: "#E7E7E9",
    paddingTop: 6,
    marginTop: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  grandTotalLabel: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
  },
  grandTotalValue: {
    fontSize: 12.5,
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
  },
  paidStatusBox: {
    marginTop: 4,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 9,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paidStatusText: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#047857",
  },
  remainingStatusBox: {
    marginTop: 4,
    backgroundColor: "#FFF1EB",
    borderWidth: 1,
    borderColor: "#FBD5C5",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 9,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  remainingStatusText: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: "#C93B18",
  },
  notesWrap: {
    marginTop: 14,
  },
  notesText: {
    fontSize: 9,
    color: "#52525B",
    lineHeight: 1.45,
  },
  paymentBox: {
    marginTop: 14,
    backgroundColor: "#FAFAFA",
    borderWidth: 1,
    borderColor: "#E7E7E9",
    borderRadius: 6,
    padding: 10,
  },
  paymentGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 4,
  },
  paymentCol: {
    width: "32%",
  },
  paymentMethodLabel: {
    fontSize: 8,
    color: "#71717A",
  },
  paymentMethodValue: {
    fontSize: 8.8,
    fontFamily: "Helvetica-Bold",
    color: "#18181B",
    marginTop: 2,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 38,
    right: 38,
    borderTopWidth: 1,
    borderTopColor: "#F4F4F5",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: "#A1A1AA",
  },
});

export interface InvoicePdfProps {
  invoice: InvoiceRecord;
  client?: ClientRecord;
  company: CompanySettings;
}

export function InvoicePdfDocument({
  invoice,
  client,
  company,
}: InvoicePdfProps) {
  const totals = computeTotals({
    items: invoice.items,
    discount: invoice.discount,
    taxEnabled: false,
    taxRate: 0,
  });
  const effectiveStatus = getEffectiveStatus(invoice);
  const balanceDue = Math.max(0, totals.total - invoice.amountPaid);
  const isPartial = invoice.amountPaid > 0 && balanceDue > 0;

  const canRenderLogoImage =
    Boolean(company.logoDataUrl) &&
    (company.logoDataUrl!.startsWith("data:image/png") ||
      company.logoDataUrl!.startsWith("data:image/jpeg") ||
      company.logoDataUrl!.startsWith("data:image/jpg"));

  return (
    <Document
      title={`Facture ${invoice.number ?? invoice.id}`}
      author={company.name}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <View style={styles.brandRow}>
              {canRenderLogoImage ? (
                <View style={styles.logoImageWrap}>
                  {/* eslint-disable-next-line jsx-a11y/alt-text */}
                  <Image src={company.logoDataUrl!} style={styles.logoImage} />
                </View>
              ) : (
                <View style={styles.logoBox}>
                  <Text style={styles.logoMonogram}>
                    {getInitials(company.name)}
                  </Text>
                </View>
              )}
              <View>
                <Text style={styles.companyName}>{company.name}</Text>
                {company.taxId ? (
                  <Text style={styles.companyTaxId}>{company.taxId}</Text>
                ) : null}
              </View>
            </View>

            <Text style={styles.subjectTitle}>
              {invoice.subject.trim() || "Facture"}
            </Text>
            <Text style={styles.invoiceNumber}>
              N° de facture :{" "}
              <Text style={styles.invoiceNumberStrong}>
                {invoice.number ?? invoice.id}
              </Text>
            </Text>
          </View>

          <View style={styles.headerRight}>
            <Text style={styles.docTypePill}>Facture FCFA</Text>
            <View style={styles.statusPillsRow}>
              {effectiveStatus === "paid" ? (
                <Text style={styles.paidBadge}>PAYÉE</Text>
              ) : effectiveStatus === "overdue" ? (
                <Text style={styles.overdueBadge}>EN RETARD</Text>
              ) : (
                <Text style={styles.sentBadge}>ENVOYÉE</Text>
              )}
              {isPartial ? (
                <Text style={styles.partialBadge}>PARTIEL</Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* Dates */}
        <View style={styles.datesBar}>
          <Text>
            <Text style={styles.mutedLabel}>Date d&apos;émission : </Text>
            <Text style={styles.boldValue}>{formatDate(invoice.issueDate)}</Text>
          </Text>
          <Text>
            <Text style={styles.mutedLabel}>Date d&apos;échéance : </Text>
            <Text style={styles.boldValue}>{formatDate(invoice.dueDate)}</Text>
          </Text>
        </View>

        {/* Parties */}
        <View style={styles.partiesRow}>
          <View style={styles.partyCol}>
            <Text style={styles.sectionEyebrow}>Émetteur</Text>
            <Text style={styles.boldValue}>{company.name}</Text>
            {company.address ? (
              <Text style={styles.partyLine}>{company.address}</Text>
            ) : null}
            <Text style={styles.partyLine}>
              {company.city}
              {company.country ? `, ${company.country}` : ""}
            </Text>
            {company.phone ? (
              <Text style={styles.partyLine}>{company.phone}</Text>
            ) : null}
            {company.email ? (
              <Text style={styles.partyLine}>{company.email}</Text>
            ) : null}
          </View>

          <View style={styles.partyColRight}>
            <Text style={styles.sectionEyebrow}>Facturé à</Text>
            <Text style={styles.boldValue}>
              {client?.company || client?.name || "Client"}
            </Text>
            {client?.company && client?.name ? (
              <Text style={styles.partyLineRight}>{client.name}</Text>
            ) : null}
            {client?.address ? (
              <Text style={styles.partyLineRight}>{client.address}</Text>
            ) : null}
            {client?.city ? (
              <Text style={styles.partyLineRight}>{client.city}</Text>
            ) : null}
            {client?.phone ? (
              <Text style={styles.partyLineRight}>{client.phone}</Text>
            ) : null}
            {client?.email ? (
              <Text style={styles.partyLineRight}>{client.email}</Text>
            ) : null}
          </View>
        </View>

        {/* Line Items */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colIndex}>#</Text>
            <Text style={styles.colDesc}>Désignation</Text>
            <Text style={styles.colQty}>Qté</Text>
            <Text style={styles.colUnit}>Prix unit.</Text>
            <Text style={styles.colTotal}>Montant</Text>
          </View>

          {invoice.items.map((item, idx) => {
            const lineTotal = computeLineTotal(item.quantity, item.unitPrice);
            return (
              <View
                key={item.id}
                style={idx % 2 === 0 ? styles.tableRowOdd : styles.tableRowEven}
              >
                <Text style={styles.colIndex}>{idx + 1}</Text>
                <Text style={styles.colDesc}>{item.description}</Text>
                <Text style={styles.colQty}>{item.quantity}</Text>
                <Text style={styles.colUnit}>{formatFCFA(item.unitPrice)}</Text>
                <Text style={styles.colTotal}>{formatFCFA(lineTotal)}</Text>
              </View>
            );
          })}
        </View>

        {/* Totals */}
        <View style={styles.totalsWrap}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text style={styles.mutedLabel}>Sous-total</Text>
              <Text style={styles.boldValue}>{formatFCFA(totals.subtotal)}</Text>
            </View>

            {totals.discount > 0 ? (
              <View style={styles.totalRow}>
                <Text style={styles.mutedLabel}>Remise</Text>
                <Text style={{ fontFamily: "Helvetica-Bold", color: "#047857" }}>
                  -{formatFCFA(totals.discount)}
                </Text>
              </View>
            ) : null}

            <View style={styles.totalDivider}>
              <Text style={styles.grandTotalLabel}>Total</Text>
              <Text style={styles.grandTotalValue}>
                {formatFCFA(totals.total)}
              </Text>
            </View>

            {balanceDue > 0 ? (
              <>
                <View style={styles.totalRow}>
                  <Text style={{ color: "#047857" }}>Déjà encaissé</Text>
                  <Text
                    style={{
                      fontFamily: "Helvetica-Bold",
                      color: "#047857",
                    }}
                  >
                    {formatFCFA(invoice.amountPaid)}
                  </Text>
                </View>
                <View style={styles.remainingStatusBox}>
                  <Text style={styles.remainingStatusText}>Reste à payer</Text>
                  <Text style={styles.remainingStatusText}>
                    {formatFCFA(balanceDue)}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.paidStatusBox}>
                <Text style={styles.paidStatusText}>Montant réglé</Text>
                <Text style={styles.paidStatusText}>
                  {formatFCFA(totals.total)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Notes */}
        {invoice.notes?.trim() ? (
          <View style={styles.notesWrap}>
            <Text style={styles.sectionEyebrow}>Notes & conditions</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </View>
        ) : null}

        {/* Payment Info */}
        <View style={styles.paymentBox}>
          <Text style={styles.sectionEyebrow}>Informations de paiement</Text>
          <View style={styles.paymentGrid}>
            <View style={styles.paymentCol}>
              <Text style={styles.paymentMethodLabel}>Wave Business</Text>
              <Text style={styles.paymentMethodValue}>
                {company.paymentInfo.wave || "—"}
              </Text>
            </View>
            <View style={styles.paymentCol}>
              <Text style={styles.paymentMethodLabel}>Orange Money</Text>
              <Text style={styles.paymentMethodValue}>
                {company.paymentInfo.orangeMoney || "—"}
              </Text>
            </View>
            <View style={styles.paymentCol}>
              <Text style={styles.paymentMethodLabel}>Virement bancaire</Text>
              <Text style={styles.paymentMethodValue}>
                {company.paymentInfo.bank || "—"}
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>{company.name}</Text>
          <Text>
            {balanceDue > 0
              ? "Facture partiellement payée — Montants en FCFA (UEMOA)"
              : "Facture payée — Montants en FCFA (UEMOA)"}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
