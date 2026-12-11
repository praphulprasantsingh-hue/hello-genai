#!/usr/bin/env python3

import argparse
from decimal import Decimal, InvalidOperation


def positive_decimal(value: str) -> Decimal:
    try:
        parsed = Decimal(value)
    except InvalidOperation as exc:
        raise argparse.ArgumentTypeError(f"{value!r} is not a valid number") from exc

    if not parsed.is_finite() or parsed < 0:
        raise argparse.ArgumentTypeError("value must be a finite, non-negative number")
    return parsed


def positive_int(value: str) -> int:
    try:
        parsed = int(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(f"{value!r} is not a valid integer") from exc

    if parsed <= 0:
        raise argparse.ArgumentTypeError("value must be greater than zero")
    return parsed


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Calculate compound interest."
    )
    parser.add_argument("principal", type=positive_decimal, help="initial principal")
    parser.add_argument(
        "annual_rate",
        type=positive_decimal,
        help="annual interest rate as a percentage",
    )
    parser.add_argument(
        "compounds_per_year",
        type=positive_int,
        help="number of compounding periods per year",
    )
    parser.add_argument(
        "total_years",
        type=positive_decimal,
        help="total investment duration in years",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    periodic_rate = args.annual_rate / Decimal("100") / args.compounds_per_year
    periods = args.compounds_per_year * args.total_years
    final_amount = args.principal * (Decimal("1") + periodic_rate) ** periods
    interest_earned = final_amount - args.principal

    print(f"Final amount: {final_amount:.2f}")
    print(f"Interest earned: {interest_earned:.2f}")


if __name__ == "__main__":
    main()
