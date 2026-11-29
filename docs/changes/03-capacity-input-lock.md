
## Keep capacity starts alive across campaign steps

CampaignCreationPage keeps the existing segment request owner mounted while a start is outstanding, even when the next step is visible. This avoids moving or duplicating the capacity API sequence. After acknowledgement, Back restores the stored calculation and checks its status. An ambiguous start response waits for the existing status lookup. Transient polling failures back off while retaining known active state.

All 21 exact-capacity tests passed.
