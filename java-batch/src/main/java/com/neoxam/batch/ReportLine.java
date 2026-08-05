package com.neoxam.batch;

import java.math.BigDecimal;

/**
 * Une ligne de rapport à agréger par le traitement batch.
 * Montant en BigDecimal (convention du dépôt pour toute donnée financière) :
 * un double ne représente pas exactement les décimaux, et les erreurs
 * s'accumulent sur les totaux.
 * Miroir volontaire de l'interface ReportLine côté TypeScript
 * (src/legacy/LegacyRenderer.ts), pour illustrer un même concept
 * métier porté dans deux langages du dépôt.
 */
public class ReportLine {

    private final String label;
    private final BigDecimal amount;

    public ReportLine(String label, BigDecimal amount) {
        this.label = label;
        this.amount = amount;
    }

    /**
     * Variante pratique : le montant est donné par son écriture décimale
     * ("1200.50"). C'est la seule façon sûre de partir d'un littéral —
     * new BigDecimal(1200.50) reprendrait la valeur binaire approchée du
     * double (1200.5000000000000000...) au lieu de la valeur écrite.
     */
    public ReportLine(String label, String amount) {
        this(label, new BigDecimal(amount));
    }

    public String getLabel() {
        return label;
    }

    public BigDecimal getAmount() {
        return amount;
    }
}
