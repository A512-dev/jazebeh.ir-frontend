# Capacity recovery test fixture

The three ambiguous capacity-start recovery cases now select score classes A, B, and C. An empty selection is invalid, so the previous fixture prevented calculation from starting and never reached the recovery behavior under test.

The cases still verify recovery after CAMPAIGN_NOT_FOUND, UNAUTHORIZED, and FORBIDDEN, including releasing the pending state and stopping further polling.

Validation: all five tests in CapacityRecovery.test.tsx pass.
