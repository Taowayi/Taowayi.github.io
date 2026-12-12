const CONTENT_DIR = 'contents/pages/';
const OUTREACH_FILE = 'contents/outreach.yml';
const TALKS_FILE = 'contents/talks.yml';
const ESSAYS_FILE = 'contents/essays.yml';
const PAGE_FILES = ['home', 'research', 'publications', 'anime', 'contact'];

// ==================== 工具与按需脚本加载 ====================

const escapeHtml = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

const scriptPromises = new Map();
const loadScriptOnce = (src) => {
    if (scriptPromises.has(src)) return scriptPromises.get(src);
    const promise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => {
            scriptPromises.delete(src);
            reject(new Error(`脚本加载失败: ${src}`));
        };
        document.head.appendChild(s);
    });
    scriptPromises.set(src, promise);
    return promise;
};

const styleLoaded = new Set();
const loadStyleOnce = (href) => {
    if (styleLoaded.has(href)) return;
    styleLoaded.add(href);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
};

const ensureYaml = () => window.jsyaml ? Promise.resolve() : loadScriptOnce('static/js/js-yaml.min.js');
const ensureMarked = () => window.marked ? Promise.resolve() : loadScriptOnce('static/js/marked.min.js');
const ensureHighlight = () => {
    loadStyleOnce('https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/styles/atom-one-dark.min.css');
    return window.hljs ? Promise.resolve() : loadScriptOnce('https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js');
};

let mathJaxPromise = null;
const ensureMathJax = () => {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
        return Promise.resolve();
    }
    if (mathJaxPromise) return mathJaxPromise;
    window.MathJax = {
        tex: {
            inlineMath: [['$', '$'], ['\\(', '\\)']],
            displayMath: [['$$', '$$'], ['\\[', '\\]']],
            processEscapes: true,
            processEnvironments: true,
        },
        options: {
            skipHtmlTags: { tags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'] },
        },
    };
    mathJaxPromise = loadScriptOnce('static/js/tex-svg.js')
        .then(() => (window.MathJax?.startup?.promise ? window.MathJax.startup.promise : undefined))
        .catch(() => { mathJaxPromise = null; });
    return mathJaxPromise;
};

const hasMathSyntax = (text) => /\$[^$]+\$|\\\(|\\\[/.test(text || '');

const safeTypeset = async (elements) => {
    const list = (Array.isArray(elements) ? elements : [elements]).filter(Boolean);
    if (!list.length) return;
    const needsMath = list.some((el) => hasMathSyntax(el.textContent));
    if (!needsMath) return;
    await ensureMathJax();
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
        window.MathJax.typesetPromise(list).catch(() => {});
    }
};

// ==================== 全局表/里世界切换（杂志风 ↔ 二次元冒险模式） ====================

let bookmarkTimer = null;
function showBookmarkToast(text) {
    const toast = document.getElementById('bookmark-toast');
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(bookmarkTimer);
    bookmarkTimer = setTimeout(() => {
        toast.hidden = true;
    }, 3400);
}

function triggerStardustShower(message) {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
        const glyphs = ['✦', '✧', '⋆', '✿', '♪'];
        const colors = ['var(--acg-pink)', 'var(--acg-accent)', '#e9c46a', '#68c7ba'];
        const count = 22;
        for (let i = 0; i < count; i++) {
            const el = document.createElement('span');
            el.className = 'stardust-petal';
            el.textContent = glyphs[i % glyphs.length];
            el.style.left = `${Math.random() * 96 + 2}vw`;
            el.style.color = colors[i % colors.length];
            el.style.fontSize = `${11 + Math.random() * 9}px`;
            el.style.animationDelay = `${Math.random() * 0.55}s`;
            el.style.setProperty('--dur', `${2.1 + Math.random() * 1.1}s`);
            el.style.setProperty('--drift', `${(Math.random() - 0.5) * 110}px`);
            el.style.setProperty('--spin', `${(Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 260)}deg`);
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 3600);
        }
    }
    if (message) showBookmarkToast(message);
}

const isAcgMode = () => document.body.classList.contains('acg-mode');

function updateDocumentTitle(pageName = document.body.dataset.page || 'home') {
    const acg = isAcgMode();
    const map = acg
        ? { home: '澄空物语 · 末玉 Moyu', anime: '夏日放映厅 · 末玉 Moyu', contact: '海风邮筒 · 末玉 Moyu' }
        : { home: '末玉 Moyu · 个人杂志', research: '研究领域 · 末玉 Moyu', publications: '学术论文 · 末玉 Moyu', contact: '联系 · 末玉 Moyu' };
    document.title = map[pageName] || '末玉 Moyu · 个人杂志';
}

function syncAcgCopy(root = document) {
    const acg = isAcgMode();
    root.querySelectorAll('[data-mag][data-acg]').forEach((el) => {
        el.textContent = acg ? el.dataset.acg : el.dataset.mag;
    });
}

function triggerDimensionFlash() {
    const flash = document.getElementById('dimension-flash');
    if (!flash) return;
    flash.classList.remove('is-active');
    void flash.offsetWidth;
    flash.classList.add('is-active');
    setTimeout(() => flash.classList.remove('is-active'), 600);
}

function toggleArchive() {
    const enabled = !isAcgMode();
    document.body.classList.toggle('acg-mode', enabled);
    try {
        localStorage.setItem('acgMode', enabled ? '1' : '0');
    } catch {}

    const exitBtn = document.getElementById('acg-exit-btn');
    if (exitBtn) exitBtn.hidden = !enabled;

    syncAcgCopy(document);
    window.dispatchEvent(new CustomEvent('acgmodechange', { detail: { enabled } }));

    // 退出里世界时自动暂停酒馆背景音乐，避免切回学术模式继续外放
    if (!enabled) {
        const audio = document.getElementById('culture-audio');
        if (audio && !audio.paused) audio.pause();
    }

    if (location.hash !== '#home') {
        location.hash = '#home';
    } else {
        window.scrollTo(0, 0);
        updateDocumentTitle('home');
    }
    if (enabled) {
        triggerDimensionFlash();
        triggerStardustShower('✦ 夏风拂过：欢迎来到澄空物语');
    } else {
        showBookmarkToast('✦ 已返回纸墨杂志');
    }
}

function initAcgModeController() {
    const exitBtn = document.getElementById('acg-exit-btn');
    if (exitBtn) {
        exitBtn.hidden = !isAcgMode();
        exitBtn.addEventListener('click', toggleArchive);
    }
    syncAcgCopy(document);

    // 仅在里世界开启的轻量点击星芒特效
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
        const glyphs = ['✦', '✧', '⋆', '✿'];
        const colors = ['var(--acg-pink)', 'var(--acg-accent)', '#e9c46a', 'var(--acg-teal)'];
        document.addEventListener('pointerdown', (e) => {
            if (!isAcgMode()) return;
            if (e.target && e.target.closest('input, textarea, audio')) return;
            for (let i = 0; i < 5; i++) {
                const s = document.createElement('span');
                s.className = 'click-spark';
                s.textContent = glyphs[i % glyphs.length];
                s.style.left = `${e.clientX}px`;
                s.style.top = `${e.clientY}px`;
                s.style.color = colors[i % colors.length];
                const angle = (Math.PI * 2 * i) / 5 + (Math.random() - 0.5) * 0.5;
                const dist = 20 + Math.random() * 26;
                s.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
                s.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
                document.body.appendChild(s);
                setTimeout(() => s.remove(), 680);
            }
        });
    }
}

function initHomeEasterEgg() {
    const trigger = document.getElementById('quantum-trigger');
    if (trigger && !trigger.dataset.bound) {
        trigger.dataset.bound = '1';
        const fortunes = [
            '✦ 今天的积云像棉花糖一样，适合戴上耳机出去走走。',
            '✦ 晴空微风提醒：歇一会儿吧，放一首ヨルシカ或者补两集番。',
            '✦ 夏日暗号：把冰镇汽水和好听的副歌留给傍晚的晚风。',
            '✦ 吉他弦调好了，今天要不要随便弹一段喜欢的动漫 OP？',
            '✦ 偶尔从现实溜出来，在蓝天和故事里发会儿呆也很浪漫。',
        ];
        let idx = Math.floor(Math.random() * fortunes.length);
        trigger.addEventListener('click', () => {
            if (!isAcgMode()) return;
            showBookmarkToast(fortunes[idx]);
            idx = (idx + 1) % fortunes.length;
        });
    }

    initArchiveHome();
}

