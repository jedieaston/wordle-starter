# Helpers for reading the magic list of words.

import random
from pathlib import Path


def open_words():
    """Open the filtered word list for reading."""
    # Let's just assume it's always in the working directory of the app.
    words_file = Path('words_alpha_filtered.txt')
    return words_file.open('r', encoding='utf-8')


def get_random_word(n: int) -> str:
    """Return a random word of length ``n`` from the filtered word list."""
    with open_words() as words_file:
        words = [word.strip() for word in words_file if len(word.strip()) == n]
    if not words:
        raise LookupError(f'No words of length {n} found in the dictionary.')
    return random.choice(words)


def contains_word(word: str) -> bool:
    """Return whether ``word`` is in the filtered word list."""
    target = word.strip().lower()
    with open_words() as words_file:
        return any(line.strip() == target for line in words_file)
