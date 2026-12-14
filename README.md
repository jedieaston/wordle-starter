# Wordle 

Just like real Wordle, but longer and with more words. I've implemented the backend API (used for validating guesses and managing game state) and the frontend (very ugly, but with all the buttons).

## Backend

The backend doesn't pull in any extra packages at runtime (although I added ruff for local development). It stores the game state in a single table in SQLite, and provides a couple endpoints to send guesses and check game state (verifying that you don't send too many guesses, or incorrectly sized guesses).

I suspect this wouldn't hold up with a lot of concurrent writers since I'm not using WAL mode or anything fancy in SQLite, but presumably one person is grading this at once.

## Frontend

The frontend is the React app that was here (no new runtime packages, just Prettier for my sanity), with a couple simple components to show the game and let you send in guesses by keyboard or clicking. You can start as many games as you want (albeit you need to finish or give up before moving to the next one), and if you refresh the page we will resume your game from where you were.

It's... brutalist at best. In real life, I would probably add some cool theming or what have you, but I was under a time constraint to get this over to you guys so I left it as it was.

## AI usage

I did use AI quite a bit, especially on the frontend just because I was low on time (and I don't think it did a terrible job). It was a mixture of GPT 6.1 Sol and Luna running through Codex.

I would say that the backend was 75% me and 25% Codex, and the frontend was 75% Codex and 25% me. I probably would not have chosen to have such a large `App.jsx`, but it does the job otherwise. 

## Extra notes

- The valid words were pulled from [here](https://github.com/dwyl/english-words/blob/master/words_alpha.txt), then filtered to 5-8 character words that appeared singular using the `inflect` package (https://stackoverflow.com/questions/12206276/how-to-check-if-given-word-is-in-plural-or-singular-form). There's still a bunch of weird words in there because we don't have a human editor like Wordle does, but we couldn't use their dictionary since we need more letters :)