function initVisitorCounter() {
    const capsule = document.getElementById('footer-counter');
    const toggleBtn = document.getElementById('visitor-toggle');
    const magDigits = document.getElementById('visitor-mag-digits');
    const numText = document.getElementById('visitor-num-text');
    const acgDigits = document.getElementById('visitor-acg-digits');
    const acgText = document.getElementById('visitor-acg-text');
    const leftKicker = document.getElementById('colophon-left');
    const rightKicker = document.getElementById('colophon-right');
    const greetingEl = document.getElementById('visitor-greeting');
    if (!toggleBtn || !magDigits || !numText || !acgDigits || !acgText) return;

    const formatNum = (num) => {
        const n = Math.max(1, Number(num) || 1);
        return n >= 1000 ? n.toLocaleString('en-US') : String(n).padStart(4, '0');
    };

    const renderEditorialNum = (num) => { numText.textContent = formatNum(num); };
    const renderAcgNum = (num) => { acgText.textContent = 'NO.' + formatNum(num); };

    // 分别记录表世界与里世界的个人来访次数（按会话去重，且仅在真正进入对应世界时计数）
    let personalVisits = 0;
    let acgPersonalVisits = 0;
    try {
        personalVisits = parseInt(localStorage.getItem('moyuPersonalVisits') || '0', 10) || 0;
        acgPersonalVisits = parseInt(localStorage.getItem('moyuAcgPersonalVisits') || '0', 10) || 0;
    } catch {}

    const recordMagVisitOnce = () => {
        try {
            if (!sessionStorage.getItem('moyuSessionCounted')) {
                personalVisits += 1;
                localStorage.setItem('moyuPersonalVisits', String(personalVisits));
                sessionStorage.setItem('moyuSessionCounted', '1');
            }
        } catch {}
    };

    const recordAcgVisitOnce = () => {
        try {
            if (!sessionStorage.getItem('moyuAcgSessionCounted')) {
                acgPersonalVisits += 1;
                localStorage.setItem('moyuAcgPersonalVisits', String(acgPersonalVisits));
                sessionStorage.setItem('moyuAcgSessionCounted', '1');
            }
        } catch {}
    };

    const updateGreeting = (acg) => {
        if (!greetingEl) return;
        if (acg) {
            recordAcgVisitOnce();
            recordArchiveVisit(acgPersonalVisits);
            const n = Math.max(1, acgPersonalVisits);
            if (n <= 1) {
                greetingEl.textContent = '✦ 晴空初遇！欢迎来到末玉的夏日二次元空间';
            } else if (n < 5) {
                greetingEl.textContent = `✦ 欢迎回来，这是你第 ${n} 次来到这片澄空`;
            } else {
                greetingEl.textContent = `✦ 老朋友你好！已来访 ${n} 次 · 授予「常驻旅人」印章`;
            }
        } else {
            recordMagVisitOnce();
            const n = Math.max(1, personalVisits);
            if (n <= 1) {
                greetingEl.textContent = 'First Visit · 初次相遇，欢迎翻阅本期杂志';
            } else if (n < 5) {
                greetingEl.textContent = `Welcome Back · 这是你第 ${n} 次造访此间`;
            } else {
                greetingEl.textContent = `Regular Reader · 已第 ${n} 次造访，授予「常驻观测员」印记`;
            }
        }
    };

    const isLocalPreview = /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(window.location.hostname)
        || window.location.protocol === 'file:';

    const MAG_COUNTER_NS = '@Taowayi-journal-v1';
    const ACG_COUNTER_NS = '@Taowayi-dimension-b';
    const MAG_CACHE_KEY = 'moyuGlobalVisits:journal-v1';
    const ACG_CACHE_KEY = 'moyuAcgGlobalVisits:dimension-b';

    // 表世界 & 里世界均采用全新干净命名空间；本地预览固定显示 0000 不提前刷数，上线后均从 0001 开始
    if (isLocalPreview) {
        try {
            localStorage.removeItem(MAG_CACHE_KEY);
            localStorage.removeItem(ACG_CACHE_KEY);
            localStorage.removeItem('moyuGlobalVisits');
            localStorage.removeItem('moyuAcgGlobalVisits');
        } catch {}
        numText.textContent = '0000';
        acgText.textContent = 'NO.0000';
    } else {
        let cachedTotal = 1;
        try {
            const savedTotal = parseInt(localStorage.getItem(MAG_CACHE_KEY) || '0', 10);
            if (savedTotal > 0) cachedTotal = savedTotal;
        } catch {}
        renderEditorialNum(cachedTotal);

        let cachedAcgTotal = 1;
        try {
            const savedAcg = parseInt(localStorage.getItem(ACG_CACHE_KEY) || '0', 10);
            if (savedAcg > 0) cachedAcgTotal = savedAcg;
        } catch {}
        renderAcgNum(cachedAcgTotal);
    }

    const createRemoteCounterFetcher = (namespace, cacheKey, onCount) => {
        let state = 'idle'; // idle | pending | done
        return () => {
            if (isLocalPreview || state !== 'idle') return;
            state = 'pending';
            fetch(`https://count.getloli.com/get/${namespace}?theme=asoul&v=${Date.now()}`)
                .then((r) => (r.ok ? r.text() : Promise.reject(new Error('HTTP ' + r.status))))
                .then((svgText) => {
                    const digits = [...svgText.matchAll(/(?:xlink:)?href="#(\d)"/g)].map((m) => m[1]).join('');
                    const parsed = parseInt(digits, 10);
                    if (!Number.isNaN(parsed) && parsed > 0) {
                        onCount(parsed);
                        try { localStorage.setItem(cacheKey, String(parsed)); } catch {}
                        state = 'done';
                    } else {
                        state = 'idle';
                    }
                })
                .catch(() => {
                    state = 'idle';
                });
        };
    };

    const fetchMagGlobalCount = createRemoteCounterFetcher(MAG_COUNTER_NS, MAG_CACHE_KEY, renderEditorialNum);
    const fetchAcgGlobalCount = createRemoteCounterFetcher(ACG_COUNTER_NS, ACG_CACHE_KEY, renderAcgNum);

    const syncCounterUI = (acg) => {
        if (acg) fetchAcgGlobalCount();
        else fetchMagGlobalCount();
        if (capsule) capsule.classList.toggle('is-moe', acg);
        magDigits.hidden = acg;
        acgDigits.hidden = !acg;
        if (leftKicker) leftKicker.textContent = acg ? 'SUMMER LOG' : 'VISITOR LOG';
        if (rightKicker) rightKicker.textContent = acg ? 'SUMMER STORY' : 'MOYU JOURNAL';
        updateGreeting(acg);
        toggleBtn.title = acg ? '点我返回纸墨杂志' : '点我进入澄空物语（二次元空间）';
        toggleBtn.setAttribute('aria-label', toggleBtn.title);
        toggleBtn.setAttribute('aria-pressed', String(acg));
    };

    toggleBtn.addEventListener('click', toggleArchive);

    window.addEventListener('acgmodechange', (e) => {
        syncCounterUI(Boolean(e.detail?.enabled));
    });

    syncCounterUI(isAcgMode());
}

// ==================== 昼夜主题彩蛋（头像点击 + 持久化） ====================

function initThemeToggle() {
    const avatarWrap = document.getElementById('avatar');
    const avatarImg = avatarWrap?.querySelector('img');
    const modeDot = avatarWrap?.querySelector('.avatar-mode-dot');
    if (!avatarWrap || !avatarImg) return;

    const syncThemeUI = () => {
        const isDark = document.body.classList.contains('dark-mode');
        const acg = isAcgMode();
        avatarImg.setAttribute('aria-pressed', String(isDark));
        if (acg) {
            avatarWrap.dataset.hint = isDark ? '点我切回盛夏晴昼 ☀' : '点我切到夏夜星空 ☾';
        } else {
            avatarWrap.dataset.hint = isDark ? '点我切回日间纸墨 ✦' : '点我切换昼夜 ✦';
        }
        if (modeDot) modeDot.textContent = isDark ? '☀' : '☾';
    };

    const toggleTheme = () => {
        const isDark = document.body.classList.toggle('dark-mode');
        try {
            localStorage.setItem('themeMode', isDark ? 'dark' : 'light');
        } catch {}
        syncThemeUI();
        window.dispatchEvent(new CustomEvent('thememodechange', { detail: { dark: isDark } }));
    };

    window.addEventListener('acgmodechange', syncThemeUI);

    avatarImg.addEventListener('click', toggleTheme);
    avatarImg.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleTheme();
        }
    });

    syncThemeUI();
}

// ==================== 页面片段按需加载 ====================

const loadedPages = new Set();
const loadingPages = new Map();

