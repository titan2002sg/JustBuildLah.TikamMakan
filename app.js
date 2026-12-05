// Tikam Makan — Neo-Brutalist Singapore meal spinner
// All features, Gemini calls, weather lookup, weighting math & Google Maps links preserved.

const CUISINES = [
  { name: 'Chinese', flag: '🇨🇳', food: '🥢', native: '中餐', color: '#FFE600', textColor: '#0D0D0D', dishHint: 'Zi char, Hainanese chicken rice, or bak chor mee' },
  { name: 'Malay', flag: '🇲🇾', food: '🍛', native: 'Melayu', color: '#22E584', textColor: '#0D0D0D', dishHint: 'Nasi padang, nasi lemak, or mee rebus' },
  { name: 'Indian', flag: '🇮🇳', food: '🫓', native: 'भारतीय', color: '#FF8A00', textColor: '#0D0D0D', dishHint: 'Crispy prata, banana leaf curry, or biryani' },
  { name: 'Western', flag: '🇺🇸', food: '🍔', native: 'Grill', color: '#38BDF8', textColor: '#0D0D0D', dishHint: 'Kopitiam chicken chop, fish & chips, or pasta' },
  { name: 'Japanese', flag: '🇯🇵', food: '🍜', native: '和食', color: '#FF66C4', textColor: '#0D0D0D', dishHint: 'Ramen, donburi, sushi, or katsu curry' },
  { name: 'Korean', flag: '🇰🇷', food: '🍗', native: '한식', color: '#A855F7', textColor: '#FFFDF5', dishHint: 'Bibimbap, kimchi jjigae, or Korean fried chicken' },
  { name: 'Thai', flag: '🇹🇭', food: '🍲', native: 'ไทย', color: '#84CC16', textColor: '#0D0D0D', dishHint: 'Pad kra pao, tom yum soup, or boat noodles' },
  { name: 'Vietnamese', flag: '🇻🇳', food: '🥖', native: 'Việt', color: '#00D4FF', textColor: '#0D0D0D', dishHint: 'Warm beef pho, crispy banh mi, or rice rolls' },
  { name: 'Indonesian', flag: '🇮🇩', food: '🍢', native: 'Indo', color: '#FACC15', textColor: '#0D0D0D', dishHint: 'Ayam penyet, ayam panggang, or gado-gado' },
  { name: 'Peranakan', flag: '🇸🇬', food: '🥣', native: '娘惹', color: '#6366F1', textColor: '#FFFDF5', dishHint: 'Laksa, ayam buah keluak, or babi pongteh' },
  { name: 'Dim Sum', flag: '🇭🇰', food: '🥟', native: '點心', color: '#2DD4BF', textColor: '#0D0D0D', dishHint: 'Har gow, siew mai, chee cheong fun, or liu sha bao' },
  { name: 'Mala', flag: '🇨🇳', food: '🌶️', native: '麻辣', color: '#FF3B30', textColor: '#FFFDF5', dishHint: 'Mala xiang guo or piping hot mala tang' }
];

const MOOD_CHEERS = {
  Tired: 'Easy comfort makan for a tired soul',
  Stressed: 'Stress-busting shiok meal incoming',
  Happy: 'Keep the good vibes rolling',
  Bored: 'Shake up your routine today',
  Lazy: 'Zero overthinking — go straight for',
  Adventurous: 'Bold call — time to feast on'
};

const SPIN_DURATION_MS = 4000;
const WHEEL_CX = 230;
const WHEEL_CY = 230;

// Screen & Navigation DOM elements
const screenMood = document.getElementById('screen-mood');
const screenRecent = document.getElementById('screen-recent');
const screenWheel = document.getElementById('screen-wheel');
const moodButtons = document.querySelectorAll('.mood-btn');
const recentBackBtn = document.getElementById('recent-back-btn');
const recentMoodPill = document.getElementById('recent-mood-pill');
const recentSubtitle = document.getElementById('recent-subtitle');
const recentChipsContainer = document.getElementById('recent-chips');
const recentLimitNote = document.getElementById('recent-limit-note');
const recentContinueBtn = document.getElementById('recent-continue-btn');
const recentSkipBtn = document.getElementById('recent-skip-btn');
const recentSkipTopBtn = document.getElementById('recent-skip-top-btn');
const changeMoodBtn = document.getElementById('change-mood-btn');
const selectedMoodPill = document.getElementById('selected-mood-pill');
const locationPillBtn = document.getElementById('location-pill-btn');
const locationPillText = document.getElementById('location-pill-text');
const soundToggleBtn = document.getElementById('sound-toggle-btn');
const soundIcon = document.getElementById('sound-icon');

// Wheel DOM elements
const wheelFrame = document.getElementById('wheel-frame');
const wheelSvg = document.getElementById('wheel-svg');
const wheelBulbsGroup = document.getElementById('wheel-bulbs');
const wheelRotor = document.getElementById('wheel-rotor');
const wheelHub = document.getElementById('wheel-hub');
const wheelPointer = document.getElementById('wheel-pointer');
const tickerValue = document.getElementById('ticker-value');
const spinBtn = document.getElementById('spin-btn');
const confettiCanvas = document.getElementById('confetti-canvas');

// Weather, Weighting & Pure Chaos DOM elements
const weatherBadge = document.getElementById('weather-badge');
const weatherIcon = document.getElementById('weather-icon');
const weatherText = document.getElementById('weather-text');
const weatherFallback = document.getElementById('weather-fallback');
const weatherSunnyBtn = document.getElementById('weather-sunny-btn');
const weatherRainyBtn = document.getElementById('weather-rainy-btn');
const pureChaosCheckbox = document.getElementById('pure-chaos-checkbox');
const tiltExplanation = document.getElementById('tilt-explanation');

// Location & API Key DOM elements
const manualLocationCard = document.getElementById('manual-location-card');
const manualLocationPrompt = document.getElementById('manual-location-prompt');
const manualLocationForm = document.getElementById('manual-location-form');
const manualLocationInput = document.getElementById('manual-location-input');
const manualLocationError = document.getElementById('manual-location-error');

const apiKeyCard = document.getElementById('api-key-card');
const apiKeyForm = document.getElementById('api-key-form');
const apiKeyInput = document.getElementById('api-key-input');
const apiKeyFeedback = document.getElementById('api-key-feedback');

