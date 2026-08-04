package com.neoxam.batch;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

/**
 * Génération d'un rapport de synthèse réutilisable, en texte brut.
 * Fonction pure : aucun effet de bord (pas de log, pas d'accès DB/HTTP/fichier).
 * Indépendant de BatchReportService/ReportLine (double, bug #5 volontaire) :
 * les montants sont manipulés en BigDecimal, conformément à la convention du dépôt.
 */
public class SummaryReportService {

    private static final String DEFAULT_TITLE = "RAPPORT DE SYNTHÈSE";

    public SummaryReport generateSummaryReport(List<SummaryReportLine> lines) {
        return generateSummaryReport(lines, DEFAULT_TITLE);
    }

    public SummaryReport generateSummaryReport(List<SummaryReportLine> lines, String title) {
        BigDecimal total = BigDecimal.ZERO;
        for (SummaryReportLine line : lines) {
            total = total.add(line.getAmount());
        }

        StringBuilder sb = new StringBuilder();
        sb.append("=== ").append(title).append(" ===");
        for (SummaryReportLine line : lines) {
            sb.append('\n').append(String.format(Locale.ROOT, "%s: %.2f €", line.getLabel(), line.getAmount()));
        }
        sb.append('\n').append(String.format(Locale.ROOT, "TOTAL: %.2f €", total));

        return new SummaryReport(total, sb.toString());
    }
}