async function ensurePageLoaded(name) {
    if (!PAGE_FILES.includes(name)) return;
    if (loadedPages.has(name)) return;
    if (loadingPages.has(name)) return loadingPages.get(name);

    const mount = document.getElementById(name + '-page-mount');
    if (!mount) return;

    const task = (async () => {
        try {
            const response = await fetch(CONTENT_DIR + name + '.html', { cache: 'no-store' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            mount.innerHTML = await response.text();
            initPageModule(name);
            loadedPages.add(name);
        } catch (err) {
            console.error(`页面片段 ${name} 加载失败:`, err);
            mount.innerHTML = `<section id="${name}-page" class="page active">
                <div class="container px-5 py-5 text-center text-danger">
                    <p><i class="bi bi-exclamation-triangle-fill"></i> 内容加载失败（${escapeHtml(err.message)}）</p>
                    <p class="small">本地预览请通过 HTTP 服务器访问（如 <code>python -m http.server</code>）。</p>
                </div>
            </section>`;
        } finally {
            loadingPages.delete(name);
        }
    })();

    loadingPages.set(name, task);
    return task;
}

let showAlbumsView = () => {};
let showPublicationsView = () => {};

function initPageModule(name) {
    const mount = document.getElementById(name + '-page-mount');
    if (mount) syncAcgCopy(mount);

    if (name === 'home') {
        initHomeEasterEgg();
    } else if (name === 'research') {
        loadEssays();
    } else if (name === 'publications') {
        showPublicationsView = initPublicationSection() || (() => {});
        loadTalks();
        loadOutreach();
    } else if (name === 'anime') {
        showAlbumsView = initAlbums() || (() => {});
        initAudioPlayer();
        initFilmFilters();
        initBiliStats();
        initExternalBadgeFallback();
    } else if (name === 'contact') {
        initQuestBoard();
    }
}

// ==================== 图片灯箱 ====================

function initPhotoViewer() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');
    if (!lightbox || !lightboxImg) return;

    let lastFocused = null;

    const closeLightbox = () => {
        if (!lightbox.classList.contains('active')) return;
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        if (lastFocused) lastFocused.focus();
    };

    const openLightbox = (img) => {
        if (!img) return;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || '预览图片';
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        lastFocused = document.activeElement;
        lightboxClose?.focus();
    };

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
        lightboxClose.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                closeLightbox();
            }
        });
    }

    lightbox.addEventListener('click', (e) => {
        if (!e.target.closest('#lightbox-close')) closeLightbox();
    });

    lightbox.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
            return;
        }
        if (e.key === 'Tab' && lightboxClose) {
            e.preventDefault();
            lightboxClose.focus();
        }
    });

    document.addEventListener('click', (e) => {
        const button = e.target.closest('[data-photo-zoom]');
        if (button) openLightbox(button.querySelector('img'));
    });

    window.addEventListener('hashchange', closeLightbox);
}

// ==================== 影音页：相册 & 歌单 & 徽章降级 ====================

function initAlbums() {
    const library = document.querySelector('#album-library');
    if (!library) return () => {};
    const albums = Array.from(library.content.querySelectorAll('section'));
    const browser = document.querySelector('#album-browser');
    const overview = document.querySelector('#culture-overview');

    function albumCard(album) {
        const link = document.createElement('a');
        link.href = '#anime/albums/' + album.id;
        const photos = album.querySelectorAll('img');
        const chosen = album.querySelector('img[data-cover]') || photos[0];
        if (chosen) {
            const wrap = document.createElement('div');
            wrap.className = 'album-thumb-wrap';
            const image = chosen.cloneNode();
            image.alt = '';
            image.loading = 'lazy';
            wrap.append(image);
            link.append(wrap);
        }
        const foot = document.createElement('div');
        foot.className = 'album-card-foot';
        const title = document.createElement('span');
        title.textContent = album.querySelector('h3').textContent;
        const count = document.createElement('span');
        count.className = 'album-card-count';
        count.textContent = `${photos.length} 张`;
        foot.append(title, count);
        link.append(foot);
        return link;
    }

    const preview = document.querySelector('#album-preview');
    if (preview) {
        preview.replaceChildren(...albums.slice(0, 2).map(albumCard));
    }

    return function showAlbums(open, id) {
        if (!overview || !browser) return;
        overview.hidden = open;
        browser.hidden = !open;
        if (!open) return;

        const album = albums.find((entry) => entry.id === id);
        const back = document.createElement('a');
        back.href = album ? '#anime/albums' : '#anime';
        back.textContent = album ? '← 全部相册' : '← 影音手记';

        const heading = document.createElement('h2');
        heading.textContent = album ? album.querySelector('h3').textContent : '全部相册';

        const grid = document.createElement('div');
        grid.className = 'album-grid';

        if (album) {
            for (const photo of album.querySelectorAll('img')) {
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.photoZoom = '';
                button.setAttribute('aria-label', '放大图片：' + (photo.alt || '照片'));
                const clone = photo.cloneNode();
                clone.loading = 'lazy';
                button.append(clone);
                grid.append(button);
            }
        } else {
            grid.append(...albums.map(albumCard));
        }

        browser.replaceChildren(back, heading, grid);
    };
}