// Slide-Up Result Bottom Card DOM elements
const resultBackdrop = document.getElementById('result-backdrop');
const resultSheet = document.getElementById('result-sheet');
const closeSheetBtn = document.getElementById('close-sheet-btn');
const resultKicker = document.getElementById('result-kicker');
const resultBadge = document.getElementById('result-badge');
const resultCuisine = document.getElementById('result-cuisine');
const resultIdea = document.getElementById('result-idea');
const dishesHeading = document.getElementById('dishes-heading');
const dishesLoading = document.getElementById('dishes-loading');
const dishesLoadingText = document.getElementById('dishes-loading-text');
const dishesList = document.getElementById('dishes-list');
const dishesError = document.getElementById('dishes-error');
const dishesErrorText = document.getElementById('dishes-error-text');
const findNearMeBtn = document.getElementById('find-near-me-btn');
const mapsLocationHint = document.getElementById('maps-location-hint');
const sheetSpinAgainBtn = document.getElementById('sheet-spin-again-btn');
const shareBtn = document.getElementById('share-btn');

// App State
let currentMood = 'Happy';
let currentRotation = 0;
let isSpinning = false;
let soundEnabled = true;
let audioCtx = null;

let lastWinningCuisine = null;
let activeSpinId = 0;
let activeDishFetchController = null;
let activeWeightRequestId = 0;
let hasAskedLocationOnce = false;
let apiKeyConfigured = false;
let moodTransitionTimer = null;

// Marquee lights state
let bulbElements = [];
let bulbPhase = 0;
let bulbInterval = null;

// Weather & Weighting state
let pureChaosMode = false;
const recentCuisines = new Set();
let weatherState = {
  condition: 'Sunny',
  area: '',
  fromFallback: false
};
let activeWeights = CUISINES.map(() => 1);
let activeExplanation = 'All 12 cuisines start equal — checking your mood & weather...';
let wheelSlices = [];
const weightsCache = new Map();

// Location state: 'unset' | 'pending' | 'coords' | 'denied' | 'manual'
const locationState = {
  mode: 'unset',
  latitude: null,
  longitude: null,
  query: ''
};

function getTrueRandomInt(max) {
  if (window.crypto && window.crypto.getRandomValues) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buffer = new Uint32Array(1);
    let value;
    do {
      window.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % max;
  }
  return Math.floor(Math.random() * max);
}

function getTrueRandomRange(min, max) {
  if (window.crypto && window.crypto.getRandomValues) {
    const buffer = new Uint32Array(1);
    window.crypto.getRandomValues(buffer);
    return min + (buffer[0] / 0x100000000) * (max - min);
  }
  return min + Math.random() * (max - min);
}

function getWeatherEmoji(forecast) {
  const f = (forecast || '').toLowerCase();
  if (f.includes('thunder')) return '⛈️';
  if (f.includes('rain') || f.includes('shower')) return '🌧️';
  if (f.includes('cloud')) return '⛅';
  if (f.includes('wind')) return '💨';
  if (f.includes('haze') || f.includes('mist')) return '🌫️';
  if (f.includes('night')) return '🌙';
  return '☀️';
}

/**
 * Build 24 Neo-Brutalist chasing marquee bulbs around the wheel bezel
 */
function buildMarqueeBulbs() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const count = 24;
  const ringR = 212;

  wheelBulbsGroup.innerHTML = '';
  bulbElements = [];

  for (let i = 0; i < count; i++) {
    const rad = ((i * (360 / count) - 90) * Math.PI) / 180;
    const bx = WHEEL_CX + ringR * Math.cos(rad);
    const by = WHEEL_CY + ringR * Math.sin(rad);

    const bulb = document.createElementNS(svgNS, 'circle');
    bulb.setAttribute('cx', bx.toFixed(2));
    bulb.setAttribute('cy', by.toFixed(2));
    bulb.setAttribute('r', '4.6');
    bulb.setAttribute('stroke', '#0D0D0D');
    bulb.setAttribute('stroke-width', '1.8');
    bulb.setAttribute('fill', i % 2 === 0 ? '#FFE600' : '#4A463F');
    wheelBulbsGroup.appendChild(bulb);
    bulbElements.push(bulb);
  }

  setMarqueeSpeed('idle');
}

function setMarqueeSpeed(mode) {
  clearInterval(bulbInterval);
  const delay = mode === 'spin' ? 95 : mode === 'win' ? 140 : 520;
  bulbInterval = setInterval(() => {
    bulbPhase = (bulbPhase + 1) % 4;
    for (let i = 0; i < bulbElements.length; i++) {
      let color;
      if (mode === 'win') {
        const winColors = ['#FFE600', '#22E584', '#FF3B30', '#00D4FF'];
        color = winColors[(i + bulbPhase) % winColors.length];
      } else if (mode === 'spin') {
        color = (i + bulbPhase) % 3 === 0 ? '#FFE600' : (i + bulbPhase) % 3 === 1 ? '#FF3B30' : '#FFFDF5';
      } else {
        color = (i + bulbPhase) % 2 === 0 ? '#FFE600' : '#4B4842';
      }
      bulbElements[i].setAttribute('fill', color);
    }
  }, delay);
}

/**
 * Return visible cuisines & effective weights
 */
function getWheelEntries() {
  const entries = [];
  CUISINES.forEach((cuisine, idx) => {
    const isRecent = recentCuisines.has(cuisine.name);
    if (currentMood === 'Adventurous' && isRecent) {
      return;
    }
    let weight;
    if (pureChaosMode) {
      weight = 1;
    } else if (isRecent) {
      weight = 1;
    } else {
      weight = activeWeights[idx] || 1;
    }
    entries.push({ cuisine, weight, isRecent });
  });

  if (entries.length === 0) {
    return CUISINES.map((cuisine) => ({ cuisine, weight: 1, isRecent: false }));
  }
  return entries;
}

/**
 * Keep every single wheel label right-side-up (never upside down) at any rotation angle
 */
