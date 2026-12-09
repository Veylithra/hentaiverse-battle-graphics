const drawer = document.querySelector('#detail-drawer');
const drawerToggle = document.querySelector('#drawer-toggle');
const toast = document.querySelector('#toast');
const stage = document.querySelector('#stage');
const namedEnemy = document.querySelector('#enemy-named');
const namedHpFill = document.querySelector('#named-hp-fill');
const namedHpText = document.querySelector('#named-hp-text');
const hero = document.querySelector('#hero-unit');
const damageLayer = document.querySelector('#damage-layer');
const resultModal = document.querySelector('#result-modal');
let enemyHp = 72;
let round = 6;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1450);
}

function toggleDrawer(force) {
  const open = typeof force === 'boolean' ? force : !drawer.classList.contains('is-open');
  drawer.classList.toggle('is-open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  drawerToggle.setAttribute('aria-expanded', String(open));
  drawerToggle.querySelector('span:last-child').textContent = open ? '정보 닫기' : '전투 정보';
}

function spawnDamage(kind) {
  const damage = kind === 'skill' ? 18342 : kind === 'item' ? 9054 : Math.floor(5200 + Math.random() * 7800);
  const number = document.createElement('span');
  number.className = `damage-number ${kind === 'skill' ? 'skill' : ''} ${damage > 11000 ? 'critical' : ''}`;
  number.style.setProperty('--x', `${61 + Math.random() * 5}%`);
  number.style.setProperty('--y', `${stage.clientHeight * (0.42 + Math.random() * 0.07)}px`);
  number.textContent = `-${damage.toLocaleString('ko-KR')}`;
  damageLayer.append(number);
  number.addEventListener('animationend', () => number.remove(), { once: true });
  return damage;
}

function attack(kind = 'attack') {
  if (namedEnemy.classList.contains('dead')) {
    showToast('네임드 몬스터를 다시 불러오는 중이야');
    return;
  }
  hero.classList.remove('attacking');
  namedEnemy.classList.remove('hit');
  void hero.offsetWidth;
  void namedEnemy.offsetWidth;
  hero.classList.add('attacking');
  namedEnemy.classList.add('hit');
  const damage = spawnDamage(kind);
  enemyHp = Math.max(0, enemyHp - (kind === 'skill' ? 24 : kind === 'item' ? 10 : Math.floor(12 + Math.random() * 13)));
  namedHpFill.style.width = `${enemyHp}%`;
  namedHpText.textContent = `HP ${enemyHp}%`;
  document.querySelector('#log-line').textContent = `${kind === 'skill' ? '스킬' : '공격'} 적중 · ${damage.toLocaleString('ko-KR')} 피해 · 몬스터가 밀려남`;
  setTimeout(() => hero.classList.remove('attacking'), 280);
  setTimeout(() => namedEnemy.classList.remove('hit'), 380);
  if (enemyHp <= 0) {
    namedEnemy.classList.add('dead');
    document.querySelector('#encounter-label').textContent = '처치 완료';
    showToast('네임드 몬스터 처치!');
    setTimeout(() => {
      enemyHp = 100;
      namedHpFill.style.width = '100%';
      namedHpText.textContent = 'HP 100%';
      namedEnemy.classList.remove('dead');
      document.querySelector('#encounter-label').textContent = '전투 중';
      round += 1;
      document.querySelector('#round-label').textContent = `라운드 ${round} / 15`;
      document.querySelector('#log-line').textContent = '새 몬스터가 전장에 합류했어 · 전장 크기는 유지돼';
    }, 1500);
  }
}

drawerToggle.addEventListener('click', () => toggleDrawer());
document.querySelector('#drawer-close').addEventListener('click', () => toggleDrawer(false));
document.querySelector('#settings-toggle').addEventListener('click', () => showToast('설정은 이 서랍에 배치할 수 있어'));
document.querySelector('#settings-in-drawer').addEventListener('click', () => showToast('설정 영역 미리보기'));
document.querySelector('#log-toggle').addEventListener('click', () => { toggleDrawer(true); showToast('전투 로그를 상세 패널에 표시 중이야'); });
document.querySelector('#result-preview').addEventListener('click', () => { resultModal.classList.add('is-open'); resultModal.setAttribute('aria-hidden', 'false'); });

function closeResult() {
  resultModal.classList.remove('is-open');
  resultModal.setAttribute('aria-hidden', 'true');
}

document.querySelector('#result-close').addEventListener('click', closeResult);
document.querySelector('#result-confirm').addEventListener('click', closeResult);
resultModal.addEventListener('click', event => { if (event.target === resultModal) closeResult(); });
document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
  const kind = button.dataset.action;
  if (kind === 'attack' || kind === 'skill' || kind === 'item') attack(kind);
  else showToast(`${button.textContent.trim()} 동작 시제품`);
}));
document.addEventListener('keydown', event => { if (event.key === 'Escape') { toggleDrawer(false); closeResult(); } });