function initAudioPlayer() {
    const player = document.getElementById('culture-audio');
    if (!player) return;
    const deck = document.getElementById('music-deck');
    const status = document.getElementById('track-status');
    const playBtn = document.getElementById('deck-play');
    const prevBtn = document.getElementById('deck-prev');
    const nextBtn = document.getElementById('deck-next');
    const muteBtn = document.getElementById('deck-mute');
    const seekBar = document.getElementById('deck-seek');
    const curTimeEl = document.getElementById('deck-cur-time');
    const durTimeEl = document.getElementById('deck-dur-time');
    const buttons = Array.from(document.querySelectorAll('[data-track]'));
    if (!buttons.length) return;

    let activeIndex = -1;
    let isSeeking = false;

    const formatClock = (sec) => {
        if (!Number.isFinite(sec) || sec < 0) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${String(s).padStart(2, '0')}`;
    };

    const updateProgressUI = (current, duration) => {
        const pct = duration > 0 ? Math.min(100, Math.max(0, (current / duration) * 100)) : 0;
        if (seekBar) {
            seekBar.value = String(pct);
            seekBar.style.setProperty('--progress', `${pct}%`);
        }
        if (curTimeEl) curTimeEl.textContent = formatClock(current);
        if (durTimeEl) durTimeEl.textContent = formatClock(duration);
    };

    const syncDeckState = (playing) => {
        if (deck) deck.classList.toggle('is-playing', playing);
        if (playBtn) {
            playBtn.textContent = playing ? 'Ⅱ' : '▶';
        }
        buttons.forEach((btn, idx) => {
            const isCurrent = idx === activeIndex;
            btn.classList.toggle('is-active', isCurrent);
            const icon = btn.querySelector('.track-play-icon');
            if (icon) icon.textContent = isCurrent && playing ? '❚❚' : '▶';
        });
    };

    const playTrackAt = (index) => {
        const safeIdx = ((index % buttons.length) + buttons.length) % buttons.length;
        const button = buttons[safeIdx];
        const titleEl = button.querySelector('.track-title');
        const trackName = titleEl ? titleEl.textContent : button.textContent.trim();

        activeIndex = safeIdx;
        if (player.getAttribute('src') !== button.dataset.track) {
            player.src = button.dataset.track;
            updateProgressUI(0, 0);
        }
        if (status) status.textContent = trackName;
        syncDeckState(true);
        player.play().catch((error) => {
            if (error.name !== 'AbortError') {
                syncDeckState(false);
                if (status) status.textContent = '播放受限，请再点一次播放键。';
            }
        });
    };

    player.addEventListener('play', () => syncDeckState(true));
    player.addEventListener('pause', () => syncDeckState(false));
    player.addEventListener('loadedmetadata', () => updateProgressUI(player.currentTime, player.duration));
    player.addEventListener('timeupdate', () => {
        if (!isSeeking) updateProgressUI(player.currentTime, player.duration);
    });
    initMiniPlayer(player, buttons, () => activeIndex);
    player.addEventListener('ended', () => {
        if (isAcgMode()) playTrackAt(activeIndex + 1);
    });
    player.addEventListener('error', () => {
        syncDeckState(false);
        if (status) status.textContent = '这首歌曲暂时无法播放。';
    });

    buttons.forEach((button, idx) => {
        button.addEventListener('click', () => {
            if (activeIndex === idx && !player.paused) {
                player.pause();
                return;
            }
            playTrackAt(idx);
        });
    });

    if (playBtn) {
        playBtn.addEventListener('click', () => {
            if (activeIndex < 0) {
                playTrackAt(0);
            } else if (player.paused) {
                player.play().catch(() => {});
            } else {
                player.pause();
            }
        });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => playTrackAt(activeIndex <= 0 ? buttons.length - 1 : activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => playTrackAt(activeIndex < 0 ? 0 : activeIndex + 1));

    if (seekBar) {
        seekBar.addEventListener('input', () => {
            isSeeking = true;
            const pct = parseFloat(seekBar.value) || 0;
            seekBar.style.setProperty('--progress', `${pct}%`);
            if (Number.isFinite(player.duration) && curTimeEl) {
                curTimeEl.textContent = formatClock((pct / 100) * player.duration);
            }
        });
        seekBar.addEventListener('change', () => {
            const pct = parseFloat(seekBar.value) || 0;
            if (Number.isFinite(player.duration)) {
                player.currentTime = (pct / 100) * player.duration;
            }
            isSeeking = false;
        });
    }

    if (muteBtn) {
        muteBtn.addEventListener('click', () => {
            player.muted = !player.muted;
            muteBtn.textContent = player.muted ? '静' : '音';
            muteBtn.setAttribute('aria-pressed', String(player.muted));
        });
    }

    // 黑胶唱片点击小彩蛋
    const vinyl = document.getElementById('vinyl-disc');
    if (vinyl) {
        const trackNotes = [
            '♪ 《神のまにまに》：写代码卡壳时循环，心情立刻变轻快。',
            '♪ 《老人と海》：适合吹着夏夜晚风散步，或看着窗外积云单曲循环的一首。',
            '♪ 《強風オールバック》：出门遇大风脑内自动播放的洗脑神曲！',
        ];
        const triggerVinylEgg = () => {
            vinyl.classList.remove('is-boost');
            void vinyl.offsetWidth;
            vinyl.classList.add('is-boost');
            setTimeout(() => vinyl.classList.remove('is-boost'), 950);
            const msg = activeIndex >= 0 && trackNotes[activeIndex]
                ? trackNotes[activeIndex]
                : '♪ 轻轻拨动了黑胶：先从歌单里挑一首放吧 ✦';
            showBookmarkToast(msg);
        };
        vinyl.addEventListener('click', triggerVinylEgg);
        vinyl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerVinylEgg();
            }
        });
    }
}

function initExternalBadgeFallback() {
    document.querySelectorAll('#anime-page .bili-badges img').forEach((img) => {
        const hideBadge = () => {
            const parentLink = img.closest('a');
            if (parentLink) parentLink.hidden = true;
            else img.hidden = true;
        };
        if (img.complete && img.naturalWidth === 0) {
            hideBadge();
            return;
        }
        img.addEventListener('error', hideBadge);
    });
}

// ==================== 论文模块（INSPIRE API + 作者高亮 + 全部论文子页） ====================

function initPublicationSection() {
    const pubListEl = document.getElementById('pub-list');
    if (!pubListEl) return () => {};

    const pubAllListEl = document.getElementById('pub-all-list');
    const pubOverviewEl = document.getElementById('pub-overview');
    const pubAllViewEl = document.getElementById('pub-all-view');
    const pubMoreRow = document.getElementById('pub-more-row');
    const pubMoreLink = document.getElementById('pub-more-link');
    const hintEl = document.getElementById('pub-hint');
    const allHintEl = document.getElementById('pub-all-hint');
    const pubTotalEl = document.getElementById('pub-total');
    const citeTotalEl = document.getElementById('cite-total');
    const topCiteEl = document.getElementById('top-cite');
    const topTitleEl = document.getElementById('top-cite-title');

    const sortButtonsLatest = document.querySelectorAll('[data-pub-sort="latest"]');
    const sortButtonsCited = document.querySelectorAll('[data-pub-sort="cited"]');

    const authorRecid = 2867836;
    const apiUrl = `https://inspirehep.net/api/literature?q=authors.recid:${authorRecid}&size=200`;
    const CACHE_KEY = 'inspireCache_v2';
    const cached = (() => {
        try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch { return null; }
    })();

    const displayLimit = 5;
    let sortMode = 'latest';
    let items = [];

    // Publisher-confirmed dates for records that may lack a full INSPIRE imprint.
    const apsDates = new Map([
        ['10.1103/x9fk-ykm1', '2026-02-11'],
        ['10.1103/physrevd.111.103019', '2025-05-09'],
    ]);

    const getJournalAbbrev = (title) => {
        if (!title) return '';
        const t = title.toLowerCase();
        const map = [
            { k: ['physical review letters', 'phys. rev. lett.', 'prl'], v: 'PRL' },
            { k: ['physical review d', 'phys. rev. d', 'prd'], v: 'PRD' },
            { k: ['physical review c', 'phys. rev. c', 'prc'], v: 'PRC' },
            { k: ['journal of high energy physics', 'jhep'], v: 'JHEP' },
            { k: ['physics letters b', 'phys. lett. b', 'plb'], v: 'PLB' },
            { k: ['european physical journal c', 'epj c', 'epjc'], v: 'EPJC' },
            { k: ['classical and quantum gravity', 'cqg'], v: 'CQG' },
            { k: ['monthly notices of the royal astronomical society', 'mnras'], v: 'MNRAS' },
            { k: ['astrophysical journal', 'apj'], v: 'ApJ' },
            { k: ['nuclear physics a', 'nucl. phys. a', 'npa'], v: 'NPA' },
            { k: ['science'], v: 'Science' },
            { k: ['nature'], v: 'Nature' },
        ];
        for (const entry of map) {
            if (entry.k.some((s) => t.includes(s))) return entry.v;
        }
        return title
            .replace(/[^a-zA-Z\s]/g, ' ')
            .trim()
            .split(/\s+/)
            .slice(0, 4)
            .map((w) => (w[0] ? w[0].toUpperCase() : ''))
            .join('');
    };

    const formatAuthorName = (fullName) => {
        if (!fullName) return '';
        const parts = fullName.split(',').map((s) => s.trim());
        if (parts.length === 2) return `${parts[1]} ${parts[0]}`;
        return fullName.trim();
    };

    const isSelfAuthor = (author) => {
        if (!author) return false;
        if (Number(author.recid) === authorRecid) return true;
        const ref = author.record && author.record.$ref ? String(author.record.$ref) : '';
        if (ref.endsWith(`/${authorRecid}`)) return true;
        return false;
    };

    const normalizeRecord = (rec) => {
        const meta = rec.metadata || {};
        let title = meta.titles?.[0]?.title || '(无标题)';
        title = title.replace(/&amp;/g, '&');
        title = title.replace(/<math[^>]*>([\s\S]*?)<\/math>/gi, (m, inner) => {
            const text = inner
                .replace(/<(mi|mo|mn|mrow)[^>]*>/gi, '')
                .replace(/<\/(mi|mo|mn|mrow)>/gi, '')
                .trim();
            return text ? `$${text}$` : m;
        });

        const authors = (meta.authors || []).map((a) => ({
            name: formatAuthorName(a.full_name || a.first_name || ''),
            isSelf: isSelfAuthor(a),
        })).filter((a) => a.name);

        const publications = meta.publication_info || [];
        const pubInfo = publications.find((p) => p.journal_title || p.journal_title_abbrev) || publications[0] || {};
        const earliest = meta.earliest_date || '';
        const doiDate = (meta.dois || []).map((d) => apsDates.get(String(d.value).toLowerCase())).find(Boolean);
        const imprintDate = (meta.imprints || []).map((i) => i.date).find((date) =>
            /^\d{4}-\d{2}/.test(date) && (!pubInfo.year || date.slice(0, 4) === String(pubInfo.year))
        );
        const journalDate = [pubInfo.year, pubInfo.month && String(pubInfo.month).padStart(2, '0')]
            .filter(Boolean).join('-');
        const journalTitle = pubInfo.journal_title || pubInfo.journal_title_abbrev || '';
        const published = Boolean(doiDate || journalTitle || pubInfo.year || pubInfo.artid);
        const isPreprint = !published && Boolean(
            meta.arxiv_eprints?.length || meta.preprint_date || meta.document_type?.includes('preprint')
        );
        const date = isPreprint ? (meta.preprint_date || earliest) : (doiDate || imprintDate || journalDate);
        const year = date.slice(0, 4);
        const yearMonth = date.slice(0, 7);
        const cite = typeof meta.citation_count === 'number' ? meta.citation_count : 0;

        const arxivId = meta.arxiv_eprints?.[0]?.value || '';
        const doi = meta.dois?.[0]?.value || '';
        const link = doi
            ? `https://doi.org/${doi}`
            : (arxivId
                ? `https://arxiv.org/abs/${arxivId}`
                : (meta.links?.[0]?.value || meta.urls?.[0]?.value || (rec.id ? `https://inspirehep.net/literature/${rec.id}` : undefined)));

        const journalShort = isPreprint ? 'Preprint' : getJournalAbbrev(journalTitle);
        return { title, authors, year, yearMonth, date, cite, link, arxivId, journalShort };
    };

    const buildAuthorsLine = (authors) => {
        if (!authors || !authors.length) return null;
        const wrap = document.createElement('div');
        wrap.className = 'pub-authors';

        const maxVisible = 6;
        const displayList = authors.length <= maxVisible ? authors : authors.slice(0, 4);
        const selfOutside = authors.length > maxVisible
            ? authors.slice(4).find((a) => a.isSelf)
            : null;

        displayList.forEach((a, idx) => {
            if (idx > 0) wrap.append(', ');
            if (a.isSelf) {
                const strong = document.createElement('strong');
                strong.className = 'pub-author-self';
                strong.textContent = a.name;
                wrap.appendChild(strong);
            } else {
                wrap.append(a.name);
            }
        });

        if (authors.length > maxVisible) {
            if (selfOutside) {
                wrap.append(', …, ');
                const strong = document.createElement('strong');
                strong.className = 'pub-author-self';
                strong.textContent = selfOutside.name;
                wrap.appendChild(strong);
            }
            wrap.append(` et al. (${authors.length} authors)`);
        }

        return wrap;
    };

    const buildPubListItem = (it) => {
        const li = document.createElement('li');
        const when = document.createElement('time');
        when.textContent = it.yearMonth || '—';

        const entry = document.createElement('div');
        const titleEl = document.createElement('div');
        titleEl.className = 'pub-title';
        titleEl.textContent = it.title;
        entry.appendChild(titleEl);

        const authorsEl = buildAuthorsLine(it.authors);
        if (authorsEl) entry.appendChild(authorsEl);

        const details = document.createElement('span');
        details.className = 'pub-meta';
        details.textContent = [it.journalShort, `引用 ${it.cite}`].filter(Boolean).join(' · ');

        if (it.arxivId) {
            const arx = document.createElement('a');
            arx.href = `https://arxiv.org/abs/${it.arxivId}`;
            arx.target = '_blank';
            arx.rel = 'noopener noreferrer';
            arx.textContent = ` [arXiv:${it.arxivId}]`;
            details.appendChild(arx);
        }

        if (it.link && (!it.arxivId || !it.link.includes('arxiv.org'))) {
            const a = document.createElement('a');
            a.href = it.link;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = ' [链接]';
            details.appendChild(a);
        }

        entry.appendChild(details);
        li.append(when, entry);
        return li;
    };

    const syncSortButtons = (mode) => {
        const update = (buttons, active) => {
            buttons.forEach((btn) => {
                btn.classList.toggle('btn-primary', active);
                btn.classList.toggle('btn-outline-primary', !active);
            });
        };
        update(sortButtonsLatest, mode === 'latest');
        update(sortButtonsCited, mode === 'cited');
    };

    const renderListInto = (container, sorted, limit) => {
        if (!container) return;
        container.innerHTML = '';
        const slice = limit ? sorted.slice(0, limit) : sorted;
        slice.forEach((it) => container.appendChild(buildPubListItem(it)));
        safeTypeset([container]);
    };

    const renderFromItems = (mode = sortMode) => {
        sortMode = mode;
        const sorted = [...items];
        if (mode === 'cited') {
            sorted.sort((a, b) => b.cite - a.cite || b.date.localeCompare(a.date));
        } else {
            sorted.sort((a, b) => b.date.localeCompare(a.date) || b.cite - a.cite);
        }

        renderListInto(pubListEl, sorted, displayLimit);
        renderListInto(pubAllListEl, sorted, null);
        syncSortButtons(mode);

        if (pubMoreRow && pubMoreLink) {
            const hasMore = items.length > displayLimit;
            pubMoreRow.hidden = !hasMore;
            if (hasMore) {
                pubMoreLink.textContent = `查看全部 ${items.length} 篇论文 →`;
            }
        }
    };

    const updateStats = (fromCache = false) => {
        const total = items.length;
        const citations = items.reduce((sum, it) => sum + (isNaN(it.cite) ? 0 : it.cite), 0);
        const top = [...items].sort((a, b) => b.cite - a.cite)[0];

        if (pubTotalEl) pubTotalEl.textContent = String(total);
        if (citeTotalEl) citeTotalEl.textContent = String(citations);
        if (top) {
            if (topCiteEl) topCiteEl.textContent = String(top.cite);
            if (topTitleEl) {
                topTitleEl.textContent = `${top.title}${top.year ? ' (' + top.year + ')' : ''}`;
                safeTypeset([topTitleEl]);
            }
        }

        const years = [...new Set(items.map((it) => parseInt(it.year || '0', 10)).filter((y) => y > 0))].sort((a, b) => b - a);
        const latestYears = years.slice(0, 5).reverse();
        const byYear = latestYears.map((y) =>
            items.filter((it) => parseInt(it.year || '0', 10) === y).reduce((sum, it) => sum + (isNaN(it.cite) ? 0 : it.cite), 0)
        );
        const nonZero = byYear.filter((v) => v > 0);
        const maxVal = nonZero.length ? Math.max(...byYear) : 1;
        const trendBox = document.getElementById('trend-mini');
        if (trendBox) {
            const w = 60;
            const h = 24;
            const pad = 3;
            const plotH = h - pad * 2;
            const defaultY = Math.round(h * 0.6);
            let svgContent = '';

            if (byYear.length >= 2) {
                const step = (w - pad * 2) / (byYear.length - 1);
                const pts = byYear.map((v, i) => ({
                    x: Math.round(pad + i * step),
                    y: nonZero.length ? Math.round((h - pad) - (plotH * v / maxVal)) : defaultY,
                }));
                const path = pts.reduce((acc, p, idx) => acc + (idx === 0 ? `M${p.x},${p.y}` : ` L${p.x},${p.y}`), '');
                svgContent = `<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
            } else if (byYear.length === 1) {
                const y = nonZero.length ? Math.round((h - pad) - (plotH * byYear[0] / maxVal)) : defaultY;
                svgContent = `<path d="M12,${y} L48,${y}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/><circle cx="30" cy="${y}" r="2.5" fill="var(--accent)"/>`;
            } else {
                svgContent = `<path d="M${pad},${defaultY} L${w - pad},${defaultY}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" opacity="0.45"/>`;
            }

            trendBox.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${svgContent}</svg>`;
            trendBox.title = latestYears.length
                ? '按发表年份累计引用：' + latestYears.map((y, i) => `${y}年 ${byYear[i] || 0} 次`).join(' | ')
                : '无趋势数据';
        }

        const sourceNote = `数据源：INSPIRE${fromCache ? ' · 本地缓存' : ''}`;
        if (hintEl) {
            hintEl.textContent = `${total > displayLimit ? `精选显示前 ${displayLimit} 篇，共` : '已加载'} ${total} 篇文献（${sourceNote}）`;
        }
        if (allHintEl) {
            allHintEl.textContent = `共 ${total} 篇文献（${sourceNote}）`;
        }
    };

    sortButtonsLatest.forEach((btn) => btn.addEventListener('click', () => renderFromItems('latest')));
    sortButtonsCited.forEach((btn) => btn.addEventListener('click', () => renderFromItems('cited')));

    const loadRemoteData = async () => {
        try {
            if (cached && Array.isArray(cached.records)) {
                items = cached.records.map(normalizeRecord);
                renderFromItems();
                updateStats(true);
            } else if (hintEl) {
                hintEl.innerHTML = '<i class="bi bi-arrow-clockwise"></i> 正在从 INSPIRE 加载数据…';
            }

            const headers = new Headers();
            if (cached && cached.etag) headers.set('If-None-Match', cached.etag);
            const resp = await fetch(apiUrl, { headers });

            // 显式处理 304 Not Modified，避免误报失败
            if (resp.status === 304 && cached && Array.isArray(cached.records)) {
                updateStats(true);
                return;
            }
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

            const data = await resp.json();
            const records = data.hits?.hits || [];
            items = records.map(normalizeRecord);
            renderFromItems();
            updateStats(false);

            try {
                const etag = resp.headers?.get('ETag') || resp.headers?.get('etag') || undefined;
                localStorage.setItem(CACHE_KEY, JSON.stringify({ etag, timestamp: Date.now(), records }));
            } catch {}
        } catch (err) {
            if (cached && Array.isArray(cached.records)) {
                if (hintEl) hintEl.textContent = `已加载 ${items.length} 篇文献（离线使用本地缓存）`;
            } else if (hintEl) {
                hintEl.innerHTML = `<i class="bi bi-cloud-slash"></i> INSPIRE 加载失败（${escapeHtml(err.message)}）。请稍后刷新重试，或直接访问 <a href="https://inspirehep.net/authors/${authorRecid}" target="_blank" rel="noopener noreferrer">我的 INSPIRE 主页</a>。`;
                if (pubTotalEl) pubTotalEl.textContent = '—';
                if (citeTotalEl) citeTotalEl.textContent = '—';
                if (topCiteEl) topCiteEl.textContent = '—';
            }
        }
    };

    loadRemoteData();

    return function showAllPublications(open) {
        if (!pubOverviewEl || !pubAllViewEl) return;
        pubOverviewEl.hidden = open;
        pubAllViewEl.hidden = !open;
    };
}

// ==================== 联系页（学术书信 + 勇者委托彩蛋模式） ====================

function initQuestBoard() {
    const forms = document.querySelectorAll('.contact-mail-form');
    if (!forms.length) return;

    // 绳网 4 种悬赏卡差异化配置（动态切换字段、文案与一键快捷标签）
    const questConfigs = {
        anime: {
            tag: '【番剧安利】',
            desc: '点选下方快捷标签可一键填入风格，再写下你想安利的神作！',
            extraLabel: '推荐作品名',
            extraPlaceholder: '例：《葬送的芙莉莲》 / 《风灵玉秀》',
            showExtra: true,
            msgLabel: '安利理由 / 吐槽',
            msgPlaceholder: '快交出你压箱底的宝藏番剧！顺便说说最戳你的名场面…',
            chips: ['奇幻世界观', '国风武侠', '轻松治愈', '文学感神作', '冷门宝藏'],
        },
        music: {
            tag: '【夏日点歌】',
            desc: '往夏日随身听里投递一首你的循环单曲吧！',
            extraLabel: '曲目 / 歌手名',
            extraPlaceholder: '例：ヨルシカ - 春泥棒',
            showExtra: true,
            msgLabel: '听歌场景与推荐语',
            msgPlaceholder: '适合晴天散步、夏夜发呆还是写代码时听？说说这首歌打动你的地方…',
            chips: ['日系摇滚', 'Vocaloid', '唱见翻唱', '夏夜循环', '治愈旋律'],
        },
        coop: {
            tag: '【漫展 / 同好】',
            desc: '线下漫展偶遇、聊聊吉他与剪辑，或约一局游戏都可以！',
            extraLabel: '想聊的话题 / 坐标',
            extraPlaceholder: '例：漫展面基 / 吉他交流 / 三国杀开黑',
            showExtra: true,
            msgLabel: '想聊的内容与留言',
            msgPlaceholder: '说说你的想法、最近在玩的游戏或想交流的剪辑技巧…',
            chips: ['漫展面基', '植物大战僵尸', '三国杀', '动漫剪辑', '吉他交流'],
        },
        signal: {
            tag: '【夏日悄悄话】',
            desc: '极简打卡模式！不需要填太多信息，留下一句喜欢的台词或问候就好。',
            extraLabel: '',
            extraPlaceholder: '',
            showExtra: false,
            msgLabel: '你的悄悄话',
            msgPlaceholder: '例：路过这片晴空打个卡，今天风很舒服！',
            chips: ['路过打卡 ✦', '今天天空很蓝', 'El Psy Kongroo', '祝你夏天愉快'],
        },
    };

    let selectedQuestType = 'anime';
    const questCards = document.querySelectorAll('#zzz-quest-cards .zzz-quest-card');
    const selectedTagEl = document.getElementById('zzz-selected-tag');
    const questDescEl = document.getElementById('zzz-quest-desc');
    const quickChipsEl = document.getElementById('zzz-quick-chips');
    const extraWrap = document.getElementById('acg-extra-wrap');
    const extraLabelEl = document.getElementById('acg-label-extra');
    const extraInputEl = document.getElementById('acg-extra');
    const msgLabelEl = document.getElementById('acg-label-msg');
    const acgMsgInput = document.getElementById('acg-message');

    const applyQuestType = (type) => {
        const cfg = questConfigs[type] || questConfigs.anime;
        selectedQuestType = type;
        if (selectedTagEl) selectedTagEl.textContent = cfg.tag;
        if (questDescEl) questDescEl.textContent = cfg.desc;
        if (extraWrap) extraWrap.hidden = !cfg.showExtra;
        if (extraLabelEl) extraLabelEl.textContent = cfg.extraLabel;
        if (extraInputEl) extraInputEl.placeholder = cfg.extraPlaceholder;
        if (msgLabelEl) msgLabelEl.textContent = cfg.msgLabel;
        if (acgMsgInput) acgMsgInput.placeholder = cfg.msgPlaceholder;

        if (quickChipsEl) {
            quickChipsEl.replaceChildren(
                ...cfg.chips.map((chipText) => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'zzz-quick-chip';
                    btn.textContent = '+ ' + chipText;
                    btn.addEventListener('click', () => {
                        if (!acgMsgInput) return;
                        const prefix = acgMsgInput.value.trim() ? acgMsgInput.value.trim() + ' ' : '';
                        acgMsgInput.value = `${prefix}[${chipText}] `;
                        acgMsgInput.focus();
                    });
                    return btn;
                })
            );
        }
    };

    questCards.forEach((card) => {
        card.addEventListener('click', () => {
            questCards.forEach((c) => {
                c.classList.remove('is-selected');
                c.setAttribute('aria-pressed', 'false');
            });
            card.classList.add('is-selected');
            card.setAttribute('aria-pressed', 'true');
            applyQuestType(card.dataset.questType || 'anime');
        });
    });

    if (questCards.length) applyQuestType('anime');

    // 夏日风铃御神签（含玻璃风铃音效、每日限抽一次与坏签系走重抽，逻辑见 astral.js）
    if (typeof initWindChimeOmikuji === 'function') {
        initWindChimeOmikuji();
    }

    // 收件邮箱 Base64 拆分，避免明文暴露
    const mailParts = { a: 'ZHgxMjAyNTAwNjI=', b: 'QA==', c: 'c3R1Lnl6dS5lZHUuY24=' };
    const recipient = atob(mailParts.a) + atob(mailParts.b) + atob(mailParts.c);

    forms.forEach((form) => {
        const feedback = form.querySelector('.form-feedback');
        const isRpgMode = form.dataset.formMode === 'acg';
        form.querySelectorAll('button').forEach((button) => { button.disabled = false; });

        const copyBtn = form.querySelector('.copy-recipient-btn');
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(recipient);
                    if (feedback) {
                        feedback.style.color = 'var(--ink)';
                        feedback.textContent = isRpgMode
                            ? '✦ 收件邮箱已复制，可以直接粘贴到常用邮箱里寄出明信片！'
                            : '收件地址已复制，可直接粘贴到常用邮箱里写信。';
                    }
                } catch {
                    window.prompt('请手动复制收件地址', recipient);
                }
            });
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const honeypot = form.querySelector('input[name="website"]');
            if (honeypot && honeypot.value) {
                if (feedback) {
                    feedback.style.color = 'var(--accent)';
                    feedback.textContent = '提交失败，请稍后重试。';
                }
                return;
            }
            const name = (form.querySelector('input[name="name"]')?.value || '').trim();
            const email = (form.querySelector('input[name="email"]')?.value || '').trim();
            const extra = (form.querySelector('input[name="extra"]')?.value || '').trim();
            const message = (form.querySelector('textarea[name="message"]')?.value || '').trim();
            if (!name || (!isRpgMode && !email) || !message) {
                if (feedback) {
                    feedback.style.color = 'var(--accent)';
                    feedback.textContent = isRpgMode ? '请填完昵称和想说的话再投递哦。' : '请完整填写称呼、邮箱和来信内容。';
                }
                return;
            }

            const curCfg = questConfigs[selectedQuestType] || questConfigs.anime;
            const subject = encodeURIComponent(
                isRpgMode ? `${curCfg.tag} 来自 ${name} 的夏日明信片` : `[主页来信] 来自 ${name}`
            );
            const body = encodeURIComponent(
                isRpgMode
                    ? `主题: ${curCfg.tag}\n昵称: ${name}${extra ? `\n${curCfg.extraLabel}: ${extra}` : ''}\n\n留言内容:\n${message}`
                    : `发件人: ${name}\n回复邮箱: ${email}\n\n来信内容:\n${message}`
            );

            if (feedback) feedback.style.color = 'var(--ink)';
            if (e.submitter?.value === 'gmail') {
                window.open(
                    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${subject}&body=${body}`,
                    '_blank',
                    'noopener,noreferrer'
                );
                if (feedback) {
                    feedback.textContent = isRpgMode
                        ? '✦ 明信片草稿已在 Gmail 展开，确认即可寄出！'
                        : '已在新标签页打开 Gmail 草稿，请检查后发送。若未弹出，可点击复制收件地址。';
                }
            } else {
                if (feedback) {
                    feedback.textContent = isRpgMode
                        ? '✦ 正在唤起邮箱客户端寄出明信片；若未弹出可改用 Gmail 或复制邮箱。'
                        : '正在唤起默认邮箱客户端；若未弹出，可选择 Gmail 网页版或复制收件地址。';
                }
                window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
            }
        });
    });
}