function updateWheelLabelOrientations(rotationDeg) {
  for (let i = 0; i < wheelSlices.length; i++) {
    const s = wheelSlices[i];
    if (!s.textEl || s.isSingleCircle) continue;

    const screenDeg = (((s.centerDeg + rotationDeg) % 360) + 360) % 360;
    const isLeftHalf = screenDeg > 90 && screenDeg < 270;

    if (isLeftHalf !== s.isFlipped) {
      s.isFlipped = isLeftHalf;
      const anchorX = isLeftHalf ? '-188' : '188';
      const anchorMode = isLeftHalf ? 'start' : 'end';

      if (isLeftHalf) {
        s.textEl.setAttribute('transform', 'rotate(180)');
      } else {
        s.textEl.removeAttribute('transform');
      }
      s.textEl.setAttribute('x', anchorX);
      s.textEl.setAttribute('text-anchor', anchorMode);

      if (s.subTextEl) {
        if (isLeftHalf) {
          s.subTextEl.setAttribute('transform', 'rotate(180)');
        } else {
          s.subTextEl.removeAttribute('transform');
        }
        s.subTextEl.setAttribute('x', anchorX);
        s.subTextEl.setAttribute('text-anchor', anchorMode);
      }
    }
  }
}

/**
 * Update the live suspense ticker above the wheel
 */
function updateLiveTicker(sliceIndex) {
  const s = wheelSlices[sliceIndex];
  if (!s) return;
  const c = s.cuisine;
  tickerValue.textContent = `${c.flag} ${c.name.toUpperCase()} · ${c.native}`;
}

/**
 * Build the big Neo-Brutalist SVG wheel slices with flags + native scripts
 */
function buildWheel() {
  const radius = 200;
  const svgNS = 'http://www.w3.org/2000/svg';

  const entries = getWheelEntries();
  const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);

  wheelRotor.innerHTML = '';
  wheelSlices = [];

  if (entries.length === 1) {
    const only = entries[0];
    const fullCircle = document.createElementNS(svgNS, 'circle');
    fullCircle.setAttribute('cx', String(WHEEL_CX));
    fullCircle.setAttribute('cy', String(WHEEL_CY));
    fullCircle.setAttribute('r', String(radius));
    fullCircle.setAttribute('fill', only.cuisine.color);
    fullCircle.setAttribute('stroke', '#0D0D0D');
    fullCircle.setAttribute('stroke-width', '3.5');
    wheelRotor.appendChild(fullCircle);

    const text = document.createElementNS(svgNS, 'text');
    text.setAttribute('x', String(WHEEL_CX));
    text.setAttribute('y', String(WHEEL_CY - 104));
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'central');
    text.setAttribute('font-family', "'Archivo Black', sans-serif");
    text.setAttribute('font-size', '22');
    text.setAttribute('fill', only.cuisine.textColor);
    text.textContent = `${only.cuisine.flag} ${only.cuisine.name.toUpperCase()} ${only.cuisine.native}`;
    wheelRotor.appendChild(text);

    wheelSlices.push({
      index: 0,
      cuisine: only.cuisine,
      weight: only.weight,
      startDeg: -90,
      endDeg: 270,
      spanDeg: 360,
      centerDeg: -90,
      textEl: text,
      isSingleCircle: true,
      isFlipped: false
    });
    updateLiveTicker(0);
    return;
  }

  let cursorDeg = -90;

  entries.forEach((entry, index) => {
    const { cuisine, weight } = entry;
    const spanDeg = (weight / totalWeight) * 360;
    const startDeg = cursorDeg;
    const endDeg = cursorDeg + spanDeg;
    const centerDeg = startDeg + spanDeg / 2;
    cursorDeg = endDeg;

    const startRad = (startDeg * Math.PI) / 180;
    const endRad = (endDeg * Math.PI) / 180;

    const x1 = WHEEL_CX + radius * Math.cos(startRad);
    const y1 = WHEEL_CY + radius * Math.sin(startRad);
    const x2 = WHEEL_CX + radius * Math.cos(endRad);
    const y2 = WHEEL_CY + radius * Math.sin(endRad);
    const largeArcFlag = spanDeg > 180 ? 1 : 0;

    // Main vibrant neo-brutalist slice
    const slicePath = document.createElementNS(svgNS, 'path');
    const d = [
      `M ${WHEEL_CX} ${WHEEL_CY}`,
      `L ${x1.toFixed(3)} ${y1.toFixed(3)}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}`,
      'Z'
    ].join(' ');

    slicePath.setAttribute('d', d);
    slicePath.setAttribute('fill', cuisine.color);
    slicePath.setAttribute('stroke', '#0D0D0D');
    slicePath.setAttribute('stroke-width', '3');
    slicePath.setAttribute('stroke-linejoin', 'round');
    wheelRotor.appendChild(slicePath);

    // Big, bold, phone-readable Neo-Brutalist slice typography
    const isWideSlice = spanDeg >= 30;
    const isLongName = cuisine.name.length >= 9;
    let mainFontSize;
    if (isWideSlice) {
      mainFontSize = isLongName ? 15.5 : 18;
    } else if (spanDeg >= 20) {
      mainFontSize = isLongName ? 13.5 : 15.5;
    } else {
      mainFontSize = isLongName ? 12.2 : 13.8;
    }

    const labelGroup = document.createElementNS(svgNS, 'g');
    labelGroup.setAttribute('transform', `translate(${WHEEL_CX}, ${WHEEL_CY}) rotate(${centerDeg.toFixed(3)})`);

    const text = document.createElementNS(svgNS, 'text');
    text.setAttribute('x', '188');
    text.setAttribute('y', isWideSlice ? '-8' : '0');
    text.setAttribute('text-anchor', 'end');
    text.setAttribute('dominant-baseline', 'central');
    text.setAttribute('font-family', "'Archivo Black', Impact, sans-serif");
    text.setAttribute('font-size', String(mainFontSize));
    text.setAttribute('letter-spacing', '0.3');
    text.setAttribute('fill', cuisine.textColor);
    if (cuisine.textColor !== '#0D0D0D') {
      text.setAttribute('stroke', '#0D0D0D');
      text.setAttribute('stroke-width', '2.8');
      text.setAttribute('paint-order', 'stroke fill');
      text.setAttribute('stroke-linejoin', 'round');
    }
    text.textContent = `${cuisine.flag} ${cuisine.name.toUpperCase()}`;
    labelGroup.appendChild(text);

    // On wider slices, show the native language script boldly right underneath
    let subTextEl = null;
    if (isWideSlice) {
      subTextEl = document.createElementNS(svgNS, 'text');
      subTextEl.setAttribute('x', '188');
      subTextEl.setAttribute('y', '12');
      subTextEl.setAttribute('text-anchor', 'end');
      subTextEl.setAttribute('dominant-baseline', 'central');
      subTextEl.setAttribute('font-family', "'Space Grotesk', sans-serif");
      subTextEl.setAttribute('font-size', '13.5');
      subTextEl.setAttribute('font-weight', '700');
      subTextEl.setAttribute('fill', cuisine.textColor);
      if (cuisine.textColor !== '#0D0D0D') {
        subTextEl.setAttribute('stroke', '#0D0D0D');
        subTextEl.setAttribute('stroke-width', '2.2');
        subTextEl.setAttribute('paint-order', 'stroke fill');
      }
      subTextEl.textContent = cuisine.native;
      labelGroup.appendChild(subTextEl);
    }

    wheelRotor.appendChild(labelGroup);

    wheelSlices.push({
      index,
      cuisine,
      weight,
      startDeg,
      endDeg,
      spanDeg,
      centerDeg,
      textEl: text,
      subTextEl,
      isSingleCircle: false,
      isFlipped: false
    });
  });

  // Inner brutalist ring accent
  const innerRing = document.createElementNS(svgNS, 'circle');
  innerRing.setAttribute('cx', String(WHEEL_CX));
  innerRing.setAttribute('cy', String(WHEEL_CY));
  innerRing.setAttribute('r', '52');
  innerRing.setAttribute('fill', 'none');
  innerRing.setAttribute('stroke', 'rgba(13, 13, 13, 0.22)');
  innerRing.setAttribute('stroke-width', '2');
  wheelRotor.appendChild(innerRing);

  // Heavy mechanical pegs on each slice border
  wheelSlices.forEach((slice) => {
    const rad = (slice.startDeg * Math.PI) / 180;
    const px = WHEEL_CX + (radius - 4) * Math.cos(rad);
    const py = WHEEL_CY + (radius - 4) * Math.sin(rad);

    const peg = document.createElementNS(svgNS, 'circle');
    peg.setAttribute('cx', px.toFixed(2));
    peg.setAttribute('cy', py.toFixed(2));
    peg.setAttribute('r', '4.8');
    peg.setAttribute('fill', '#FFFDF5');
    peg.setAttribute('stroke', '#0D0D0D');
    peg.setAttribute('stroke-width', '2.5');
    wheelRotor.appendChild(peg);
  });

  wheelRotor.setAttribute('transform', `rotate(${currentRotation.toFixed(2)} ${WHEEL_CX} ${WHEEL_CY})`);
  updateWheelLabelOrientations(currentRotation);
  updateLiveTicker(getSliceIndexAtRotation(currentRotation));
}

