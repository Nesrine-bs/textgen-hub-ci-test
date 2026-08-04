package com.neoxam.batch;

import java.math.BigDecimal;

/**
 * Une ligne du rapport de synthèse : libellé + montant.
 * Montant en BigDecimal (convention du dépôt pour toute donnée financière).
 */
public class SummaryReportLine {

    private final String label;
    private final BigDecimal amount;

    public SummaryReportLine(String label, BigDecimal amount) {
        this.label = label;
        this.amount = amount;
    }

    public String getLabel() {
        return label;
    }

    public BigDecimal getAmount() {
        return amount;
    }
}
