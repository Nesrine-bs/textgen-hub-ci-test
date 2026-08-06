export interface ReportSender {
  send(type: string, content: string, recipient: string): void;
}

export class ConsoleReportSender implements ReportSender {
  send(type: string, content: string, recipient: string): void {
    // eslint-disable-next-line no-console
    console.log(`[LegacyRenderer] Envoi du rapport ${type} à ${recipient}`);
    // eslint-disable-next-line no-console
    console.log(content);
  }
}
