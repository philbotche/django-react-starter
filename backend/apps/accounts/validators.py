import re
from django.core.exceptions import ValidationError

VALID_PREFIXES = {'01', '05', '07', '21', '25', '27'}

OPERATORS = {
    '01': 'Moov Mobile',
    '05': 'MTN Mobile',
    '07': 'Orange Mobile',
    '21': 'Moov Fixe',
    '25': 'MTN Fixe',
    '27': 'Orange Fixe',
}


def _extract_digits(value: str) -> str:
    clean = re.sub(r'[\s\-().]', '', value)
    if clean.startswith('+225'):
        return clean[4:]
    if clean.startswith('00225'):
        return clean[5:]
    if re.match(r'^225\d{10}$', clean):
        return clean[3:]
    return clean


def validate_ci_phone(value: str) -> None:
    if not value:
        return

    digits = _extract_digits(value)

    if not digits.isdigit():
        raise ValidationError('Le numéro de téléphone ne doit contenir que des chiffres.')

    if len(digits) != 10:
        raise ValidationError(
            f'Le numéro doit contenir 10 chiffres (format ivoirien). {len(digits)} chiffre(s) saisi(s).'
        )

    prefix = digits[:2]
    if prefix not in VALID_PREFIXES:
        raise ValidationError(
            f'Indicatif « {prefix} » non reconnu. '
            'Utilisez un numéro Orange (07/27), MTN (05/25) ou Moov (01/21).'
        )
