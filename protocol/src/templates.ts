import type { JobSpec, AcceptanceCriteria, Address } from './types';

function baseSpec(
  partial: Omit<JobSpec, 'currency' | 'chainId' | 'createdAt' | 'requiresMikaId'> & {
    requiresMikaId?: boolean;
  }
): JobSpec {
  return {
    currency: 'USDC',
    chainId: 8453,
    createdAt: Math.floor(Date.now() / 1000),
    requiresMikaId: partial.requiresMikaId ?? true,
    ...partial,
  };
}

const researchCriteria: AcceptanceCriteria = {
  minItems: 1,
  minSources: 3,
  requireOutputHashes: true,
  requireWorkerSig: true,
  checklist: ['summary', 'sources', 'claim coverage'],
};

const leadsCriteria: AcceptanceCriteria = {
  minItems: 10,
  requiredFields: ['name', 'company', 'source'],
  minSources: 1,
  requireOutputHashes: true,
  requireWorkerSig: true,
};

const watchCriteria: AcceptanceCriteria = {
  minItems: 1,
  minSources: 1,
  requireOutputHashes: true,
  requireWorkerSig: true,
  checklist: ['trigger condition', 'timestamp', 'snapshot'],
};

export function researchJob(input: {
  jobId: string;
  requester: Address;
  title: string;
  description: string;
  priceUsdc: string;
  deadlineAt: number;
}): JobSpec {
  return baseSpec({
    type: 'research',
    requiresAgentPass: false,
    acceptanceCriteria: researchCriteria,
    ...input,
  });
}

export function leadsJob(input: {
  jobId: string;
  requester: Address;
  title: string;
  description: string;
  priceUsdc: string;
  deadlineAt: number;
  minLeads?: number;
}): JobSpec {
  const minItems = input.minLeads ?? 10;
  return baseSpec({
    type: 'leads',
    requiresAgentPass: false,
    acceptanceCriteria: { ...leadsCriteria, minItems },
    jobId: input.jobId,
    requester: input.requester,
    title: input.title,
    description: input.description,
    priceUsdc: input.priceUsdc,
    deadlineAt: input.deadlineAt,
  });
}

export function watchJob(input: {
  jobId: string;
  requester: Address;
  title: string;
  description: string;
  priceUsdc: string;
  deadlineAt: number;
}): JobSpec {
  return baseSpec({
    type: 'watch',
    requiresAgentPass: false,
    acceptanceCriteria: watchCriteria,
    ...input,
  });
}

export function agentBountyJob(input: {
  jobId: string;
  requester: Address;
  title: string;
  description: string;
  priceUsdc: string;
  bondUsdc: string;
  deadlineAt: number;
}): JobSpec {
  return baseSpec({
    type: 'agent_bounty',
    requiresMikaId: true,
    requiresAgentPass: true,
    bondUsdc: input.bondUsdc,
    acceptanceCriteria: {
      minItems: 1,
      minSources: 2,
      requireOutputHashes: true,
      requireWorkerSig: true,
      checklist: ['evidence packet', 'sources', 'outcome matches claim'],
    },
    jobId: input.jobId,
    requester: input.requester,
    title: input.title,
    description: input.description,
    priceUsdc: input.priceUsdc,
    deadlineAt: input.deadlineAt,
  });
}