function getSliceIndexAtRotation(rotationDeg) {
  const relDeg = (((-rotationDeg) % 360) + 360) % 360;
  for (let i = 0; i < wheelSlices.length; i++) {
    const s = wheelSlices[i];
    const start = s.startDeg + 90;
    const end = s.endDeg + 90;
    if (relDeg >= start && relDeg < end) {
      return i;
    }
  }
  return 0;
}

function updateTiltExplanation() {
  const recentCount = recentCuisines.size;
  if (pureChaosMode) {
    if (currentMood === 'Adventurous' && recentCount > 0) {
      tiltExplanation.textContent = `Pure chaos: all ${wheelSlices.length} remaining cuisines are equal!`;
    } else {
      tiltExplanation.textContent = 'Pure chaos: all 12 cuisines have equal slices!';
    }
    return;
  }

  let note = activeExplanation;
  if (recentCount > 0) {
    if (currentMood === 'Adventurous') {
      note += ` (${recentCount} recent removed)`;
    } else {
      note += ` (${recentCount} recent shrunk)`;
    }
  }
  tiltExplanation.textContent = note;
}

async function refreshWeatherAndWeights() {
  const params = new URLSearchParams();
  if (locationState.mode === 'coords' && locationState.latitude !== null) {
    params.set('lat', String(locationState.latitude));
    params.set('lng', String(locationState.longitude));
  } else if (locationState.mode === 'manual' && locationState.query) {
    params.set('area', locationState.query);
  }

  const queryStr = params.toString() ? `?${params.toString()}` : '';

  try {
    const res = await fetch(`/api/weather${queryStr}`);
    const data = await res.json();

    if (res.ok && data && data.ok && data.forecast) {
      weatherState.condition = data.forecast;
      weatherState.area = data.area || 'Singapore';
      weatherState.fromFallback = false;

      weatherIcon.textContent = getWeatherEmoji(data.forecast);
      weatherText.textContent = `${data.forecast} · ${weatherState.area}`;
      weatherBadge.hidden = false;
      weatherFallback.hidden = true;
    } else {
      showWeatherFallbackButtons();
    }
  } catch (_) {
    showWeatherFallbackButtons();
  }

  await fetchWheelWeights();
}

function showWeatherFallbackButtons() {
  weatherState.fromFallback = true;
  if (weatherState.condition !== 'Sunny' && weatherState.condition !== 'Rainy') {
    weatherState.condition = 'Sunny';
  }
  weatherBadge.hidden = true;
  weatherFallback.hidden = false;
  weatherSunnyBtn.classList.toggle('is-selected', weatherState.condition === 'Sunny');
  weatherRainyBtn.classList.toggle('is-selected', weatherState.condition === 'Rainy');
}

async function fetchWheelWeights() {
  const cacheKey = `${currentMood}::${weatherState.condition}`;
  if (weightsCache.has(cacheKey)) {
    const cached = weightsCache.get(cacheKey);
    activeWeights = cached.weights.slice();
    activeExplanation = cached.explanation;
    if (!isSpinning) {
      buildWheel();
      updateTiltExplanation();
    }
    return;
  }

  const requestId = ++activeWeightRequestId;
  if (!pureChaosMode) {
    tiltExplanation.textContent = `Weighting slices for ${currentMood.toLowerCase()} & ${weatherState.condition.toLowerCase()}...`;
  }

  try {
    const res = await fetch('/api/wheel-weights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mood: currentMood,
        weather: weatherState.condition
      })
    });
    const data = await res.json();
    if (requestId !== activeWeightRequestId) return;

    if (data.error === 'missing_api_key' || data.error === 'invalid_api_key') {
      apiKeyConfigured = false;
      activeWeights = CUISINES.map(() => 1);
      activeExplanation = 'Add your Gemini API key (🔑) to tilt the wheel by mood & weather.';
      if (!isSpinning) {
        buildWheel();
        updateTiltExplanation();
      }
      return;
    }

    if (data.weights && typeof data.weights === 'object') {
      const parsedWeights = CUISINES.map((c) => {
        const w = Number(data.weights[c.name]);
        return Number.isFinite(w) ? Math.max(1, Math.min(3, Math.round(w))) : 1;
      });
      const explanation =
        data.explanation ||
        `${weatherState.condition} and ${currentMood.toLowerCase()}: matching cuisines get bigger slices.`;

      weightsCache.set(cacheKey, { weights: parsedWeights, explanation });
      activeWeights = parsedWeights;
      activeExplanation = explanation;

      if (!isSpinning) {
        buildWheel();
        updateTiltExplanation();
      }
    }
  } catch (_) {
    if (requestId !== activeWeightRequestId) return;
    activeExplanation = 'Using equal slices right now (could not reach Gemini).';
    if (!isSpinning) {
      updateTiltExplanation();
    }
  }
}