// ==================== YAML 数据加载（会议报告 / 科普作品） ====================

const extractYear = (dateVal) => {
    if (!dateVal) return '';
    if (dateVal instanceof Date) return String(dateVal.getFullYear());
    return String(dateVal).slice(0, 4);
};

async function loadOutreach() {
    const mount = document.getElementById('outreach-list');
    if (!mount) return;
    try {
        await ensureYaml();
        const r = await fetch(OUTREACH_FILE, { cache: 'no-store' });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const yml = window.jsyaml.load(await r.text());
        const items = yml?.items || [];
        if (!items.length) {
            mount.innerHTML = '<li>暂无</li>';
            return;
        }
        mount.innerHTML = '';
        items.forEach((it) => {
            const li = document.createElement('li');
            const date = it.date ? ` (${extractYear(it.date)})` : '';
            const platform = it.platform ? ` · [${escapeHtml(it.platform)}]` : '';
            const typeBadge = it.type ? ` <span class="anime-badge" style="font-size:.75rem;">${escapeHtml(it.type)}</span>` : '';
            if (it.link) {
                const a = document.createElement('a');
                a.href = it.link;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = it.title;
                li.appendChild(a);
                li.insertAdjacentHTML('beforeend', `${date}${platform}${typeBadge}`);
            } else {
                li.innerHTML = `${escapeHtml(it.title)}${date}${platform}${typeBadge}`;
            }
            mount.appendChild(li);
        });
    } catch (err) {
        console.error('科普作品加载失败:', err);
        mount.innerHTML = '<li>暂无</li>';
    }
}

