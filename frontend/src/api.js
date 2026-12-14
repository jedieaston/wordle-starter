const API_URL = 'http://localhost:8000';

async function request(path, body) {
  const response = await fetch(
    `${API_URL}${path}`,
    body === undefined
      ? undefined
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
  );
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Server returned an unexpected response (${response.status})`);
  }
  if (!response.ok) {
    const message = data.Message ?? data.detail ?? `Request failed (${response.status})`;
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message));
  }
  return data;
}

export const createGame = (wordLength) => request('/game', { word_length: wordLength });
export const getGame = (id) => request(`/game/${id}`);
export const submitGuess = (id, guess) => request(`/game/${id}/guess`, { guess });
