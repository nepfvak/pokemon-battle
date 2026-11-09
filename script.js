const API_URL = 'https://pokeapi.co/api/v2/pokemon/';

const form = document.querySelector('#battle-form');
const firstInput = document.querySelector('#first-name');
const secondInput = document.querySelector('#second-name');
const message = document.querySelector('#message');
const count = document.querySelector('#count');
const clearAllButton = document.querySelector('#clear-all');
const log = document.querySelector('#log');

form.addEventListener('submit', handleSubmit);
clearAllButton.addEventListener('click', clearAll);

async function handleSubmit(event) {
  event.preventDefault();

  const firstName = firstInput.value.trim().toLowerCase();
  const secondName = secondInput.value.trim().toLowerCase();

  if (firstName === '' || secondName === '') {
    showMessage('Enter a Pokemon name in both boxes.');
    return;
  }

  if (firstName === secondName) {
    showMessage('Pick two different Pokemon.');
    return;
  }

  firstInput.value = '';
  secondInput.value = '';

  try {
    const [firstResponse, secondResponse] = await Promise.all([
      fetch(API_URL + firstName),
      fetch(API_URL + secondName),
    ]);

    const missing = [];
    if (!firstResponse.ok) {
      missing.push(firstName);
    }
    if (!secondResponse.ok) {
      missing.push(secondName);
    }
    if (missing.length > 0) {
      showMessage(`Couldn't find ${missing.join(' or ')}.`);
      return;
    }

    const [first, second] = await Promise.all([
      firstResponse.json(),
      secondResponse.json(),
    ]);

    addBattle(first, second);
    showMessage('');
  } catch (error) {
    console.error(error);
    showMessage("PokeAPI couldn't be reached. Check your connection and try again.");
  }
}

function addBattle(first, second) {
  const firstTotal = totalStats(first);
  const secondTotal = totalStats(second);

  const battle = document.createElement('article');
  battle.className = 'battle';

  const result = document.createElement('h3');
  if (firstTotal > secondTotal) {
    result.textContent = `${first.name} wins!`;
  } else if (secondTotal > firstTotal) {
    result.textContent = `${second.name} wins!`;
  } else {
    result.textContent = "It's a tie!";
  }

  const fighters = document.createElement('div');
  fighters.className = 'fighters';
  fighters.appendChild(createPokemonCard(first, firstTotal, firstTotal > secondTotal));
  fighters.appendChild(createPokemonCard(second, secondTotal, secondTotal > firstTotal));

  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.textContent = 'Remove';
  removeButton.addEventListener('click', function () {
    removeButton.parentElement.remove();
    updateCount();
  });

  battle.appendChild(result);
  battle.appendChild(fighters);
  battle.appendChild(removeButton);

  log.appendChild(battle);
  updateCount();
}

function createPokemonCard(pokemon, total, isWinner) {
  const card = document.createElement('div');
  card.className = 'pokemon';

  const sprite = document.createElement('img');
  sprite.setAttribute('src', pokemon.sprites.front_default);
  sprite.setAttribute('alt', `Front sprite of ${pokemon.name}`);

  const info = document.createElement('div');

  const name = document.createElement('p');
  name.className = 'name';
  name.textContent = pokemon.name;
  if (isWinner) {
    name.style.color = 'green';
  }

  const types = document.createElement('p');
  types.textContent = 'Types: ' + pokemon.types.map((entry) => entry.type.name).join(', ');

  const stats = document.createElement('p');
  stats.textContent = `Total stats: ${total}`;

  info.appendChild(name);
  info.appendChild(types);
  info.appendChild(stats);

  card.appendChild(sprite);
  card.appendChild(info);
  return card;
}

function totalStats(pokemon) {
  return pokemon.stats.reduce((sum, entry) => sum + entry.base_stat, 0);
}

function updateCount() {
  const battles = log.children.length;
  count.textContent = battles === 1 ? '1 battle' : `${battles} battles`;
}

function showMessage(text) {
  message.textContent = text;
}

function clearAll() {
  log.replaceChildren();
  showMessage('');
  updateCount();
}
