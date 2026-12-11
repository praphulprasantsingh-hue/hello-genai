# Calculate Compound Interest

- Use [`tools/compound_interest.py`](../tools/compound_interest.py) when a user asks to calculate compound interest or to determine the final amount and interest earned from a principal investment.
- Run the tool from the repository root with `python tools/compound_interest.py <principal> <annual_rate> <compounds_per_year> <total_years>`.
- Provide `principal` as a non-negative amount, `annual_rate` as a percentage, `compounds_per_year` as a positive integer, and `total_years` as a non-negative duration.
- Example: `python tools/compound_interest.py 1000 5 12 10`.
- Present the tool's `Final amount` and `Interest earned` values exactly as reported, rounded to two decimal places.
- Include the input values used when presenting the result so the calculation is reproducible.
- If the tool rejects an argument, correct the invalid input and rerun it rather than calculating or estimating the result independently.
