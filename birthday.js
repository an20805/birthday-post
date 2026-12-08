const form = document.querySelector('#name-form');
const nameInput = document.querySelector('#recipient');
const nameError = document.querySelector('#name-error');
const cover = document.querySelector('#birthday-card');
const birthdayTitle = document.querySelector('#birthday-title');
const music = document.querySelector('#background-music');
const musicBar = document.querySelector('#music-bar');
const musicControl = document.querySelector('#music-control');
const celebration = document.querySelector('#celebration');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const stage = document.querySelector('#letter-stage');
const openButton = document.querySelector('#open-letter');
const letter = document.querySelector('#letter-paper');
const pageCount = document.querySelector('#page-count');
const pageTitle = document.querySelector('#letter-page-title');
const paragraphs = document.querySelector('#letter-paragraphs');
const signature = document.querySelector('#letter-signature');
const signatureText = signature.querySelector('mark');
const previousButton = document.querySelector('#previous-page');
const nextButton = document.querySelector('#next-page');
const mailScene = document.querySelector('#mail-scene');
const returnPages = document.querySelector('#return-pages');
const loosePostcard = document.querySelector('#loose-postcard');
const flipButton = document.querySelector('#flip-postcard');
const backToLetter = document.querySelector('#back-to-letter');
const surprisePhoto = document.querySelector('#surprise-photo');
const mirrorCaption = document.querySelector('#mirror-caption');
const reactionButton = document.querySelector('#flip-reaction');
const reactionPhoto = document.querySelector('#reaction-photo');
const reactionCaption = document.querySelector('#reaction-caption');

const pages = birthdayContent.pages;
let pageIndex = 0;
let opened = false;

function showPhoto(slot, photo) {
  if (!photo.src) return;

  const photoWindow = document.querySelector('[data-photo="' + slot + '"]');
  const image = photoWindow.querySelector('img');
  image.alt = photo.alt;
  image.style.objectPosition = photo.position || 'center';
  image.addEventListener('load', () => {
    photoWindow.style.aspectRatio = image.naturalWidth + ' / ' + image.naturalHeight;
    image.hidden = false;
    photoWindow.querySelector('.photo-placeholder').hidden = true;

    if (slot === 'first' && photo.caption) {
      const caption = document.querySelector('#portrait-caption');
      caption.textContent = photo.caption;
      caption.hidden = false;
    }
  }, { once: true });
  image.src = photo.src;
}

function updateMusicControl(event) {
  const canPause = !music.paused && !music.ended && !music.error;
  const label = canPause ? 'Pause music' : 'Play music';
  musicControl.setAttribute('aria-label', label);
  musicControl.title = label;
  musicControl.toggleAttribute('data-playing', canPause);

  if (event?.type === 'playing') {
    musicControl.setAttribute('data-spinning', '');
  } else if (!canPause || event?.type === 'waiting') {
    musicControl.removeAttribute('data-spinning');
  }
}

function startMusic() {
  music.play().catch(() => updateMusicControl());
}

function launchPartyPoppers() {
  if (reduceMotion.matches) return;

  const colors = ['#a72558', '#e76190', '#f7a2bb', '#f4cc70', '#fff4ef'];
  const reach = Math.min(window.innerWidth * 0.43, 380);

  for (const side of ['left', 'right']) {
    const direction = side === 'left' ? 1 : -1;
    const popper = document.createElement('div');
    popper.className = 'party-popper party-popper-' + side;

    const cone = document.createElement('span');
    cone.className = 'popper-cone';
    popper.append(cone);

    for (let index = 0; index < 24; index += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.setProperty('--confetti-x', (direction * (35 + Math.random() * reach)) + 'px');
      piece.style.setProperty('--confetti-y', (-215 + Math.random() * 275) + 'px');
      piece.style.setProperty('--confetti-turn', (direction * (90 + Math.random() * 310)) + 'deg');
      piece.style.setProperty('--confetti-color', colors[index % colors.length]);
      piece.style.setProperty('--confetti-delay', (Math.random() * 105) + 'ms');
      popper.append(piece);
    }

    celebration.append(popper);
  }

  window.setTimeout(() => celebration.replaceChildren(), 1700);
}

