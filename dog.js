/* =========================================================
   CONFIG — Dog CEO API, free, no key required
   https://dog.ceo/dog-api/
   ========================================================= */
const BREEDS_URL = 'https://dog.ceo/api/breeds/list/all';
const RANDOM_URL = 'https://dog.ceo/api/breeds/image/random';
const breedImageUrl = (breed) => `https://dog.ceo/api/breed/${breed}/images/random`;

const STORAGE_KEY = 'dog-favorites-v1';

/* ---------- DOM references ---------- */
const breedSelect = document.getElementById('breed-select');
const fetchBtn = document.getElementById('fetch-btn');
const saveBtn = document.getElementById('save-btn');
const loader = document.getElementById('loader');
const dogImage = document.getElementById('dog-image');
const breedLabel = document.getElementById('breed-label');
const favoritesGrid = document.getElementById('favorites-grid');
const favEmpty = document.getElementById('fav-empty');
const favCount = document.getElementById('fav-count');

let currentDog = null; // { url, breed }
let favorites = loadFavorites();

/* =========================================================
   FAVORITES (localStorage)
   ========================================================= */
function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

function renderFavorites() {
  favCount.textContent = favorites.length;
  favoritesGrid.innerHTML = '';

  if (favorites.length === 0) {
    favoritesGrid.appendChild(favEmpty);
    return;
  }

  favorites.forEach(fav => {
    const item = document.createElement('div');
    item.className = 'fav-item';
    item.innerHTML = `
      <img src="${fav.url}" alt="${fav.breed}" />
      <button class="fav-remove" data-url="${fav.url}" aria-label="Remove favorite">&times;</button>
    `;
    favoritesGrid.appendChild(item);
  });
}

favoritesGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.fav-remove');
  if (!btn) return;
  favorites = favorites.filter(f => f.url !== btn.dataset.url);
  saveFavorites();
  renderFavorites();
  updateSaveButtonState();
});

function isFavorited(url) {
  return favorites.some(f => f.url === url);
}

function updateSaveButtonState() {
  if (!currentDog) {
    saveBtn.disabled = true;
    saveBtn.classList.remove('saved');
    saveBtn.textContent = '♥ Save to favorites';
    return;
  }
  saveBtn.disabled = false;
  const saved = isFavorited(currentDog.url);
  saveBtn.classList.toggle('saved', saved);
  saveBtn.textContent = saved ? '♥ Saved' : '♥ Save to favorites';
}

saveBtn.addEventListener('click', () => {
  if (!currentDog) return;

  if (isFavorited(currentDog.url)) {
    favorites = favorites.filter(f => f.url !== currentDog.url);
  } else {
    favorites.push(currentDog);
  }

  saveFavorites();
  renderFavorites();
  updateSaveButtonState();
});

/* =========================================================
   BREEDS
   ========================================================= */
async function loadBreeds() {
  try {
    const res = await fetch(BREEDS_URL);
    const data = await res.json();
    const breeds = Object.keys(data.message).sort();

    breeds.forEach(breed => {
      const option = document.createElement('option');
      option.value = breed;
      option.textContent = capitalize(breed);
      breedSelect.appendChild(option);
    });
  } catch {
    // Silently ignore — "Any breed" still works without the list
  }
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/* =========================================================
   FETCH A DOG
   ========================================================= */
async function fetchDog() {
  const selectedBreed = breedSelect.value;

  setLoading(true);
  fetchBtn.disabled = true;

  try {
    const url = selectedBreed ? breedImageUrl(selectedBreed) : RANDOM_URL;
    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== 'success') throw new Error('Request failed');

    const breed = selectedBreed || extractBreedFromUrl(data.message);
    currentDog = { url: data.message, breed };

    displayDog(currentDog);
  } catch (err) {
    breedLabel.textContent = 'Could not fetch a dog — try again.';
  } finally {
    setLoading(false);
    fetchBtn.disabled = false;
  }
}

function extractBreedFromUrl(url) {
  // e.g. https://images.dog.ceo/breeds/hound-afghan/n02088094_1234.jpg
  const match = url.match(/breeds\/([^/]+)\//);
  if (!match) return '';
  return match[1].split('-').reverse().join(' ');
}

function displayDog(dog) {
  dogImage.src = dog.url;
  dogImage.onload = () => {
    dogImage.classList.remove('hidden');
  };
  breedLabel.textContent = dog.breed ? capitalize(dog.breed) : '';
  updateSaveButtonState();
}

function setLoading(isLoading) {
  if (isLoading) {
    loader.classList.remove('hidden');
    dogImage.classList.add('hidden');
    breedLabel.textContent = '';
  } else {
    loader.classList.add('hidden');
  }
}

/* =========================================================
   EVENTS
   ========================================================= */
fetchBtn.addEventListener('click', fetchDog);
breedSelect.addEventListener('change', fetchDog);

/* =========================================================
   INIT
   ========================================================= */
loadBreeds();
renderFavorites();
fetchDog();