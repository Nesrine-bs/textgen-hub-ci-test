package com.neoxam.batch;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SummaryReportServiceTest {

    private final SummaryReportService service = new SummaryReportService();

    @Test
    void plusieursLignesDonnentUnTotalEtUnTexteCorrects() {
        List<SummaryReportLine> lines = List.of(
                new SummaryReportLine("Ventes", new BigDecimal("1200.50")),
                new SummaryReportLine("Services", new BigDecimal("340.00"))
        );

        SummaryReport result = service.generateSummaryReport(lines);

        assertEquals(new BigDecimal("1540.50"), result.getTotal());
        assertTrue(result.getText().contains("Ventes: 1200.50 €"));
        assertTrue(result.getText().contains("Services: 340.00 €"));
        assertTrue(result.getText().endsWith("TOTAL: 1540.50 €"));
    }

    @Test
    void titrePersonnaliseEstReprisDansLEnTete() {
        List<SummaryReportLine> lines = List.of(
                new SummaryReportLine("Ventes", new BigDecimal("100.00"))
        );

        SummaryReport result = service.generateSummaryReport(lines, "RAPPORT JOURNALIER");

        assertTrue(result.getText().startsWith("=== RAPPORT JOURNALIER ==="));
    }

    @Test
    void titreParDefautEstUtiliseSansTitreFourni() {
        List<SummaryReportLine> lines = List.of(
                new SummaryReportLine("Ventes", new BigDecimal("100.00"))
        );

        SummaryReport result = service.generateSummaryReport(lines);

        assertTrue(result.getText().startsWith("=== RAPPORT DE SYNTHÈSE ==="));
    }

    @Test
    void listeVideDonneUnTotalZeroSansErreur() {
        SummaryReport result = service.generateSummaryReport(List.of());

        assertEquals(0, BigDecimal.ZERO.compareTo(result.getTotal()));
        assertEquals("=== RAPPORT DE SYNTHÈSE ===\nTOTAL: 0.00 €", result.getText());
    }
}
