# API request/response models.

from typing import Literal

from pydantic import BaseModel, Field

Feedback = Literal['Green', 'Yellow', 'Grey']
"""
For each letter in a guess, the feedback you can get.
whether it is green (correct), yellow (in the target word but not in this place), or grey (not in the target word)
"""


class NewGameRequest(BaseModel):
    """
    Request model for creating a new game. Specifies the desired word length.
    """

    word_length: int = Field(..., ge=5, le=8)
    """
    The word length you want to play.
    """


class NewGameResponse(BaseModel):
    id: int
    """
    The ID of the game that was created.
    """


class GuessRequest(BaseModel):
    guess: str


class GuessResponse(BaseModel):
    correct: bool
    """
    Was it correct?
    """

    guesses_remaining: int
    """
    How many guesses you have left.
    """

    letter_breakdown: list[Feedback]
    """
    For each letter you gave us, the feedback indicating if it is green, yellow, or grey.
    """


class GameStateResponse(BaseModel):
    guesses: dict[str, list[Feedback]]
    """
    The guesses made so far and their corresponding feedback.
    """

    word_length: int
    """
    The length of the word to guess.
    """

    status: Literal['in_progress', 'won', 'lost']
    """
    The current status of the game.
    """

    guesses_remaining: int
    """
    How many guesses are remaining for the player.
    """

    dead_letters: list[str]
    """
    The letters that have been guessed and are not in the target word (grey feedback).
    """

    word: str | None
    """
    The target word, revealed only when the game is over.
    """
