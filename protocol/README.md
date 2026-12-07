# Mika Verification Protocol

Concrete types and checks for Outcome Bonded Agents.

## Modules

| File | Purpose |
|------|--------|
| `src/types.ts` | JobSpec, EvidencePacket, SettlementProof, CompletionReceipt |
| `src/verify.ts` | Stage A (structural) + Stage B (spec) validators |
| `src/templates.ts` | Research / Leads / Watch / Agent Bounty job templates |

## Verification order

1. **Structural** — packet shape, Mika ID, signature present, deadline
2. **Spec** — min items, sources, required fields, type rules
3. **Settlement** — Facilitator / Base USDC proof (external)
4. **Reputation** — `MikaRep.increaseRep` with replay-proof `receiptId`

## Receipt ID preimage

```text
chainId | jobId | settlementTx | worker | outputRootHash
```

Hash on-chain with `keccak256(abi.encode(...))`.

## Agent Bounty rule

- `requiresMikaId: true`
- `requiresAgentPass: true`
- `bondUsdc` required in JobSpec
- Higher evidence bar (sources + hashes + signature)
