/**
 * LegacyRenderer — module legacy à refactorer (module de refactoring dédié).
 *
 * Code smells volontaires :
 *  - God Class : une seule classe gère génération, formatage ET envoi.
 *  - Switch géant sur le type de rapport (violation OCP : ajouter un
 *    nouveau type de rapport impose de modifier cette classe).
 *  - Logique dupliquée entre les branches (le calcul du total est
 *    recopié quasi à l'identique dans chaque case).
 *
 * Piste de refactoring attendue : pattern Strategy (une classe par type
 * de rapport, une interface commune), extraction du calcul de total.
 */

import { ReportSender, ConsoleReportSender } from './reportSender';
import { reportStrategies } from './strategies';

export type ReportType = 'daily' | 'weekly' | 'monthly' | 'annual';

export interface ReportLine {
  label: string;
  amount: number;
}

export class LegacyRenderer {
  constructor(private readonly sender: ReportSender = new ConsoleReportSender()) {}

  generate(type: ReportType, lines: ReportLine[]): string {
    const formatter = reportStrategies[type];
    if (!formatter) {
      throw new Error(`Type de rapport inconnu: ${type}`);
    }
    return formatter.render(lines);
  }

  send(type: ReportType, content: string, recipient: string): void {
    this.sender.send(type, content, recipient);
  }
}