function encodePlus(text) {
  return encodeURIComponent(text.trim()).replace(/%20/g, '+');
}

function buildGoogleMapsUrl(cuisine) {
  const cuisineEncoded = encodePlus(cuisine);

  if (
    locationState.mode === 'coords' &&
    typeof locationState.latitude === 'number' &&
    typeof locationState.longitude === 'number'
  ) {
    const lat = locationState.latitude.toFixed(6);
    const lng = locationState.longitude.toFixed(6);
    return `https://www.google.com/maps/search/?api=1&query=${cuisineEncoded}+food+near+${lat},${lng}`;
  }

  if (locationState.mode === 'manual' && locationState.query) {
    const area = locationState.query.trim();
    const withSg = area.toLowerCase().includes('singapore') ? area : `${area} Singapore`;
    return `https://www.google.com/maps/search/?api=1&query=${cuisineEncoded}+food+near+${encodePlus(withSg)}`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${cuisineEncoded}+food+near+Singapore`;
}

function updateMapsButton(cuisine) {
  if (!cuisine) return;
  findNearMeBtn.textContent = `FIND ${cuisine.toUpperCase()} NEAR ME`;
  findNearMeBtn.href = buildGoogleMapsUrl(cuisine);

  if (locationState.mode === 'coords') {
    mapsLocationHint.textContent = 'Opens Google Maps near your current location';
  } else if (locationState.mode === 'manual' && locationState.query) {
    mapsLocationHint.textContent = `Opens Google Maps near ${locationState.query}`;
  } else if (locationState.mode === 'pending') {
    mapsLocationHint.textContent = 'Waiting for location permission (or type an area)';
  } else {
    mapsLocationHint.textContent = 'Tip: Tap 📍 to set your area or postal code';
  }
}

function ensureAudioContext() {
  if (!soundEnabled) return null;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  } catch (_) {}
  return audioCtx;
}

function playPegTick(intensity = 1) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(580 + intensity * 120, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.026);

    gain.gain.setValueAtTime(0.065 * Math.min(1, intensity), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  } catch (_) {}
}

function playWinChime() {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch (_) {}
}

function triggerCelebration() {
  wheelFrame.classList.remove('is-celebrating');
  void wheelFrame.offsetWidth;
  wheelFrame.classList.add('is-celebrating');
  setMarqueeSpeed('win');
  setTimeout(() => {
    if (!isSpinning) setMarqueeSpeed('idle');
  }, 1800);

  if (navigator.vibrate) {
    try {
      navigator.vibrate([25, 35, 55]);
    } catch (_) {}
  }

  launchConfetti();
}

function launchConfetti() {
  const ctx = confettiCanvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  confettiCanvas.width = window.innerWidth * dpr;
  confettiCanvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);

  const colors = ['#FFE600', '#FF3B30', '#22E584', '#00D4FF', '#FF66C4', '#0D0D0D'];
  const pieces = Array.from({ length: 80 }, (_, i) => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 90,
    y: window.innerHeight * 0.4,
    vx: (Math.random() - 0.5) * 15,
    vy: -Math.random() * 13 - 5,
    size: 6 + Math.random() * 6,
    color: colors[i % colors.length],
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.28,
    gravity: 0.34,
    alpha: 1
  }));

  let frame = 0;
  function step() {
    frame++;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    let activeCount = 0;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.rot += p.vRot;
      if (frame > 85) {
        p.alpha = Math.max(0, p.alpha - 0.035);
      }

      if (p.y < window.innerHeight + 30 && p.alpha > 0) {
        activeCount++;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.strokeStyle = '#0D0D0D';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
    }

    if (activeCount > 0 && frame < 130) {
      requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }
  requestAnimationFrame(step);
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {}
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (_) {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function getSharePlaceLabel() {
  if (locationState.mode === 'manual' && locationState.query) {
    return locationState.query.trim();
  }
  if (weatherState.area && weatherState.area.trim()) {
    return weatherState.area.trim();
  }
  return 'Singapore';
}

async function checkApiKeyStatus() {
  try {
    const res = await fetch('/api/key-status');
    if (res.ok) {
      const data = await res.json();
      apiKeyConfigured = Boolean(data.configured);
    }
  } catch (_) {}
}

function updateLocationBadge() {
  if (locationState.mode === 'coords') {
    locationPillText.textContent = 'My location';
  } else if (locationState.mode === 'manual' && locationState.query) {
    locationPillText.textContent = locationState.query;
  } else {
    locationPillText.textContent = 'Set area';
  }
  locationPillBtn.hidden = false;
}

function showManualLocationBox(promptMessage) {
  if (promptMessage) {
    manualLocationPrompt.textContent = promptMessage;
  }
  manualLocationError.hidden = true;
  manualLocationCard.hidden = false;
  if (locationState.mode === 'manual' && locationState.query) {
    manualLocationInput.value = locationState.query;
  }
}

function requestLocationOnFirstSpin() {
  if (hasAskedLocationOnce || locationState.mode === 'manual' || locationState.mode === 'coords') return;
  hasAskedLocationOnce = true;

  if (!navigator.geolocation) {
    locationState.mode = 'denied';
    showManualLocationBox('Your browser cannot share GPS — type an area or postal code instead:');
    if (lastWinningCuisine) updateMapsButton(lastWinningCuisine);
    return;
  }

  locationState.mode = 'pending';

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (locationState.mode !== 'manual') {
        locationState.mode = 'coords';
        locationState.latitude = pos.coords.latitude;
        locationState.longitude = pos.coords.longitude;
        manualLocationCard.hidden = true;
        updateLocationBadge();
        if (lastWinningCuisine) updateMapsButton(lastWinningCuisine);
        refreshWeatherAndWeights();
      }
    },
    (err) => {
      if (locationState.mode === 'manual') return;
      locationState.mode = 'denied';
      const deniedMsg =
        err && err.code === 1
          ? "Location permission was denied — type an area or Singapore postal code instead:"
          : "Couldn't get your GPS location — type an area or Singapore postal code instead:";
      showManualLocationBox(deniedMsg);
      if (lastWinningCuisine) updateMapsButton(lastWinningCuisine);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 180000
    }
  );
}

function openResultSheet() {
  resultBackdrop.hidden = false;
  resultSheet.hidden = false;
  resultSheet.scrollTop = 0;
}

function closeResultSheet() {
  resultBackdrop.hidden = true;
  resultSheet.hidden = true;
}

/**
 * Build tappable cuisine chips with country flags + native language scripts
 */
function buildRecentChips() {
  recentChipsContainer.innerHTML = '';

  CUISINES.forEach((cuisine) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'cuisine-chip';
    chip.dataset.cuisine = cuisine.name;

    const isSelected = recentCuisines.has(cuisine.name);
    if (isSelected) {
      chip.classList.add('is-selected');
    }
    chip.setAttribute('aria-pressed', String(isSelected));

    const icons = document.createElement('span');
    icons.className = 'chip-icons';
    icons.textContent = `${cuisine.food} ${cuisine.flag}`;
    icons.setAttribute('aria-hidden', 'true');

    const en = document.createElement('span');
    en.className = 'chip-en';
    en.textContent = cuisine.name;

    const native = document.createElement('span');
    native.className = 'chip-native';
    native.textContent = cuisine.native;

    const check = document.createElement('span');
    check.className = 'chip-check';
    check.textContent = isSelected ? '✓' : '';

    chip.appendChild(icons);
    chip.appendChild(en);
    chip.appendChild(native);
    chip.appendChild(check);

    chip.addEventListener('click', () => {
      if (recentCuisines.has(cuisine.name)) {
        recentCuisines.delete(cuisine.name);
        recentLimitNote.hidden = true;
      } else {
        if (currentMood === 'Adventurous' && recentCuisines.size >= CUISINES.length - 1) {
          recentLimitNote.hidden = false;
          return;
        }
        recentCuisines.add(cuisine.name);
        recentLimitNote.hidden = true;
      }
      buildRecentChips();
    });

    recentChipsContainer.appendChild(chip);
  });

  const count = recentCuisines.size;
  recentContinueBtn.textContent =
    count > 0 ? `GO TO WHEEL (${count} PICKED)` : 'GO TO WHEEL';
}

function selectMood(mood) {
  currentMood = mood;
  selectedMoodPill.textContent = mood.toUpperCase();
  recentMoodPill.textContent = mood.toUpperCase();

  if (mood === 'Adventurous' && recentCuisines.size >= CUISINES.length) {
    recentCuisines.delete(CUISINES[CUISINES.length - 1].name);
  }

  recentSubtitle.textContent =
    mood === 'Adventurous'
      ? "Tap any you've had recently — since you're Adventurous, we'll remove them from the wheel!"
      : "Tap any you've had recently and we'll give them the smallest slice.";

  recentLimitNote.hidden = true;
  buildRecentChips();

  closeResultSheet();
  screenMood.hidden = true;
  screenMood.classList.remove('active');
  screenWheel.hidden = true;
  screenWheel.classList.remove('active');
  screenRecent.hidden = false;
  screenRecent.classList.add('active');
}

function goToWheelScreen() {
  closeResultSheet();
  screenMood.hidden = true;
  screenMood.classList.remove('active');
  screenRecent.hidden = true;
  screenRecent.classList.remove('active');
  screenWheel.hidden = false;
  screenWheel.classList.add('active');

  buildWheel();
  updateTiltExplanation();
  refreshWeatherAndWeights();
}

function showMoodScreen() {
  if (isSpinning) return;
  closeResultSheet();
  moodButtons.forEach((b) => b.classList.remove('is-tapped'));
  screenWheel.hidden = true;
  screenWheel.classList.remove('active');
  screenRecent.hidden = true;
  screenRecent.classList.remove('active');
  screenMood.hidden = false;
  screenMood.classList.add('active');
}

function renderDishes(cuisine, dishes) {
  dishesList.innerHTML = '';

  dishes.forEach((dish) => {
    const card = document.createElement('article');
    card.className = 'dish-card';

    const nameEl = document.createElement('h4');
    nameEl.className = 'dish-name';
    nameEl.textContent = dish.name;

    const lineEl = document.createElement('p');
    lineEl.className = 'dish-line';
    lineEl.textContent = dish.line;

    card.appendChild(nameEl);
    card.appendChild(lineEl);
    dishesList.appendChild(card);
  });

  dishesHeading.textContent = `3 ${cuisine.toUpperCase()} DISHES FOR YOUR MOOD`;
  dishesLoading.hidden = true;
  dishesError.hidden = true;
  dishesList.hidden = false;
}

async function fetchDishSuggestions(cuisine, mood, spinId) {
  if (!apiKeyConfigured) {
    await checkApiKeyStatus();
    if (!apiKeyConfigured) {
      dishesLoading.hidden = true;
      dishesList.hidden = true;
      dishesError.hidden = true;
      apiKeyCard.hidden = false;
      return;
    }
  }

  if (activeDishFetchController) {
    activeDishFetchController.abort();
  }
  const controller = new AbortController();
  activeDishFetchController = controller;

  dishesHeading.textContent = `3 ${cuisine.toUpperCase()} DISHES FOR YOUR MOOD`;
  dishesLoadingText.textContent = `Picking 3 ${cuisine} dishes for your ${mood.toLowerCase()} mood...`;
  dishesList.hidden = true;
  dishesError.hidden = true;
  dishesLoading.hidden = false;

  try {
    const res = await fetch('/api/dish-suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cuisine, mood }),
      signal: controller.signal
    });

    if (spinId !== activeSpinId) return;

    const data = await res.json();
    if (spinId !== activeSpinId) return;

    if (data.error === 'missing_api_key' || data.error === 'invalid_api_key') {
      apiKeyConfigured = false;
      dishesLoading.hidden = true;
      apiKeyCard.hidden = false;
      if (data.error === 'invalid_api_key') {
        apiKeyFeedback.textContent = data.message;
        apiKeyFeedback.hidden = false;
      }
      return;
    }

    if (data.error || !Array.isArray(data.dishes) || data.dishes.length === 0) {
      dishesLoading.hidden = true;
      dishesErrorText.textContent =
        data.message || "Couldn't load dish suggestions right now — you can still tap below to open Google Maps.";
      dishesError.hidden = false;
      return;
    }

    renderDishes(cuisine, data.dishes);
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    if (spinId !== activeSpinId) return;
    dishesLoading.hidden = true;
    dishesErrorText.textContent =
      "Couldn't load dish suggestions right now — you can still tap below to open Google Maps.";
    dishesError.hidden = false;
  }
}

function pickWeightedRandomSlice() {
  const totalWeight = wheelSlices.reduce((sum, s) => sum + s.weight, 0);
  let r = getTrueRandomInt(totalWeight);
  for (let i = 0; i < wheelSlices.length; i++) {
    if (r < wheelSlices[i].weight) {
      return wheelSlices[i];
    }
    r -= wheelSlices[i].weight;
  }
  return wheelSlices[wheelSlices.length - 1];
}

function spinWheel(direction = 1) {
  if (isSpinning) return;
  isSpinning = true;
  activeSpinId += 1;
  const mySpinId = activeSpinId;
  const spinDir = direction < 0 ? -1 : 1;

  if (activeDishFetchController) {
    activeDishFetchController.abort();
    activeDishFetchController = null;
  }

  ensureAudioContext();
  requestLocationOnFirstSpin();
  closeResultSheet();
  setMarqueeSpeed('spin');

  pureChaosCheckbox.disabled = true;
  dishesList.innerHTML = '';
  if (locationState.mode === 'coords' || locationState.mode === 'manual') {
    manualLocationCard.hidden = true;
  }

  const winningSlice = pickWeightedRandomSlice();
  const winner = winningSlice.cuisine;

  const margin = Math.min(3.5, winningSlice.spanDeg * 0.22);
  const landingDegInWheel = getTrueRandomRange(
    winningSlice.startDeg + margin,
    winningSlice.endDeg - margin
  );
  const targetMod = (((-90 - landingDegInWheel) % 360) + 360) % 360;
  const currentMod = ((currentRotation % 360) + 360) % 360;

  const fullSpins = (6 + getTrueRandomInt(3)) * 360;
  const startRotation = currentRotation;
  let endRotation;

  if (spinDir === 1) {
    let forwardDelta = targetMod - currentMod;
    if (forwardDelta < 0) forwardDelta += 360;
    endRotation = startRotation + fullSpins + forwardDelta;
  } else {
    let backwardDelta = currentMod - targetMod;
    if (backwardDelta < 0) backwardDelta += 360;
    endRotation = startRotation - (fullSpins + backwardDelta);
  }

  spinBtn.disabled = true;
  spinBtn.textContent = 'SPINNING...';

  const startTime = performance.now();
  let lastSliceUnderPointer = getSliceIndexAtRotation(startRotation);
  let pointerKick = 0;

  function animateFrame(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / SPIN_DURATION_MS, 1);

    const eased = 1 - Math.pow(1 - progress, 4);
    const angle = startRotation + (endRotation - startRotation) * eased;
    currentRotation = angle;

    wheelRotor.setAttribute('transform', `rotate(${angle.toFixed(2)} ${WHEEL_CX} ${WHEEL_CY})`);
    updateWheelLabelOrientations(angle);

    const currentSliceUnderPointer = getSliceIndexAtRotation(angle);
    if (currentSliceUnderPointer !== lastSliceUnderPointer) {
      lastSliceUnderPointer = currentSliceUnderPointer;
      pointerKick = spinDir * -24;
      playPegTick(0.65 + progress * 0.5);
      updateLiveTicker(currentSliceUnderPointer);
    }

    pointerKick *= 0.8;
    wheelPointer.style.transform = `translateX(-50%) rotate(${pointerKick.toFixed(1)}deg)`;

    if (progress < 1) {
      requestAnimationFrame(animateFrame);
    } else {
      wheelPointer.style.transform = 'translateX(-50%) rotate(0deg)';
      isSpinning = false;
      pureChaosCheckbox.disabled = false;
      lastWinningCuisine = winner.name;
      updateLiveTicker(winningSlice.index);

      spinBtn.disabled = false;
      spinBtn.textContent = 'SPIN THE WHEEL';

      resultKicker.textContent = MOOD_CHEERS[currentMood] || 'THE WHEEL HAS SPOKEN';
      resultBadge.textContent = `${winner.flag} ${winner.native}`;
      resultCuisine.textContent = winner.name;
      resultIdea.textContent = winner.dishHint;

      shareBtn.textContent = 'Share';
      shareBtn.classList.remove('is-copied');

      updateMapsButton(winner.name);
      playWinChime();
      triggerCelebration();
      openResultSheet();
      fetchDishSuggestions(winner.name, currentMood, mySpinId);
    }
  }

  requestAnimationFrame(animateFrame);
}

// ===========================
// DRAG / FLICK WHEEL + TAP HUB TO SPIN
// ===========================
let dragState = null;

function getPointerAngleDeg(clientX, clientY) {
  const rect = wheelSvg.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
}

wheelHub.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
});

wheelHub.addEventListener('click', (e) => {
  e.stopPropagation();
  spinWheel(1);
});

wheelSvg.addEventListener('pointerdown', (e) => {
  if (isSpinning) return;
  ensureAudioContext();
  wheelSvg.setPointerCapture(e.pointerId);
  wheelSvg.classList.add('is-dragging');

  const startAngle = getPointerAngleDeg(e.clientX, e.clientY);
  dragState = {
    pointerId: e.pointerId,
    lastAngle: startAngle,
    lastTime: performance.now(),
    lastVelocity: 0,
    totalDelta: 0,
    lastSlice: getSliceIndexAtRotation(currentRotation)
  };
});

wheelSvg.addEventListener('pointermove', (e) => {
  if (!dragState || dragState.pointerId !== e.pointerId || isSpinning) return;

  const now = performance.now();
  const angle = getPointerAngleDeg(e.clientX, e.clientY);
  let delta = angle - dragState.lastAngle;

  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;

  const dt = Math.max(1, now - dragState.lastTime);
  dragState.lastVelocity = delta / dt;
  dragState.totalDelta += delta;
  dragState.lastAngle = angle;
  dragState.lastTime = now;

  currentRotation += delta;
  wheelRotor.setAttribute('transform', `rotate(${currentRotation.toFixed(2)} ${WHEEL_CX} ${WHEEL_CY})`);
  updateWheelLabelOrientations(currentRotation);

  const sliceNow = getSliceIndexAtRotation(currentRotation);
  if (sliceNow !== dragState.lastSlice) {
    dragState.lastSlice = sliceNow;
    updateLiveTicker(sliceNow);
    const flickDir = delta >= 0 ? -16 : 16;
    wheelPointer.style.transform = `translateX(-50%) rotate(${flickDir}deg)`;
    playPegTick(0.7);
    setTimeout(() => {
      if (!isSpinning) {
        wheelPointer.style.transform = 'translateX(-50%) rotate(0deg)';
      }
    }, 90);
  }
});

function finishWheelDrag(e) {
  if (!dragState || dragState.pointerId !== e.pointerId) return;
  const { totalDelta, lastVelocity } = dragState;
  dragState = null;
  wheelSvg.classList.remove('is-dragging');
  wheelPointer.style.transform = 'translateX(-50%) rotate(0deg)';

  if (Math.abs(totalDelta) >= 10 || Math.abs(lastVelocity) >= 0.12) {
    const direction = lastVelocity !== 0 ? (lastVelocity > 0 ? 1 : -1) : totalDelta >= 0 ? 1 : -1;
    spinWheel(direction);
  }
}

wheelSvg.addEventListener('pointerup', finishWheelDrag);
wheelSvg.addEventListener('pointercancel', finishWheelDrag);

// ===========================
// EVENT LISTENERS
// ===========================
moodButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    clearTimeout(moodTransitionTimer);
    moodButtons.forEach((b) => b.classList.remove('is-tapped'));
    btn.classList.add('is-tapped');

    moodTransitionTimer = setTimeout(() => {
      selectMood(btn.dataset.mood);
    }, 200);
  });
});

changeMoodBtn.addEventListener('click', showMoodScreen);
recentBackBtn.addEventListener('click', showMoodScreen);
recentContinueBtn.addEventListener('click', goToWheelScreen);

[recentSkipBtn, recentSkipTopBtn].forEach((btn) => {
  btn.addEventListener('click', () => {
    recentCuisines.clear();
    goToWheelScreen();
  });
});

spinBtn.addEventListener('click', () => spinWheel(1));
sheetSpinAgainBtn.addEventListener('click', () => spinWheel(1));
closeSheetBtn.addEventListener('click', closeResultSheet);
resultBackdrop.addEventListener('click', closeResultSheet);

let shareResetTimer = null;
shareBtn.addEventListener('click', async () => {
  if (!lastWinningCuisine) return;
  const place = getSharePlaceLabel();
  const message = `The wheel says I'm having ${lastWinningCuisine} today at ${place}! Try Tikam Makan.`;
  const copied = await copyTextToClipboard(message);

  clearTimeout(shareResetTimer);
  if (copied) {
    shareBtn.textContent = '✓ Copied';
    shareBtn.classList.add('is-copied');
  } else {
    shareBtn.textContent = 'Copy failed';
  }
  shareResetTimer = setTimeout(() => {
    shareBtn.textContent = 'Share';
    shareBtn.classList.remove('is-copied');
  }, 2500);
});