async function loadTalks() {
    const mount = document.getElementById('talks-list');
    if (!mount) return;
    try {
        await ensureYaml();
        const r = await fetch(TALKS_FILE, { cache: 'no-store' });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const yml = window.jsyaml.load(await r.text());
        const items = yml?.items || [];
        if (!items.length) {
            mount.innerHTML = '<li>暂无</li>';
            return;
        }
        mount.innerHTML = '';
        items.forEach((it) => {
            const li = document.createElement('li');
            const date = it.date ? ` (${extractYear(it.date)})` : '';
            const event = it.event ? ` · ${escapeHtml(it.event)}` : '';
            const location = it.location ? ` @ ${escapeHtml(it.location)}` : '';
            if (it.link) {
                const a = document.createElement('a');
                a.href = it.link;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = it.title;
                li.appendChild(a);
                li.insertAdjacentHTML('beforeend', `${date}${event}${location}`);
            } else {
                li.innerHTML = `${escapeHtml(it.title)}${date}${event}${location}`;
            }
            if (it.slides) {
                const slidesLink = document.createElement('a');
                slidesLink.href = it.slides;
                slidesLink.target = '_blank';
                slidesLink.rel = 'noopener noreferrer';
                slidesLink.textContent = ' [幻灯片]';
                li.appendChild(slidesLink);
            }
            mount.appendChild(li);
        });
    } catch (err) {
        console.error('会议报告加载失败:', err);
        mount.innerHTML = '<li>暂无</li>';
    }
}

