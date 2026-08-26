# Debug Session: posture-bad-prediction
- **Status**: [OPEN]
- **Issue**: Chair pe koi nahin betha hota lekin posture prediction galat aati hai, aur kuch sensors zero/missing lagte hain.
- **Debug Server**: http://127.0.0.1:7777/event
- **Log File**: .dbg/trae-debug-log-posture-bad-prediction.ndjson

## Reproduction Steps
1. Backend aur ML service start karo.
2. Dono ESP32 nodes se sensor payload bhejo.
3. Chair khali honay aur bethnay dono states me `/api/sensor-data/latest` aur dashboard observe karo.

## Hypotheses & Verification
| ID | Hypothesis | Likelihood | Effort | Evidence |
|----|------------|------------|--------|----------|
| A | ESP32 payload me raw sensor values hi zero/unstable aa rahi hain, is liye model ko meaningful input nahin mil raha. | High | Low | Confirmed (partial) |
| B | Node A/B merge timing mismatch ki wajah se stale ya half-merged sample predict ho raha hai. | High | Medium | Rejected |
| C | Occupancy threshold ya zero-state guard sahi trigger nahin ho raha. | Medium | Low | Rejected |
| D | Backend boost / preprocessing dataset se mismatch karta hai aur prediction distort hoti hai. | Medium | Medium | Pending |
| E | UI/API latest sample stale cached posture dikha raha hai jab naya valid merged sample nahin aata. | Medium | Low | Pending |

## Log Evidence
- No-seat sample logs show `totalPressure: 0`, `occupied: false`, `predictedPosture: "Unknown"`.
- Merge timing observed in logs stays within window (`deltaMs` roughly `214-560ms`), so merge timing is not the primary failure in current evidence.
- Incoming payload logs still show many zero sensor values for both node groups, keeping hypothesis `A` as the leading suspect.
- Latest retrieved logs still do not contain a seated backward-repro sample; targeted backward evidence is still missing.
- Recent payload logs show Node B repeatedly sending `fsr7: 0, fsr8: 0, fsr9: 0`; user also reports one sensor (`fsr9`) not producing values while others do.
- Left-lean repro sample from `/debug-prediction` showed strong lateral dominance (`right_ratio ~= 0.827`, `left_minus_right = -1282`) but pre-fix runtime still surfaced `Forward Lean`, indicating the live stack was over-trusting stale/filtered history rather than current directional evidence.
- Same sample after fix now returns `Left Lean` from `POST /predict`, confirming the runtime prediction path now respects the dominant lateral axis.

## Verification Conclusion
- Current backend guard for empty chair works in runtime evidence.
- Node B audit proved current zeroes are already present in the incoming HTTP body for the affected run, not created by backend merge.
- Root cause for "left lean stays the same" was a combination of live-history smoothing and stabilizer inertia overpowering clear instantaneous lateral evidence.
- Fix applied in ML service:
  - derive a rule-based posture from the current raw-thresholded snapshot
  - allow strong axis evidence to override low-confidence/misaligned ML output
  - force stabilizer reset when the heuristic override is used
- Post-fix evidence: the earlier failing sample now resolves to `Left Lean` on the actual `POST /predict` runtime path.
- Next step: collect controlled backward seated-state logs to verify whether rear-pressure sensors rise enough and whether ML receives a distinctive backward pattern.
