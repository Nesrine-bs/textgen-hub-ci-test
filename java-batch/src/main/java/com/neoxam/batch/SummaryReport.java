package com.neoxam.batch;

import java.math.BigDecimal;

/**
 * Résultat de la génération d'un rapport de synthèse : total et texte brut.
 */
public class SummaryReport {

    private final BigDecimal total;
    private final String text;

    public SummaryReport(BigDecimal total, String text) {
        this.total = total;
        this.text = text;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public String getText() {
        return text;
    }
}