pureChaosCheckbox.addEventListener('change', () => {
  if (isSpinning) return;
  pureChaosMode = pureChaosCheckbox.checked;
  buildWheel();
  updateTiltExplanation();
});

[weatherSunnyBtn, weatherRainyBtn].forEach((btn) => {
  btn.addEventListener('click', () => {
    if (isSpinning) return;
    weatherState.condition = btn.dataset.weather;
    weatherSunnyBtn.classList.toggle('is-selected', weatherState.condition === 'Sunny');
    weatherRainyBtn.classList.toggle('is-selected', weatherState.condition === 'Rainy');
    fetchWheelWeights();
  });
});

soundToggleBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggleBtn.setAttribute('aria-pressed', String(soundEnabled));
  soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
});

locationPillBtn.addEventListener('click', () => {
  closeResultSheet();
  if (!manualLocationCard.hidden) {
    manualLocationCard.hidden = true;
    return;
  }
  showManualLocationBox('Enter an area or Singapore postal code:');
  manualLocationInput.focus();
});

manualLocationForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const value = manualLocationInput.value.trim();
  if (!value) {
    manualLocationError.textContent = 'Please type an area (like Bugis) or a 6-digit postal code.';
    manualLocationError.hidden = false;
    return;
  }

  locationState.mode = 'manual';
  locationState.query = value;
  manualLocationError.hidden = true;
  manualLocationCard.hidden = true;
  updateLocationBadge();

  if (lastWinningCuisine) {
    updateMapsButton(lastWinningCuisine);
  }
  refreshWeatherAndWeights();
});

apiKeyForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const rawKey = apiKeyInput.value.trim();
  if (!rawKey) {
    apiKeyFeedback.textContent = 'Please paste your Gemini API key first.';
    apiKeyFeedback.hidden = false;
    return;
  }

  try {
    const res = await fetch('/api/save-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: rawKey })
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      apiKeyFeedback.textContent = data.error || 'Could not save key.';
      apiKeyFeedback.hidden = false;
      return;
    }

    apiKeyConfigured = true;
    apiKeyInput.value = '';
    apiKeyFeedback.hidden = true;
    apiKeyCard.hidden = true;

    fetchWheelWeights();
    if (!isSpinning && lastWinningCuisine) {
      fetchDishSuggestions(lastWinningCuisine, currentMood, activeSpinId);
    }
  } catch (_) {
    apiKeyFeedback.textContent = 'Please make sure you opened http://localhost:8000 in your browser.';
    apiKeyFeedback.hidden = false;
  }
});

// Initialize
buildMarqueeBulbs();
buildWheel();
checkApiKeyStatus();
