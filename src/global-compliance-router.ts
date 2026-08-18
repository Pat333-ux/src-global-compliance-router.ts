// Beast-System-3-Global/src/global-compliance-router.ts

import { EnforcementReport } from "../constitution/constitutional-enforcement";
import { LUCRBinding } from "../lucr/lucr-governance-binding";
import { GlobalDirective } from "../global/global-governance-orchestrator";
import { MunicipalAction } from "../municipal/municipal-orchestrator";
import { RuntimeSignal } from "../civicgraph/civicgraph-runtime";

export type ComplianceRoute =
  | "FULL_COMPLIANCE"
  | "PARTIAL_COMPLIANCE"
  | "WELLBEING_RISK"
  | "CONSTITUTIONAL_VIOLATION"
  | "CRITICAL_FAILURE";

export interface CompliancePacket {
  id: string;
  identityId: string;
  route: ComplianceRoute;
  score: number;
  createdAt: string;
  metadata: Record<string, unknown>;
}

export class GlobalComplianceRouter {
  public route(
    constitution: EnforcementReport,
    lucr: LUCRBinding,
    global: GlobalDirective,
    municipal: MunicipalAction,
    runtime: RuntimeSignal
  ): CompliancePacket {
    const score = this.computeScore(constitution, lucr, global, municipal, runtime);
    const route = this.determineRoute(score, constitution, lucr);

    return {
      id: `compliance_${Date.now()}`,
      identityId: runtime.identityId,
      route,
      score,
      createdAt: new Date().toISOString(),
      metadata: {
        constitution,
        lucr,
        global,
        municipal,
        runtime,
      },
    };
  }

  private computeScore(
    constitution: EnforcementReport,
    lucr: LUCRBinding,
    global: GlobalDirective,
    municipal: MunicipalAction,
    runtime: RuntimeSignal
  ): number {
    let score = 0;

    score += global.priority * 0.3;
    score += runtime.adjustedWeight * 0.2;

    if (constitution.compliant) score += 0.3;
    if (municipal.authorized) score += 0.1;

    if (lucr.level === "CRITICAL_INTERVENTION") score -= 0.4;
    if (lucr.level === "RESTRICTIVE") score -= 0.2;

    return Math.min(1, Math.max(0, score));
  }

  private determineRoute(
    score: number,
    constitution: EnforcementReport,
    lucr: LUCRBinding
  ): ComplianceRoute {
    if (!constitution.compliant) return "CONSTITUTIONAL_VIOLATION";
    if (lucr.level === "CRITICAL_INTERVENTION") return "WELLBEING_RISK";
    if (score >= 0.75) return "FULL_COMPLIANCE";
    if (score >= 0.45) return "PARTIAL_COMPLIANCE";
    return "CRITICAL_FAILURE";
  }

  public summarize(packet: CompliancePacket): string {
    return `Compliance ${packet.id}: route=${packet.route}, score=${packet.score.toFixed(2)}`;
  }
}

export function createGlobalComplianceRouter(): GlobalComplianceRouter {
  return new GlobalComplianceRouter();
}
