# Interactions with persistent data storage.
# Yes, in real life some of this would work differently.
# I'm putting to the side the notion of "database migrations", "backups", etc. since this is a interview assessment.
import json
import sqlite3
from contextlib import closing

from pydantic import BaseModel, Field


class Game(BaseModel):
    """
    A game as it is presented in the database.
    Some of these fields should not be returned to the user so they can't cheat.
    """

    id: int = Field(...)

    guesses: list[str] = Field(...)

    # unlike "real" wordle, everyone doesn't get the same word that day since you can play more than once. when a game is created, we'll select a word and store it alongside this.
    word: str = Field(..., max_length=8, min_length=5)


def get_database() -> sqlite3.Connection:
    """
    Opens the database for read/write. Creates it if it doesn't exist. The database will always be at "data.db" in the working directory for the app, so for
    persistence you should make sure that's volume mounted out of the container.
    """
    db = sqlite3.connect('data.db')
    db.execute(
        """CREATE TABLE IF NOT EXISTS game (id INTEGER PRIMARY KEY AUTOINCREMENT, guesses TEXT NOT NULL, word TEXT NOT NULL) STRICT"""
    )
    return db


def get_game(id: int) -> Game:
    """
    Gets a game. Throws if it doesn't exist yet.
    """
    with closing(get_database()) as db:
        row = db.execute('SELECT id, guesses, word FROM game WHERE id = ?', (id,)).fetchone()
    if row is None:
        raise LookupError(f'Game {id} does not exist')
    return Game(id=(row[0]), guesses=json.loads(row[1]), word=row[2])


def create_game(word: str) -> Game:
    with closing(get_database()) as db, db:
        cursor = db.execute('INSERT INTO game (guesses, word) VALUES (?, ?)', ('[]', word))
        game_id = cursor.lastrowid
    if game_id is None:
        raise RuntimeError('Failed to create game.')
    return Game(id=(game_id), guesses=[], word=word)


def save_game(game: Game) -> bool:
    """Save an existing game, returning False if its ID does not exist."""
    with closing(get_database()) as db, db:
        cursor = db.execute(
            'UPDATE game SET guesses = ?, word = ? WHERE id = ?',
            (json.dumps(game.guesses), game.word, game.id),
        )
        return cursor.rowcount == 1
