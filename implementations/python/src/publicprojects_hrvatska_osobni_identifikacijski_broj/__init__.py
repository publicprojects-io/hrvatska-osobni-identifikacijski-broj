"""
Validate the Personal Identification Number (OIB) of Croatia (Osobni identifikacijski broj (OIB)).

Eleven-digit code: ten randomly assigned digits with no information about the holder, followed by an
ISO 7064 MOD 11,10 check digit. OIB is unique, unchangeable, and unrepeatable, and is the permanent
identification code of every Croatian citizen and every legal person headquartered in Croatia.

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules are tried in order and the first one broken is reported:

- ``CHARACTERS``: a character outside the identifier's alphabet, such as a letter where only digits
  belong, a lower-case letter, or a symbol.
- ``LENGTH``: too few or too many characters once separators are removed.
- ``CHECKSUM``: the check digit or check letter does not match the rest of the number, which usually
  means a typing mistake.

Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
that passes is well formed; it does not prove that the identifier was issued.

Example::

    from publicprojects_hrvatska_osobni_identifikacijski_broj import (
        HrvatskaOsobniIdentifikacijskiBroj,
        validate,
    )

    validate("69435151530")  # None
    number = HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530")
    number.value  # "69435151530"

This package is the Python twin of the Rust crate hrvatska-osobni-identifikacijski-broj: same rules,
same error kinds, same worked examples. The contract is in spec/index.md.
"""

from __future__ import annotations

import enum
import functools
from typing import final

__all__ = [
    "ErrorKind",
    "HrvatskaOsobniIdentifikacijskiBroj",
    "IdentifierError",
    "compact",
    "is_valid",
    "validate",
]

__version__ = "0.1.1"


class ErrorKind(enum.Enum):
    """
    Why an identifier failed validation: which rule it broke.

    :func:`validate` reports the first rule broken. The members are the same in every
    identifier package of this family, and match the Rust crates' ``Error`` variants; a
    member's value is the Rust variant name. A member carries no part of the rejected input,
    so it is safe to log.
    """

    #: Characters that cannot appear in this identifier. For this identifier: a character outside
    #: the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or
    #: a symbol.
    CHARACTERS = "Characters"

    #: The wrong number of characters. For this identifier: too few or too many characters once
    #: separators are removed.
    LENGTH = "Length"

    #: The check digit or check letter does not match. For this identifier: the check digit or check
    #: letter does not match the rest of the number, which usually means a typing mistake.
    CHECKSUM = "Checksum"

    #: An embedded date of birth that is not a real calendar date. Never reported by this
    #: identifier; it exists so that every identifier package has the same error kinds.
    DATE = "Date"

    #: Another structural rule of the scheme (an unassigned prefix, a reserved block, an impossible
    #: serial). Never reported by this identifier; it exists so that every identifier package has
    #: the same error kinds.
    STRUCTURE = "Structure"

    @property
    def description(self) -> str:
        """
        A short lower-case description of the rule, the same text as the Rust crate's
        ``Display``. It never contains any part of the input.
        """
        return _DESCRIPTIONS[self]


_DESCRIPTIONS: dict[ErrorKind, str] = {
    ErrorKind.CHARACTERS: "characters that cannot appear in this identifier",
    ErrorKind.LENGTH: "the wrong number of characters",
    ErrorKind.CHECKSUM: "the check digit or check letter does not match",
    ErrorKind.DATE: "an embedded date that is not a real calendar date",
    ErrorKind.STRUCTURE: "a structural rule of the scheme is broken",
}


class IdentifierError(ValueError):
    """
    Raised by :meth:`HrvatskaOsobniIdentifikacijskiBroj.parse` for a value that :func:`validate`
    rejects.

    Its :attr:`kind` names the rule broken and its message is that rule's
    :attr:`ErrorKind.description`; neither contains any part of the input, so it is safe to log.
    """

    kind: ErrorKind
    """The rule the value broke."""

    def __init__(self, kind: ErrorKind) -> None:
        super().__init__(kind.description)
        self.kind = kind

    def __reduce__(self) -> tuple[type[IdentifierError], tuple[ErrorKind]]:
        return (IdentifierError, (self.kind,))


def _require_str(value: object) -> None:
    """Raise TypeError for a value that is not a string, without echoing the value."""
    if not isinstance(value, str):
        raise TypeError(f"expected str, got {type(value).__name__}")


def validate(value: str) -> ErrorKind | None:
    """
    Validate a Personal Identification Number (OIB) (Croatia). The value is first reduced to its
    compact form; the rules then run in order and the first one broken is returned.

    Returns None when every rule passes. A passing value is well formed; it is not proof that
    the identifier was issued.

    :raises TypeError: if ``value`` is not a ``str``.
    """
    _require_str(value)
    # Separators are removed first, then the identifier's own rules run on what remains.
    return _validate_compact(_compact_unchecked(value))


def is_valid(value: str) -> bool:
    """
    True when :func:`validate` accepts the identifier.

    :raises TypeError: if ``value`` is not a ``str``.
    """
    return validate(value) is None


def compact(value: str) -> str:
    """
    The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

    :func:`validate` calls this first, and :class:`HrvatskaOsobniIdentifikacijskiBroj` stores its
    result. It never fails on a string: validation, not normalization, decides whether a value is
    acceptable. Applying it twice gives the same result as applying it once.

    :raises TypeError: if ``value`` is not a ``str``.
    """
    _require_str(value)
    return _compact_unchecked(value)


