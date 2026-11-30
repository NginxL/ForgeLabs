"""Intentionally broken conversion for the ForgeLab workshop."""

from decimal import Decimal


def to_cents(amount: str) -> int:
    return int(Decimal(amount) * 10) * 10
