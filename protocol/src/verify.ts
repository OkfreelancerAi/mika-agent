import type { JobSpec, EvidencePacket, VerificationReport, AcceptanceCriteria } from './types';

export const VERIFIER_VERSION = 'mika-verify-1.0.0';

function fail(jobId: string, stage: VerificationReport['stage'], reasons: string[]): VerificationReport {
  return {
    jobId,
    stage,
    result: 'fail',
    reasons,
    checkedAt: Math.floor(Date.now() / 1000),
    verifierVersion: VERIFIER_VERSION,
  };
}

function pass(jobId: string, stage: VerificationReport['stage'], reasons: string[] = ['ok']): VerificationReport {
  return {
    jobId,
    stage,
    result: 'pass',
    reasons,
    checkedAt: Math.floor(Date.now() / 1000),
    verifierVersion: VERIFIER_VERSION,
  };
}

export function verifyStructural(spec: JobSpec, packet: EvidencePacket): VerificationReport {
  const reasons: string[] = [];

  if (!packet.jobId || packet.jobId !== spec.jobId) reasons.push('jobId mismatch');
  if (!packet.worker || !/^0x[a-fA-F0-9]{40}$/.test(packet.worker)) reasons.push('invalid worker address');
  if (!packet.mikaId || packet.mikaId <= 0) reasons.push('missing or invalid mikaId');
  if (!packet.claim || packet.claim.trim().length < 8) reasons.push('claim too short');
  if (!Array.isArray(packet.outputs) || packet.outputs.length === 0) reasons.push('no outputs');
  if (!packet.workerSig || !packet.workerSig.startsWith('0x')) reasons.push('missing worker signature');
  if (packet.submittedAt > Math.floor(Date.now() / 1000) + 60) reasons.push('submittedAt in future');
  if (spec.deadlineAt && packet.submittedAt > spec.deadlineAt) reasons.push('submitted after deadline');

  for (const [i, out] of (packet.outputs || []).entries()) {
    if (!out.hash) reasons.push(`output[${i}] missing hash`);
    if (!out.type) reasons.push(`output[${i}] missing type`);
  }

  if (reasons.length) return fail(spec.jobId, 'structural', reasons);
  return pass(spec.jobId, 'structural');
}

export function verifySpec(spec: JobSpec, packet: EvidencePacket): VerificationReport {
  const c: AcceptanceCriteria = spec.acceptanceCriteria;
  const reasons: string[] = [];

  if (c.requireOutputHashes && packet.outputs.some((o) => !o.hash)) {
    reasons.push('one or more outputs missing hash');
  }
  if (c.requireWorkerSig && !packet.workerSig) reasons.push('worker signature required');

  if (typeof c.minItems === 'number') {
    const items = packet.metrics?.items ?? packet.outputs.length;
    if (items < c.minItems) reasons.push(`minItems ${c.minItems} not met (got ${items})`);
  }

  if (typeof c.minSources === 'number') {
    const n = packet.sources?.length ?? 0;
    if (n < c.minSources) reasons.push(`minSources ${c.minSources} not met (got ${n})`);
  }

  if (c.requiredFields && c.requiredFields.length) {
    const complete = packet.metrics?.fieldsComplete;
    if (complete === undefined) reasons.push('fieldsComplete metric required for requiredFields jobs');
    else if (complete < 0.9) reasons.push(`fieldsComplete ${complete} below 0.90`);
  }

  if ((spec.type === 'research' || spec.type === 'report') && (!packet.sources || packet.sources.length === 0)) {
    reasons.push(`${spec.type} jobs require sources`);
  }

  if (spec.type === 'leads') {
    const items = packet.metrics?.items ?? 0;
    if (items <= 0) reasons.push('leads job requires metrics.items > 0');
  }

  if (spec.type === 'agent_bounty' && spec.requiresAgentPass !== true) {
    reasons.push('agent_bounty must require Agent Pass');
  }

  if (reasons.length) {
    return {
      jobId: spec.jobId,
      stage: 'spec',
      result: reasons.some((r) => r.includes('require')) ? 'fail' : 'revision',
      reasons,
      checkedAt: Math.floor(Date.now() / 1000),
      verifierVersion: VERIFIER_VERSION,
    };
  }

  return pass(spec.jobId, 'spec');
}

export function verifyDelivery(spec: JobSpec, packet: EvidencePacket) {
  const structural = verifyStructural(spec, packet);
  if (structural.result !== 'pass') {
    return { structural, spec: fail(spec.jobId, 'spec', ['skipped']), ok: false };
  }
  const specReport = verifySpec(spec, packet);
  return { structural, spec: specReport, ok: specReport.result === 'pass' };
}

export function buildReceiptPreimage(input: {
  chainId: number;
  jobId: string;
  settlementTx: string;
  worker: string;
  outputRootHash: string;
}): string {
  return [
    String(input.chainId),
    input.jobId,
    input.settlementTx.toLowerCase(),
    input.worker.toLowerCase(),
    input.outputRootHash,
  ].join('|');
}