// ==================== 随笔模块（支持 Hash 路由与按需加载 Markdown/代码高亮/MathJax） ====================

let essaysData = [];
let essaysLoadedPromise = null;
let essayEscHandler = null;
let essayRenderSeq = 0;

const essayCategories = [
    { key: 'physics', label: '物理', icon: 'bi-atom' },
    { key: 'code', label: '代码', icon: 'bi-code-slash' },
    { key: 'literature', label: '文学', icon: 'bi-book' },
    { key: 'philosophy', label: '哲学', icon: 'bi-lightbulb' },
    { key: 'other', label: '其他', icon: 'bi-stars' },
];

const getEssaySlug = (essay) => {
    if (!essay) return '';
    if (essay.slug) return String(essay.slug);
    if (essay.file) {
        const base = essay.file.split('/').pop() || '';
        return base.replace(/\.md$/i, '');
    }
    return encodeURIComponent(essay.title || '');
};

const formatDate = (dateVal) => {
    if (!dateVal) return '';
    if (dateVal instanceof Date) {
        const y = dateVal.getFullYear();
        const m = String(dateVal.getMonth() + 1).padStart(2, '0');
        const d = String(dateVal.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }
    return String(dateVal).slice(0, 10);
};

function loadEssays() {
    if (essaysLoadedPromise) return essaysLoadedPromise;
    essaysLoadedPromise = (async () => {
        try {
            await ensureYaml();
            const r = await fetch(ESSAYS_FILE, { cache: 'no-store' });
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const yml = window.jsyaml.load(await r.text());
            essaysData = yml?.items || [];
        } catch (err) {
            console.error('随笔加载失败:', err);
            essaysData = [];
        }
        renderEssaysPreview();
    })();
    return essaysLoadedPromise;
}

function renderEssaysPreview() {
    const mount = document.getElementById('essays-preview');
    if (!mount) return;
    if (!essaysData.length) {
        mount.innerHTML = '<li class="text-muted">首篇随笔正在酝酿中，欢迎先进入随笔空间翻阅卷首留白。</li>';
    } else {
        const sorted = [...essaysData].sort((a, b) => formatDate(b.date).localeCompare(formatDate(a.date)));
        mount.innerHTML = '';
        sorted.slice(0, 3).forEach((it) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#research/essays/' + encodeURIComponent(getEssaySlug(it));
            a.textContent = it.title;
            li.appendChild(a);
            mount.appendChild(li);
        });
    }

    const enterBtn = document.getElementById('essays-enter-btn');
    if (enterBtn && !enterBtn.dataset.bound) {
        enterBtn.dataset.bound = '1';
        enterBtn.addEventListener('click', () => {
            window.location.hash = '#research/essays';
        });
    }
}

function openEssayViewer(directEssay) {
    closeEssayViewer(false);

    const overlay = document.createElement('div');
    overlay.id = 'essay-overlay';
    overlay.className = 'essay-overlay';
    overlay.innerHTML = `
        <div class="essay-overlay-header">
            <span class="essay-overlay-title">随笔空间</span>
            <button class="essay-overlay-close" type="button" aria-label="关闭">×</button>
        </div>
        <div class="essay-overlay-body">
            <div class="essay-sidebar" id="essay-sidebar"></div>
            <div class="essay-content" id="essay-content"></div>
        </div>
    `;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    renderEssaySidebar();

    const closeBtn = overlay.querySelector('.essay-overlay-close');
    closeBtn.addEventListener('click', () => closeEssayViewer(true));
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeEssayViewer(true);
    });

    essayEscHandler = (e) => {
        if (e.key === 'Escape') closeEssayViewer(true);
    };
    document.addEventListener('keydown', essayEscHandler);

    if (directEssay) {
        renderEssayContent(directEssay);
    } else {
        renderEssayList('all');
    }
}

function closeEssayViewer(syncHash = false) {
    const overlay = document.getElementById('essay-overlay');
    if (overlay) overlay.remove();
    document.body.style.overflow = '';
    if (essayEscHandler) {
        document.removeEventListener('keydown', essayEscHandler);
        essayEscHandler = null;
    }
    if (syncHash && window.location.hash.startsWith('#research/essays')) {
        window.location.hash = '#research';
    }
}

function renderEssaySidebar() {
    const sidebar = document.getElementById('essay-sidebar');
    if (!sidebar) return;
    sidebar.innerHTML = '';

    const allBtn = document.createElement('div');
    allBtn.className = 'essay-cat-item active';
    allBtn.dataset.cat = 'all';
    allBtn.innerHTML = '<i class="bi bi-grid"></i> 全部';
    allBtn.addEventListener('click', () => {
        sidebar.querySelectorAll('.essay-cat-item, .essay-cat-essay').forEach((el) => el.classList.remove('active'));
        allBtn.classList.add('active');
        if (window.location.hash !== '#research/essays') {
            history.replaceState(null, '', '#research/essays');
        }
        renderEssayList('all');
    });
    sidebar.appendChild(allBtn);

    essayCategories.forEach((cat) => {
        const matched = essaysData.filter((e) => e.category === cat.key);
        if (!matched.length) return;

        const catDiv = document.createElement('div');
        catDiv.className = 'essay-cat-group';
        catDiv.innerHTML = `
            <div class="essay-cat-header" data-cat="${cat.key}">
                <span><i class="bi ${cat.icon}"></i> ${cat.label} <span class="essay-cat-count">(${matched.length})</span></span>
                <i class="bi bi-chevron-down essay-cat-arrow"></i>
            </div>
            <ul class="essay-cat-list" style="display:none;"></ul>
        `;

        const header = catDiv.querySelector('.essay-cat-header');
        const list = catDiv.querySelector('.essay-cat-list');
        const arrow = catDiv.querySelector('.essay-cat-arrow');
        header.addEventListener('click', () => {
            const isHidden = list.style.display === 'none';
            list.style.display = isHidden ? 'block' : 'none';
            arrow.classList.toggle('bi-chevron-down');
            arrow.classList.toggle('bi-chevron-right');
        });

        matched.forEach((essay) => {
            const li = document.createElement('li');
            li.className = 'essay-cat-essay';
            li.textContent = essay.title;
            li.addEventListener('click', () => {
                window.location.hash = '#research/essays/' + encodeURIComponent(getEssaySlug(essay));
            });
            list.appendChild(li);
        });

        sidebar.appendChild(catDiv);
    });
}

