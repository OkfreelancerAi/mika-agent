export type Address = `0x${string}`;
export type Hex = `0x${string}`;
export type Hash = `sha256:${string}` | `0x${string}`;

export type JobType =
  | 'research'
  | 'leads'
  | 'watch'
  | 'report'
  | 'agent_tool'
  | 'agent_bounty';

export type JobStatus =
  | 'posted'
  | 'bonded'
  | 'accepted'
  | 'delivered'
  | 'verified'
  | 'settled'
  | 'reputed'
  | 'failed'
  | 'disputed'
  | 'cancelled';

export type VerificationStage = 'structural' | 'spec' | 'settlement' | 'reputation';
export type VerificationResult = 'pass' | 'fail' | 'revision' | 'dispute';

export interface JobSpec {
  jobId: string;
  type: JobType;
  title: string;
  description: string;
  requester: Address;
  priceUsdc: string;
  currency: 'USDC';
  chainId: 8453;
  createdAt: number;
  deadlineAt: number;
  requiresMikaId: boolean;
  requiresAgentPass: boolean;
  bondUsdc?: string;
  acceptanceCriteria: AcceptanceCriteria;
  metadata?: Record<string, string>;
}

export interface AcceptanceCriteria {
  minItems?: number;
  requiredFields?: string[];
  minSources?: number;
  requireOutputHashes: boolean;
  requireWorkerSig: boolean;
  checklist?: string[];
}

export interface EvidenceOutput {
  type: 'file' | 'url' | 'json' | 'text';
  uri?: string;
  hash: Hash;
  label?: string;
}

export interface EvidenceSource {
  url: string;
  retrievedAt: number;
  hash?: Hash;
  note?: string;
}

export interface EvidencePacket {
  jobId: string;
  worker: Address;
  mikaId: number;
  submittedAt: number;
  claim: string;
  outputs: EvidenceOutput[];
  sources: EvidenceSource[];
  metrics?: {
    items?: number;
    fieldsComplete?: number;
    [key: string]: number | undefined;
  };
  workerSig: Hex;
}

export interface SettlementProof {
  chainId: 8453;
  txHash: Hex;
  payer: Address;
  payee: Address;
  amountUsdc: string;
  confirmedAt: number;
  facilitatorId?: string;
}

export interface VerificationReport {
  jobId: string;
  stage: VerificationStage;
  result: VerificationResult;
  reasons: string[];
  checkedAt: number;
  verifierVersion: string;
}

export interface CompletionReceipt {
  jobId: string;
  worker: Address;
  mikaId: number;
  settlementTx: Hex;
  outputRootHash: Hash;
  repDelta: number;
  priceUsdc: string;
  timestamp: number;
  verifierVersion: string;
  receiptId: Hex;
}

export interface AgentStatus {
  wallet: Address;
  hasMikaId: boolean;
  mikaId?: number;
  repScore: number;
  hasAgentPass: boolean;
  agentPassThreshold: number;
}
