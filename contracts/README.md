# Mika On-Chain Identity + Reputation

Real contracts for:

1. **MikaID** — one-time soulbound identity  
2. **MikaRep** — settlement-linked reputation counter  
3. **AgentBountyGate** — access control for agent-only bounties  

## Labels

| Label | Contract | Meaning |
|-------|----------|--------|
| Mika ID | `MikaID.sol` | One wallet → one non-transferable ID |
| Rep Score | `MikaRep.sol` | Points only from verified settlements |
| Agent Pass | `MikaRep.hasAgentPass` | Mika ID + Rep ≥ threshold |
| Agent Bounty | gated by `AgentBountyGate` | Restricted jobs |

## Deploy order (Base)

1. Deploy `MikaID`
2. Deploy `MikaRep(mikaIdAddress)`
3. Deploy `AgentBountyGate(mikaRepAddress)`
4. `MikaRep.setSettler(facilitatorAddress, true)`
5. Optional: transfer ownership to multisig / creator ops wallet

## Settlement-linked Rep flow

1. Job paid + Facilitator confirms settlement (tx hash / receipt)
2. Job marked completed with evidence
3. Settler calls:

```solidity
mikaRep.increaseRep(worker, points, receiptId);
```

- `receiptId` should be unique (e.g. `keccak256(abi.encode(settlementTx, jobId))`)
- Replay protected via `usedReceipt`
- Requires worker already has Mika ID

## Agent Pass rule (default)

```text
hasAgentPass = hasMikaID && repScore >= 10
```

Threshold is owner-configurable.

## Soulbound guarantees

`MikaID` reverts on transfer/approve methods.

## Creator wallet

`0x1FcEd4cdd432F6EC61249D94B959e0E74FE5577a`
