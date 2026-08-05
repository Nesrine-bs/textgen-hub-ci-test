package com.neoxam.batch;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Service de traitement par lot des rapports — module Java de TextGen Hub.
 *
 * Montants en BigDecimal, conformément à la convention du dépôt : un cumul
 * en double dérivait de fractions de centime sur de grands volumes
 * (10 000 lignes de 0,07 € donnaient 700.000000000091) et dépendait de
 * l'ordre des lignes, l'addition flottante n'étant pas associative.
 *
 * Convention d'arrondi retenue : chaque ligne est arrondie au centime
 * (HALF_UP) AVANT d'être cumulée. Conséquence voulue — les montants
 * imprimés s'additionnent exactement au TOTAL imprimé, y compris quand les
 * montants sources ont des sous-centimes (résultat d'un calcul de TVA, d'un
 * prorata, d'une conversion de devise).
 */
public class BatchReportService {

    /** Nombre de décimales d'un montant présenté (le centime). */
    private static final int SCALE = 2;

    /** Arrondi comptable usuel : 0,005 monte à 0,01. */
    private static final RoundingMode ROUNDING = RoundingMode.HALF_UP;

    public BigDecimal aggregateTotal(List<ReportLine> lines) {
        BigDecimal total = BigDecimal.ZERO.setScale(SCALE);
        for (ReportLine line : lines) {
            total = total.add(roundedAmount(line));
        }
        return total;
    }

    public String renderPlainText(String reportTitle, List<ReportLine> lines) {
        StringBuilder sb = new StringBuilder();
        sb.append("=== ").append(reportTitle).append(" ===\n");
        for (ReportLine line : lines) {
            sb.append(String.format("%s: %.2f %s%n", line.getLabel(), roundedAmount(line), "€"));
        }
        sb.append(String.format("TOTAL: %.2f %s", aggregateTotal(lines), "€"));
        return sb.toString();
    }

    /** Le montant de la ligne tel qu'il est imprimé, donc tel qu'il est cumulé. */
    private static BigDecimal roundedAmount(ReportLine line) {
        return line.getAmount().setScale(SCALE, ROUNDING);
    }
}