@final
@functools.total_ordering
class HrvatskaOsobniIdentifikacijskiBroj:
    """
    A Personal Identification Number (OIB) (Croatia) that has passed validate, held in its compact
    form.

    Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

    Constructing one validates first (``HrvatskaOsobniIdentifikacijskiBroj(value)`` and
    :meth:`parse` raise :class:`IdentifierError`; :meth:`try_parse` returns None), so holding one
    proves the value is well formed. Instances are immutable. Equality, hashing and ordering use the
    compact form, so two spellings of the same identifier are equal.
    """

    __slots__ = ("_value",)

    _value: str

    def __init__(self, value: str) -> None:
        """
        Validate ``value`` and keep its compact form.

        :raises IdentifierError: naming the first rule broken.
        :raises TypeError: if ``value`` is not a ``str``.
        """
        kind = validate(value)
        if kind is not None:
            raise IdentifierError(kind)
        object.__setattr__(self, "_value", _compact_unchecked(value))

    @classmethod
    def parse(cls, value: str) -> HrvatskaOsobniIdentifikacijskiBroj:
        """
        Validate the identifier and keep its compact form.

        :raises IdentifierError: naming the first rule broken.
        :raises TypeError: if ``value`` is not a ``str``.
        """
        return cls(value)

    @classmethod
    def try_parse(cls, value: str) -> HrvatskaOsobniIdentifikacijskiBroj | None:
        """
        Like :meth:`parse`, but return None instead of raising for an invalid value.

        :raises TypeError: if ``value`` is not a ``str``.
        """
        return cls(value) if is_valid(value) else None

    @property
    def value(self) -> str:
        """The identifier in its compact form."""
        return self._value

    def __str__(self) -> str:
        """The compact form, without separators."""
        return self._value

    def __repr__(self) -> str:
        return f"HrvatskaOsobniIdentifikacijskiBroj({self._value!r})"

    def __eq__(self, other: object) -> bool:
        """True when both hold the same compact form."""
        if not isinstance(other, HrvatskaOsobniIdentifikacijskiBroj):
            return NotImplemented
        return self._value == other._value

    def __lt__(self, other: object) -> bool:
        """Orders by the compact form."""
        if not isinstance(other, HrvatskaOsobniIdentifikacijskiBroj):
            return NotImplemented
        return self._value < other._value

    def __hash__(self) -> int:
        return hash(self._value)

    def __setattr__(self, name: str, value: object) -> None:
        raise AttributeError("HrvatskaOsobniIdentifikacijskiBroj is immutable")

    def __delattr__(self, name: str) -> None:
        raise AttributeError("HrvatskaOsobniIdentifikacijskiBroj is immutable")

    def __reduce__(self) -> tuple[type[HrvatskaOsobniIdentifikacijskiBroj], tuple[str]]:
        return (HrvatskaOsobniIdentifikacijskiBroj, (self._value,))


# ---------------------------------------------------------------------------------------------
# The validator. It receives the compact form and applies the scheme's rules in order,
# returning the first rule broken, or None when every rule passes. It returns exactly what the
# Rust crate's validator returns for the same input.


def _validate_compact(s: str) -> ErrorKind | None:
    # Only digits (else Characters), exactly eleven (else Length).
    shape = _check_digits(s, 11)
    if shape is not None:
        return shape
    # Digit values: d[0:10] the random number, d[10] the check digit. The OIB carries no
    # date or other meaning, so the check is the only rule.
    d = _digits_of(s)
    # ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    # 10 (with 0 replaced by 10), then double modulo 11.
    a = 10
    for n in d[:10]:
        # Add the digit modulo 10.
        a = (a + n) % 10
        # Use 10 instead of 0, so the doubling below never collapses to 0.
        if a == 0:
            a = 10
        # Double modulo 11.
        a = a * 2 % 11
    # The check digit is 11 minus the final value, with 10 written as 0.
    check = 0 if 11 - a == 10 else 11 - a
    # The eleventh digit must match; otherwise Checksum.
    return None if check == d[10] else ErrorKind.CHECKSUM


def _compact_unchecked(value: str) -> str:
    """Separators removed; see compact."""
    return _strip_separators(value)


# ---------------------------------------------------------------------------------------------
# Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
# packages share no code and have no dependencies.


def _strip_separators(value: str) -> str:
    """The identifier with its separators (space, dot, dash, slash) removed; nothing else is
    touched."""
    return "".join(c for c in value if c not in " .-/")


def _is_digits(s: str) -> bool:
    """True when ``s`` is non-empty and every character is an ASCII digit."""
    return s != "" and all("0" <= c <= "9" for c in s)


def _check_digits(s: str, *lengths: int) -> ErrorKind | None:
    """Every character a digit (else ``CHARACTERS``), and one of the allowed lengths (else
    ``LENGTH``); None when both hold."""
    if not _is_digits(s):
        return ErrorKind.CHARACTERS
    if len(s) not in lengths:
        return ErrorKind.LENGTH
    return None


def _digits_of(s: str) -> list[int]:
    """The value of each character of an all-digit string."""
    return [ord(c) - 48 for c in s]
