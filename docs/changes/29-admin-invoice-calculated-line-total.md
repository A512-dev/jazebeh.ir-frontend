# 29. Admin invoice calculated line totals

Admin transaction invoice requests no longer send item `line_total` values. The API calculates these values and rejects requests that supply them. Saved invoice responses still retain their calculated line totals for display.
