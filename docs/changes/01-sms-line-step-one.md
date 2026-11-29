
## Move SMS line selection to the first campaign step

SegmentStep owns the SMS line picker and uses the existing line list and content field. Its required-field message moves to step one. Content reset now preserves the selected line. Messenger senders stay on step two.

The new validation regression passed. Nine of ten validation tests passed. The existing exact-capacity optionality test also fails on the clean base.
