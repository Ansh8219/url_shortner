import secrets
import string

_ALPHABET = string.ascii_letters + string.digits
_MIN_LEN = 6
_MAX_LEN = 8


def generate_short_code() -> str:
    length = secrets.randbelow(_MAX_LEN - _MIN_LEN + 1) + _MIN_LEN
    return "".join(secrets.choice(_ALPHABET) for _ in range(length))