function renderLetterPage(index) {
  pageIndex = index;
  const page = pages[index];
  pageCount.textContent = 'Page ' + (index + 1) + ' of ' + pages.length;
  pageTitle.textContent = page.heading || '';
  pageTitle.hidden = !page.heading;
  const pageLabel = page.heading ? pageTitle : pageCount;
  letter.setAttribute('aria-labelledby', pageLabel.id);
  paragraphs.replaceChildren(...page.paragraphs.map((text) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    return paragraph;
  }));
  signatureText.textContent = page.signature || '';
  signature.hidden = !page.signature;
  previousButton.disabled = index === 0;
  nextButton.textContent = index === pages.length - 1 ? 'Fold' : 'Next page';
  pageLabel.focus({ preventScroll: true });
  letter.scrollIntoView({ block: 'start' });
}

function showLetter(index) {
  stage.dataset.state = 'reading';
  openButton.hidden = true;
  loosePostcard.hidden = true;
  backToLetter.hidden = true;
  surprisePhoto.setAttribute('aria-hidden', 'true');
  mirrorCaption.hidden = true;
  reactionPhoto.setAttribute('aria-hidden', 'true');
  reactionCaption.hidden = true;
  letter.hidden = false;
  renderLetterPage(index);
}

function foldLetter() {
  const lastPage = pages.length - 1;
  const sheetDelay = Math.min(120, 280 / Math.max(lastPage, 1));
  returnPages.replaceChildren(...pages.map((_, index) => {
    const sheet = document.createElement('span');
    const angle = lastPage ? -16 + index * (32 / lastPage) : 0;
    sheet.style.setProperty('--page-turn', angle + 'deg');
    sheet.style.setProperty('--page-delay', (25 + index * sheetDelay) + 'ms');
    return sheet;
  }));
  stage.dataset.state = 'returning';
  letter.hidden = true;
  loosePostcard.hidden = false;
  mailScene.scrollIntoView({ block: 'center' });

  const fallingAnimations = loosePostcard.getAnimations();
  Promise.allSettled(fallingAnimations.map((animation) => animation.finished)).then(() => {
    stage.dataset.state = 'loose';
    returnPages.replaceChildren();
    flipButton.hidden = false;
    flipButton.focus({ preventScroll: true });
    loosePostcard.scrollIntoView({ block: 'nearest' });
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (opened) return;

  if (nameInput.value.trim().toLowerCase() !== birthdayContent.name.trim().toLowerCase()) {
    nameInput.setAttribute('aria-invalid', 'true');
    nameError.hidden = false;
    nameInput.focus();
    nameInput.select();
    return;
  }

  opened = true;
  startMusic();
  document.querySelector('#name-gate').hidden = true;
  cover.hidden = false;
  musicBar.hidden = false;
  birthdayTitle.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
  launchPartyPoppers();
});

nameInput.addEventListener('input', () => {
  nameError.hidden = true;
  nameInput.removeAttribute('aria-invalid');
});

musicControl.addEventListener('click', () => {
  if (music.paused || music.ended || music.error) startMusic();
  else music.pause();
});
for (const event of ['play', 'playing', 'pause', 'waiting', 'ended', 'error']) {
  music.addEventListener(event, updateMusicControl);
}

openButton.addEventListener('click', () => showLetter(0));
backToLetter.addEventListener('click', () => showLetter(pageIndex));

previousButton.addEventListener('click', () => renderLetterPage(pageIndex - 1));
nextButton.addEventListener('click', () => {
  if (pageIndex < pages.length - 1) renderLetterPage(pageIndex + 1);
  else foldLetter();
});

flipButton.addEventListener('click', () => {
  stage.dataset.state = 'flipped';
  flipButton.hidden = true;
  backToLetter.hidden = false;
  surprisePhoto.removeAttribute('aria-hidden');
  mirrorCaption.hidden = false;
  surprisePhoto.focus({ preventScroll: true });
  loosePostcard.scrollIntoView({ block: 'nearest' });
});

reactionButton.addEventListener('click', () => {
  stage.dataset.state = 'reaction';
  surprisePhoto.setAttribute('aria-hidden', 'true');
  mirrorCaption.hidden = true;
  reactionPhoto.removeAttribute('aria-hidden');
  reactionCaption.hidden = false;
  reactionPhoto.focus({ preventScroll: true });
  loosePostcard.scrollIntoView({ block: 'nearest' });
});

document.querySelector('#birthday-name').textContent = birthdayContent.name + '!';
document.querySelector('#birthday-message').textContent = birthdayContent.greeting;
showPhoto('first', birthdayContent.photos.first);
showPhoto('second', birthdayContent.photos.second);
showPhoto('reaction', birthdayContent.photos.reaction);
form.hidden = false;