function renderEssayList(cat) {
    const content = document.getElementById('essay-content');
    if (!content) return;

    const items = cat === 'all' ? essaysData : essaysData.filter((e) => e.category === cat);
    const sorted = [...items].sort((a, b) => formatDate(b.date).localeCompare(formatDate(a.date)));

    if (!sorted.length) {
        content.innerHTML = `
            <article class="essay-default-card">
                <div class="essay-default-kicker">PREFACE · 卷首留白</div>
                <h2>随笔空间正在整理中</h2>
                <p>这里预留给物理推导笔记、数值计算小记、代码折腾记录，以及一些日常随想。第一篇正式笔记落笔后，将会按主题收录在这里。</p>
                <p>如果你恰好路过，不妨先去 <a href="#publications">学术论文</a> 看看近期工作，或通过 <a href="#contact">联系页面</a> 与我交流。</p>
                <blockquote class="essay-default-quote">「宇宙最不可理解的事，是它竟然可被理解。」</blockquote>
            </article>
        `;
        return;
    }

    content.innerHTML = '<div class="essay-list-view"></div>';
    const listView = content.querySelector('.essay-list-view');

    sorted.forEach((essay) => {
        const catInfo = essayCategories.find((c) => c.key === essay.category);
        const item = document.createElement('div');
        item.className = 'essay-list-item';
        item.innerHTML = `
            <div class="essay-list-title">${escapeHtml(essay.title)}</div>
            <div class="essay-list-meta">
                ${essay.date ? `<span>${formatDate(essay.date)}</span>` : ''}
                ${catInfo ? `<span class="essay-list-cat"><i class="bi ${catInfo.icon}"></i> ${catInfo.label}</span>` : ''}
            </div>
            ${essay.excerpt ? `<div class="essay-list-excerpt">${escapeHtml(essay.excerpt)}</div>` : ''}
        `;
        item.addEventListener('click', () => {
            window.location.hash = '#research/essays/' + encodeURIComponent(getEssaySlug(essay));
        });
        listView.appendChild(item);
    });
}

async function renderEssayContent(essay) {
    const content = document.getElementById('essay-content');
    if (!content) return;
    const seq = ++essayRenderSeq;

    content.innerHTML = `
        <div class="essay-article">
            <button class="essay-back-btn" type="button"><i class="bi bi-arrow-left"></i> 返回列表</button>
            <h1 class="essay-article-title">${escapeHtml(essay.title)}</h1>
            <div class="essay-article-meta">
                ${essay.date ? `<span><i class="bi bi-calendar3"></i> ${formatDate(essay.date)}</span>` : ''}
            </div>
            <hr>
            <div class="essay-article-body" id="essay-article-body"><p class="text-muted">加载中…</p></div>
        </div>
    `;

    content.querySelector('.essay-back-btn').addEventListener('click', () => {
        window.location.hash = '#research/essays';
    });

    if (!essay.file) {
        document.getElementById('essay-article-body').innerHTML = '<p class="text-muted">无文件内容</p>';
        return;
    }

    try {
        const [r] = await Promise.all([
            fetch(essay.file, { cache: 'no-store' }),
            ensureMarked().catch(() => {}),
        ]);
        if (seq !== essayRenderSeq) return;
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const text = await r.text();
        if (seq !== essayRenderSeq) return;
        const body = document.getElementById('essay-article-body');
        if (!body) return;

        if (window.marked) {
            body.innerHTML = window.marked.parse(text, { mangle: false, headerIds: false });
        } else {
            body.innerHTML = `<pre>${escapeHtml(text)}</pre>`;
        }

        body.querySelectorAll('h1, h2, h3').forEach((h, i) => {
            h.id = 'essay-sec-' + i;
        });

        const codeBlocks = body.querySelectorAll('pre code');
        if (codeBlocks.length) {
            ensureHighlight().then(() => {
                if (seq !== essayRenderSeq) return;
                codeBlocks.forEach((block) => {
                    if (window.hljs) window.hljs.highlightElement(block);
                });
            }).catch(() => {});
        }

        safeTypeset([body]);
        renderEssayToc(body);
    } catch (err) {
        if (seq !== essayRenderSeq) return;
        const body = document.getElementById('essay-article-body');
        if (body) {
            body.innerHTML = `<p class="text-danger"><i class="bi bi-exclamation-triangle"></i> 文件加载失败：${escapeHtml(err.message)}</p>`;
        }
    }
}

function renderEssayToc(body) {
    const sidebar = document.getElementById('essay-sidebar');
    if (!sidebar) return;

    const headings = body.querySelectorAll('h1, h2, h3');
    if (!headings.length) return;

    sidebar.innerHTML = '';

    const backBtn = document.createElement('div');
    backBtn.className = 'essay-cat-item';
    backBtn.innerHTML = '<i class="bi bi-arrow-left"></i> 返回列表';
    backBtn.addEventListener('click', () => {
        window.location.hash = '#research/essays';
    });
    sidebar.appendChild(backBtn);

    const tocTitle = document.createElement('div');
    tocTitle.className = 'essay-toc-title';
    tocTitle.textContent = '文章目录';
    sidebar.appendChild(tocTitle);

    headings.forEach((h) => {
        const item = document.createElement('div');
        item.className = 'essay-toc-item essay-toc-level-' + h.tagName.toLowerCase();
        item.textContent = h.textContent;
        item.addEventListener('click', () => {
            h.scrollIntoView({ behavior: 'smooth', block: 'start' });
            sidebar.querySelectorAll('.essay-toc-item').forEach((el) => el.classList.remove('active'));
            item.classList.add('active');
        });
        sidebar.appendChild(item);
    });
}

// ==================== 路由与导航 ====================

function initRouter() {
    const navLinks = document.querySelectorAll('#navbarResponsive .nav-link');
    const header = document.querySelector('.site-header');
    const backToTop = document.querySelector('.back-to-top');

    if (header && backToTop) {
        const headerObserver = new IntersectionObserver(([entry]) => {
            backToTop.hidden = entry.isIntersecting;
        });
        headerObserver.observe(header);

        backToTop.addEventListener('click', () => {
            header.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
            window.scrollTo({ top: 0, behavior: 'instant' });
        });
    }

    let routeSeq = 0;

    async function handleRoute() {
        const seq = ++routeSeq;
        const rawParts = window.location.hash.slice(1).split('/');
        const hash = rawParts[0] || 'home';
        const room = rawParts[1] || '';
        let subId = '';
        try {
            subId = decodeURIComponent(rawParts[2] || '');
        } catch {
            // A truncated link can still open the album or essay list.
        }
        const name = PAGE_FILES.includes(hash) ? hash : 'home';
        const inaccessible = isAcgMode()
            ? name === 'research' || name === 'publications'
            : name === 'anime';
        if (inaccessible) {
            location.replace(location.href.split('#')[0] + '#home');
            return;
        }

        await ensurePageLoaded(name);
        if (seq !== routeSeq) return;

        document.body.dataset.page = name;
        document.body.dataset.room = room;
        updateDocumentTitle(name);
        document.querySelectorAll('.page').forEach((page) => {
            page.classList.toggle('active', page.id === name + '-page');
        });

        navLinks.forEach((link) => {
            const active = link.hash === '#' + name;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });

        // 处理子视图状态
        showAlbumsView(name === 'anime' && room === 'albums', subId);
        showPublicationsView(name === 'publications' && room === 'all');

        if (name === 'research' && room === 'essays') {
            await loadEssays();
            if (seq !== routeSeq) return;
            const targetEssay = subId ? essaysData.find((e) => getEssaySlug(e) === subId) : null;
            openEssayViewer(targetEssay || null);
        } else {
            closeEssayViewer(false);
        }

        if (name === 'contact' && room === 'board') {
            document.getElementById('quest-board')?.scrollIntoView();
        } else if (!(name === 'research' && room === 'essays')) {
            window.scrollTo(0, 0);
        }
    }

    window.addEventListener('hashchange', handleRoute);
    handleRoute();
}

// ==================== 启动入口 ====================

window.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initAcgModeController();
    initPhotoViewer();
    initVisitorCounter();
    initRouter();
});
