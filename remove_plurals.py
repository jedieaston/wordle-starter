"""
SLOP! SLOP! I didn't write this, gpt-6.1-luna did!
Remove words that inflect recognizes as plural from the filtered word list.

Run from the repository root with:
    uv run --with=inflect python remove_plurals.py
"""

from pathlib import Path

import inflect

WORD_LIST = Path(__file__).with_name("backend/words_alpha_filtered.txt")


def main() -> None:
    engine = inflect.engine()
    words = WORD_LIST.read_text(encoding="utf-8").splitlines()
    # singular_noun() returns the corresponding singular form for recognized
    # plurals, and False when it does not identify the word as plural.
    plural_words = [word for word in words if engine.singular_noun(word)]
    remaining_words = [word for word in words if not engine.singular_noun(word)]
    removed_count = len(plural_words)

    WORD_LIST.write_text(
        "".join(f"{word}\n" for word in remaining_words), encoding="utf-8"
    )
    print(
        f"Removed {removed_count} positively identified plural nouns; {len(remaining_words)} words remain."
    )


if __name__ == "__main__":
    main()
