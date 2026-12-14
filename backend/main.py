from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from core import data
from core.data import create_game
from core.dictionary import contains_word, get_random_word
from core.game import get_game_state, save_guess, score_guess
from core.models import GameStateResponse, GuessRequest, GuessResponse, NewGameRequest, NewGameResponse

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.get('/')
def read_root():
    return {'message': 'Hello World'}


@app.get('/health')
def health_check():
    return {'status': 'healthy'}


@app.post('/game')
def new_game(request: NewGameRequest) -> NewGameResponse:
    game = create_game(get_random_word(request.word_length))
    # Yes, if you can see the log file or stdout you can cheat.
    # If you can see the log file we have bigger problems anyway.
    print(f'New game created with word: {game.word}')
    return NewGameResponse(id=game.id)


@app.get('/game/{id}')
def get_game(id: int) -> GameStateResponse:
    game = data.get_game(id)
    return get_game_state(game)


@app.post('/game/{id}/guess', response_model=GuessResponse)
def guess(id: int, request: GuessRequest) -> GuessResponse | JSONResponse:
    game = data.get_game(int(id))
    state = get_game_state(game)
    if state.status != 'in_progress':
        raise HTTPException(400, detail='The game is already over!')
    if request.guess in game.guesses:
        raise HTTPException(400, detail="You've already guessed that word!")
    how_many_guesses = len(game.guesses) + 1
    if how_many_guesses > len(game.word) + 1:
        raise HTTPException(400, detail=f"You can't guess anymore (you used all {how_many_guesses})")
    if len(request.guess) != len(game.word):
        raise HTTPException(400, detail=f'Your guess must be {len(game.word)} letters long.')
    if not contains_word(request.guess):
        raise HTTPException(400, detail='That word is not in the dictionary.')
    guess = request.guess.lower()
    letter_breakdown = score_guess(game.word.lower(), guess)
    correct = guess == game.word.lower()
    save_guess(game, guess)
    return GuessResponse(
        correct=correct, guesses_remaining=(len(game.word) + 1 - how_many_guesses), letter_breakdown=letter_breakdown
    )
