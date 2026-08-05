package com.neoxam.batch;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Couvre la mise en forme et l'agrégation des montants.
 * Les tests marqués « non-régression » vérifient les invariants que
 * l'ancienne implémentation — cumul des montants dans un double — violait
 * (valeurs mesurées rappelées dans chaque commentaire).
 */
class BatchReportServiceTest {

    private final BatchReportService service = new BatchReportService();

    @Test
    void renderPlainTextContientLeTitreEtLesLignes() {
        List<ReportLine> lines = List.of(
                new ReportLine("Ventes", "1200.50"),
                new ReportLine("Services", "340.00")
        );

        String result = service.renderPlainText("RAPPORT JOURNALIER", lines);

        assertTrue(result.contains("RAPPORT JOURNALIER"));
        assertTrue(result.contains("Ventes"));
        assertTrue(result.contains("Services"));
    }

    @Test
    void aggregateTotalRendUnMontantExactAuCentime() {
        List<ReportLine> lines = List.of(
                new ReportLine("A", "0.10"),
                new ReportLine("B", "0.20"),
                new ReportLine("C", "1200.50")
        );

        assertEquals(new BigDecimal("1200.80"), service.aggregateTotal(lines));
    }

    /**
     * Non-régression : 10 000 lignes de 0,07 € donnaient 700.000000000091
     * avec un cumul en double — la dérive grandissait avec le volume.
     */
    @Test
    void aggregateTotalNeDerivePasSurUnGrandVolume() {
        List<ReportLine> lines = new ArrayList<>();
        for (int i = 0; i < 10_000; i++) {
            lines.add(new ReportLine("L" + i, "0.07"));
        }

        assertEquals(new BigDecimal("700.00"), service.aggregateTotal(lines));
    }

    /**
     * Non-régression : l'addition flottante n'étant pas associative, le même
     * jeu de lignes dans un autre ordre donnait un total brut différent.
     */
    @Test
    void aggregateTotalNeDependPasDeLOrdreDesLignes() {
        List<ReportLine> lines = new ArrayList<>();
        for (int i = 0; i < 5_000; i++) {
            lines.add(new ReportLine("L" + i, i % 500 == 0 ? "4823.19" : "0.07"));
        }
        List<ReportLine> inverse = new ArrayList<>(lines);
        Collections.reverse(inverse);

        assertEquals(service.aggregateTotal(lines), service.aggregateTotal(inverse));
    }

    /**
     * Non-régression sur la convention d'arrondi : avec des montants sources
     * à sous-centimes (ici un résultat de calcul de TVA), le TOTAL était
     * calculé sur les valeurs brutes alors que les lignes étaient imprimées
     * arrondies — les lignes du rapport ne s'additionnaient pas au TOTAL.
     */
    @Test
    void lesLignesImprimeesSAdditionnentAuTotalImprime() {
        List<ReportLine> lines = new ArrayList<>();
        for (int i = 0; i < 1_000; i++) {
            lines.add(new ReportLine("L" + i, "10.005"));
        }

        BigDecimal sommeDesLignesImprimees = BigDecimal.ZERO.setScale(2);
        for (ReportLine line : lines) {
            sommeDesLignesImprimees = sommeDesLignesImprimees.add(
                    line.getAmount().setScale(2, RoundingMode.HALF_UP));
        }

        assertEquals(new BigDecimal("10010.00"), sommeDesLignesImprimees);
        assertEquals(sommeDesLignesImprimees, service.aggregateTotal(lines));
        assertTrue(service.renderPlainText("TVA", lines)
                .contains(String.format("TOTAL: %.2f", sommeDesLignesImprimees)));
    }

    @Test
    void aggregateTotalDUneListeVideVautZeroAuCentime() {
        assertEquals(new BigDecimal("0.00"), service.aggregateTotal(List.of()));
    }
}
