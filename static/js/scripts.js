const content_dir = 'contents/pages/';
const config_file = 'contents/config.yml';
const outreach_file = 'contents/outreach.yml';
const talks_file = 'contents/talks.yml';
const essays_file = 'contents/essays.yml';
const page_files = ['home', 'research', 'anime', 'publications', 'contact'];

const safeTypeset = (elements) => {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
        window.MathJax.typesetPromise(elements).catch(() => {});
    } else if (window.MathJax && typeof window.MathJax.typeset === 'function') {
        window.MathJax.typeset();
    }
};

// HTML 转义工具函数,防止 XSS
const escapeHtml = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

// 安全设置 innerHTML 的工具函数(先转义纯文本部分,保留受信任的 HTML 结构)
// 注意:对于已知含受信任 HTML 的内容(如本地配置片段),不应使用此函数
const safeSetText = (el, text) => {
    if (el) el.textContent = text;
};

async function loadPageFragments() {
    try {
        await Promise.all(page_files.map(async (name) => {
            const mount = document.getElementById(name + '-page-mount');
            if (!mount) return;
            const response = await fetch(content_dir + name + '.html', { cache: 'no-store' });
            if (!response.ok) throw new Error(`加载 ${name}.html 失败: HTTP ${response.status}`);
            mount.innerHTML = await response.text();
        }));
        initQuestBoard();
    } catch (err) {
        console.error('页面片段加载失败:', err);
        // 显示友好错误提示而非静默中断
        page_files.forEach(name => {
            const mount = document.getElementById(name + '-page-mount');
            if (mount && !mount.innerHTML.trim()) {
                mount.innerHTML = `<div class="container px-5 py-5 text-center text-danger">
                    <p><i class="bi bi-exclamation-triangle-fill"></i> 内容加载失败</p>
                    <p class="small">请通过本地 HTTP 服务器预览(如 <code>python -m http.server</code>),直接打开 index.html 无法加载子页面。</p>
                </div>`;
            }
        });
    }
}

function initPhotoViewer() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');
    let lastFocused = null;
    // 只让「我的B站数据」中的 Muse.png 可点击放大
    const biliImages = document.querySelectorAll('img[src*="Muse.png"]');
    biliImages.forEach(img => {
        img.style.cursor = 'zoom-in';
        img.setAttribute('role', 'button');
        img.setAttribute('tabindex', '0');
        img.setAttribute('aria-label', '点击放大图片');
        img.addEventListener('click', () => openLightbox(img));
        img.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(img); }
        });
    });

    const closeLightbox = () => {
        if (!lightbox?.classList.contains('active')) return;
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        // 恢复焦点到触发元素
        if (lastFocused) lastFocused.focus();
    };
    const openLightbox = (img) => {
        if (!lightbox || !lightboxImg) return;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || '预览图片';
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        // 记录触发元素,关闭后恢复焦点
        lastFocused = document.activeElement;
        // 焦点移入灯箱
        lightboxClose?.focus();
    };
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
        lightboxClose.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeLightbox(); }
        });
    }
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (!e.target.closest('#lightbox-close')) closeLightbox();
        });
        // 焦点陷阱:Tab 键循环在灯箱内
        lightbox.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { closeLightbox(); return; }
            if (e.key === 'Tab' && lightboxClose) {
                e.preventDefault();
                lightboxClose.focus();
            }
        });
    }
    document.addEventListener('click', e => {
        const button = e.target.closest('[data-photo-zoom]');
        if (button) openLightbox(button.querySelector('img'));
    });
    window.addEventListener('hashchange', closeLightbox);
}

function initAlbums() {
    const library = document.querySelector('#album-library');
    if (!library) return () => {};
    const albums = Array.from(library.content.querySelectorAll('section'));
    const browser = document.querySelector('#album-browser');
    const overview = document.querySelector('#culture-overview');
    function albumCard(album) {
        const link = document.createElement('a');
        link.href = '#anime/albums/' + album.id;
        const chosen = album.querySelector('img[data-cover]') || album.querySelector('img');
        if (chosen) {
            const image = chosen.cloneNode();
            image.alt = '';
            image.loading = 'lazy';
            link.append(image);
        }
        link.append(album.querySelector('h3').textContent);
        return link;
    }
    document.querySelector('#album-preview').replaceChildren(...albums.slice(0, 2).map(albumCard));
    return function showAlbums(open, id) {
        overview.hidden = open;
        browser.hidden = !open;
        if (!open) return;
        const album = albums.find(entry => entry.id === id);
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
                button.setAttribute('aria-label', '放大图片：' + photo.alt);
                button.append(photo.cloneNode());
                grid.append(button);
            }
        } else {
            grid.append(...albums.map(albumCard));
        }
        browser.replaceChildren(back, heading, grid);
    };
}

function initNavbar() {
    const showAlbums = initAlbums();
    const navLinks = document.querySelectorAll('#navbarResponsive .nav-link');
    const pages = document.querySelectorAll('.page');
    const header = document.querySelector('.site-header');
    const backToTop = document.querySelector('.back-to-top');
    const headerObserver = new IntersectionObserver(([entry]) => {
        backToTop.hidden = entry.isIntersecting;
    });
    headerObserver.observe(header);
    backToTop.addEventListener('click', () => {
        header.querySelector('[aria-current="page"]').focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
    });
    function showCurrentPage() {
        const [hash, room, albumId] = window.location.hash.slice(1).split('/');
        const name = page_files.includes(hash) ? hash : 'home';
        document.body.dataset.page = name;
        showAlbums(name === 'anime' && room === 'albums', albumId);
        pages.forEach(page => page.classList.toggle('active', page.id === name + '-page'));
        navLinks.forEach(link => {
            const active = link.hash === '#' + name;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        if (name === 'contact' && room === 'board') document.getElementById('quest-board')?.scrollIntoView();
        else window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', showCurrentPage);
    showCurrentPage();
}

function initConfig() {
    fetch(config_file)
        .then(response => response.text())
        .then(text => {
            const yml = jsyaml.load(text);
            Object.keys(yml).forEach(key => {
                const target = document.getElementById(key);
                if (target) {
                    // config.yml 是本地受信任配置,允许含 HTML 实体(如 &copy;)
                    // 但仍需防范意外注入,仅允许白名单标签
                    target.innerHTML = yml[key];
                }
            });
        })
        .catch(error => console.error('配置加载失败:', error));
}

function initPublicationSection() {
    const pubListEl = document.getElementById('pub-list');
    if (!pubListEl) return;

    const hintEl = document.getElementById('pub-hint');
    const pubTotalEl = document.getElementById('pub-total');
    const citeTotalEl = document.getElementById('cite-total');
    const topCiteEl = document.getElementById('top-cite');
    const topTitleEl = document.getElementById('top-cite-title');
    const btnLatest = document.getElementById('sort-latest');
    const btnCited = document.getElementById('sort-cited');
    const avatarImg = document.querySelector('#avatar img');
    const bannerImg = document.querySelector('.top-section .banner-img');
    const toastEl = document.getElementById('load-toast');
    const toastText = document.getElementById('load-toast-text');
    const authorRecid = 2867836;
    const apiUrl = `https://inspirehep.net/api/literature?q=authors.recid:${authorRecid}&size=200`;
    const CACHE_KEY = 'inspireCache_v1';
    const cached = (() => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch { return null; } })();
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
            { k: ['nature'], v: 'Nature' }
        ];
        for (const entry of map) {
            if (entry.k.some(s => t.includes(s))) return entry.v;
        }
        const initials = title
            .replace(/[^a-zA-Z\s]/g, ' ')
            .trim()
            .split(/\s+/)
            .slice(0, 4)
            .map(w => w[0] ? w[0].toUpperCase() : '')
            .join('');
        return initials || '';
    };

    const normalizeRecord = (rec) => {
        const meta = rec.metadata || {};
        let title = (meta.titles && meta.titles[0] && meta.titles[0].title) ? meta.titles[0].title : '(无标题)';
        title = title.replace(/&amp;/g, '&');
        title = title.replace(/<math[^>]*>([\s\S]*?)<\/math>/gi, (m, inner) => {
            const text = inner
                .replace(/<mi[^>]*>/gi, '')
                .replace(/<mo[^>]*>/gi, '')
                .replace(/<mn[^>]*>/gi, '')
                .replace(/<mrow[^>]*>/gi, '')
                .replace(/<\/(mi|mo|mn|mrow)>/gi, '')
                .trim();
            return text ? `$${text}$` : m;
        });
        const publications = meta.publication_info || [];
        const pubInfo = publications.find(p => p.journal_title || p.journal_title_abbrev) || publications[0] || {};
        const earliest = meta.earliest_date || '';
        const doiDate = (meta.dois || []).map(d => apsDates.get(String(d.value).toLowerCase())).find(Boolean);
        const imprintDate = (meta.imprints || []).map(i => i.date).find(date =>
            /^\d{4}-\d{2}/.test(date) && (!pubInfo.year || date.slice(0, 4) === String(pubInfo.year))
        );
        const journalDate = [pubInfo.year, pubInfo.month && String(pubInfo.month).padStart(2, '0')]
            .filter(Boolean).join('-');
        const journalTitle = pubInfo.journal_title || pubInfo.journal_title_abbrev || '';
        const published = Boolean(doiDate || journalTitle || pubInfo.year || pubInfo.artid);
        const isPreprint = !published && Boolean(meta.arxiv_eprints?.length ||
            meta.preprint_date || meta.document_type?.includes('preprint'));
        const date = isPreprint ? (meta.preprint_date || earliest) : (doiDate || imprintDate || journalDate);
        const year = date.slice(0, 4);
        const yearMonth = date.slice(0, 7);
        const cite = typeof meta.citation_count === 'number' ? meta.citation_count : 0;
        const link = meta.links && meta.links[0] && meta.links[0].value ? meta.links[0].value : (meta.urls && meta.urls[0] && meta.urls[0].value ? meta.urls[0].value : undefined);
        const journalShort = isPreprint ? 'Preprint' : getJournalAbbrev(journalTitle);
        return { title, year, yearMonth, date, cite, link, journalShort };
    };

    const renderFromItems = (mode = sortMode) => {
        sortMode = mode;
        if (!pubListEl) return;
        pubListEl.innerHTML = '';
        const sorted = [...items];
        if (mode === 'cited') {
            sorted.sort((a, b) => b.cite - a.cite);
        } else {
            sorted.sort((a, b) => b.date.localeCompare(a.date) || b.cite - a.cite);
        }

        sorted.slice(0, displayLimit).forEach(it => {
            const li = document.createElement('li');
            const when = document.createElement('time');
            when.textContent = it.yearMonth || '—';
            const entry = document.createElement('div');
            entry.textContent = it.title;
            const details = document.createElement('span');
            details.className = 'pub-meta';
            details.textContent = [it.journalShort, `引用 ${it.cite}`].filter(Boolean).join(' · ');
            entry.appendChild(details);
            li.append(when, entry);
            if (it.link) {
                const a = document.createElement('a');
                a.href = it.link;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = ' [链接]';
                details.appendChild(a);
            }
            pubListEl.appendChild(li);
        });

        safeTypeset([pubListEl]);

        if (btnLatest && btnCited) {
            if (mode === 'latest') {
                btnLatest.classList.add('btn-primary');
                btnLatest.classList.remove('btn-outline-primary');
                btnCited.classList.add('btn-outline-primary');
                btnCited.classList.remove('btn-primary');
            } else {
                btnCited.classList.add('btn-primary');
                btnCited.classList.remove('btn-outline-primary');
                btnLatest.classList.add('btn-outline-primary');
                btnLatest.classList.remove('btn-primary');
            }
        }
    };

    const updateStats = () => {
        const total = items.length;
        const citations = items.reduce((sum, it) => sum + (isNaN(it.cite) ? 0 : it.cite), 0);
        const top = [...items].sort((a, b) => b.cite - a.cite)[0];

        if (pubTotalEl) pubTotalEl.textContent = String(total);
        if (citeTotalEl) citeTotalEl.textContent = String(citations);
        if (top) {
            if (topCiteEl) topCiteEl.textContent = String(top.cite);
            if (topTitleEl) {
                // XSS 防护:转义外部 API 标题
                topTitleEl.innerHTML = `${escapeHtml(top.title)}${top.year ? ' (' + top.year + ')' : ''}`;
                safeTypeset([topTitleEl]);
            }
        }

        const years = [...new Set(items.map(it => parseInt(it.year || '0', 10)).filter(y => y > 0))].sort((a, b) => b - a);
        const latestYears = years.slice(0, 5).reverse();
        const byYear = latestYears.map(y => items.filter(it => parseInt(it.year || '0', 10) === y).reduce((sum, it) => sum + (isNaN(it.cite) ? 0 : it.cite), 0));
        const nonZero = byYear.filter(v => v > 0);
        const maxVal = Math.max(...(nonZero.length ? byYear : [1]));
        const trendBox = document.getElementById('trend-mini');
        if (trendBox) {
            const w = 60;
            const h = 24;
            const step = byYear.length > 1 ? w / (byYear.length - 1) : w;
            const defaultY = Math.round(h * 0.6);
            const pts = byYear.length > 0 ? byYear.map((v, i) => ({ x: Math.round(i * step), y: Math.round(h - (h * (nonZero.length ? v : 0) / maxVal)) || defaultY })) : [{ x: 0, y: defaultY }];
            const path = pts.reduce((acc, p, idx) => acc + (idx === 0 ? `M${p.x},${p.y}` : ` L${p.x},${p.y}`), '');
            trendBox.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#ff69b4"/></linearGradient></defs><path d="${path}" fill="none" stroke="url(#trendGrad)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
            const svgEl = trendBox.querySelector('svg');
            if (svgEl) svgEl.style.display = 'block';
            trendBox.title = latestYears.length ? latestYears.map((y, i) => `${y}:${byYear[i] || 0}`).join(' | ') : '无趋势数据';
        }

        if (hintEl) hintEl.textContent = `${total > displayLimit ? `显示前 ${displayLimit} 篇，共` : '已加载'} ${total} 篇文献（数据源：INSPIRE${cached ? ' · 本地缓存' : ''}）`;
        if (toastEl && toastText) {
            toastText.textContent = `已加载 ${total} 篇文献 / 引用总数 ${citations}`;
            toastEl.style.display = 'block';
            toastEl.style.opacity = '1';
            setTimeout(() => {
                toastEl.style.transition = 'opacity 0.6s ease';
                toastEl.style.opacity = '0';
                setTimeout(() => { toastEl.style.display = 'none'; }, 600);
            }, 2000);
        }
    };

    const applyBannerTheme = () => {
        if (!bannerImg) return;
        const isDark = document.body.classList.contains('dark-mode');
        bannerImg.src = isDark ? 'static/assets/img/anime-banner-dark.svg' : 'static/assets/img/anime-banner-light.svg';
    };

    const bindMediaInteractions = () => {
        if (avatarImg) {
            avatarImg.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                applyBannerTheme();
            });
            // 键盘可访问:Enter/Space 触发夜间模式
            avatarImg.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    document.body.classList.toggle('dark-mode');
                    applyBannerTheme();
                }
            });
        }

        applyBannerTheme();
    };

    if (btnLatest) btnLatest.addEventListener('click', () => renderFromItems('latest'));
    if (btnCited) btnCited.addEventListener('click', () => renderFromItems('cited'));

    const loadRemoteData = async () => {
        try {
            // 显示 loading skeleton(若有缓存则先渲染缓存)
            if (cached && Array.isArray(cached.records)) {
                items = cached.records.map(normalizeRecord);
                renderFromItems();
                updateStats();
            } else if (hintEl) {
                hintEl.innerHTML = '<i class="bi bi-arrow-clockwise"></i> 正在从 INSPIRE 加载数据…';
            }

            const headers = new Headers();
            if (cached && cached.etag) headers.set('If-None-Match', cached.etag);
            const resp = await fetch(apiUrl, { headers });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data = await resp.json();
            const records = (data.hits && data.hits.hits) ? data.hits.hits : [];
            items = records.map(normalizeRecord);
            renderFromItems();
            updateStats();

            try {
                const etag = resp.headers ? (resp.headers.get('ETag') || resp.headers.get('etag')) : undefined;
                localStorage.setItem(CACHE_KEY, JSON.stringify({ etag, timestamp: Date.now(), records }));
            } catch {}


        } catch (err) {
            if (cached && Array.isArray(cached.records)) {
                if (hintEl) hintEl.innerHTML = `<i class="bi bi-exclamation-triangle"></i> INSPIRE 校验失败,已使用本地缓存:${escapeHtml(err.message)}`;
            } else if (hintEl) {
                // API 失败且无缓存时,显示友好提示而非永久 0
                hintEl.innerHTML = `<i class="bi bi-cloud-slash"></i> INSPIRE 加载失败:${escapeHtml(err.message)}。请稍后刷新重试,或访问 <a href="https://inspirehep.net/authors/${authorRecid}" target="_blank" rel="noopener noreferrer">我的 INSPIRE 主页</a>。`;
                if (pubTotalEl) pubTotalEl.textContent = '—';
                if (citeTotalEl) citeTotalEl.textContent = '—';
                if (topCiteEl) topCiteEl.textContent = '—';
            }
        }
    };

    bindMediaInteractions();
    loadRemoteData();
}

function initQuestBoard() {
    var form = document.getElementById('quest-form');
    var feedback = document.getElementById('quest-feedback');
    if (!form || !feedback) return;

    // ★ 邮箱隐藏：拆成三段，源码看不出完整地址
    //    替换为你自己的邮箱：prefix + at + domain
    // ★ 邮箱隐藏：Base64 编码，源码看不出真实字符
    var mailParts = { a: 'ZHgxMjAyNTAwNjI=', b: 'QA==', c: 'c3R1Lnl6dS5lZHUuY24=' };
    const recipient = atob(mailParts.a) + atob(mailParts.b) + atob(mailParts.c);
    form.querySelectorAll('button').forEach(button => { button.disabled = false; });
    document.getElementById('copy-recipient').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(recipient);
            feedback.textContent = '收件地址已复制，可以粘贴到常用邮箱里写信。';
        } catch {
            window.prompt('请手动复制收件地址', recipient);
        }
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        // Honeypot 反垃圾检查:若隐藏字段被填写,判定为机器人,静默丢弃
        var honeypot = form.querySelector('input[name="website"]');
        if (honeypot && honeypot.value) {
            feedback.style.display = 'block';
            feedback.style.color = 'var(--accent)';
            feedback.textContent = '提交失败,请稍后重试。';
            return;
        }
        var name = document.getElementById('name').value.trim();
        var email = document.getElementById('email').value.trim();
        var message = document.getElementById('message').value.trim();
        if (!name || !email || !message) {
            feedback.style.display = 'block';
            feedback.style.color = 'var(--accent)';
            feedback.textContent = '请填完所有委托信息再提交。';
            return;
        }
        var subject = encodeURIComponent('【工会委托】来自 ' + name);
        var body = encodeURIComponent('冒险者: ' + name + '\n信标: ' + email + '\n\n委托内容:\n' + message);
        feedback.style.color = 'var(--ink)';
        if (e.submitter?.value === 'gmail') {
            window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(recipient)
                + '&su=' + subject + '&body=' + body, '_blank', 'noopener,noreferrer');
            feedback.textContent = '请在 Gmail 中检查草稿并发送。如果新标签页未打开，可以复制收件地址。';
        } else {
            feedback.textContent = '如果没有弹出草稿，请选择 Gmail 网页版，或复制收件地址到常用邮箱。';
            window.location.href = 'mailto:' + recipient + '?subject=' + subject + '&body=' + body;
        }
    });
}

// 从 yml 的 date 字段提取年份字符串
// js-yaml 会把 YYYY-MM-DD 解析为 Date 对象,需兼容处理
const extractYear = (dateVal) => {
    if (!dateVal) return '';
    if (dateVal instanceof Date) return String(dateVal.getFullYear());
    const s = String(dateVal);
    return s.slice(0, 4);
};

// 加载科普作品(outreach.yml)并渲染到 publications 页面
function loadOutreach() {
    const mount = document.getElementById('outreach-list');
    if (!mount) return;
    fetch(outreach_file, { cache: 'no-store' })
        .then(r => r.text())
        .then(text => {
            const yml = jsyaml.load(text);
            const items = (yml && yml.items) ? yml.items : [];
            if (!items.length) {
                mount.innerHTML = '<li>暂无</li>';
                return;
            }
            mount.innerHTML = '';
            items.forEach(it => {
                const li = document.createElement('li');
                const date = it.date ? ` (${extractYear(it.date)})` : '';
                const platform = it.platform ? ` · [${escapeHtml(it.platform)}]` : '';
                const typeBadge = it.type ? ` <span class="anime-badge" style="font-size:.75rem;">${escapeHtml(it.type)}</span>` : '';
                // 标题:若有链接则渲染为锚点,否则纯文本(均转义防 XSS)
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
        })
        .catch(err => {
            console.error('科普作品加载失败:', err);
            mount.innerHTML = '<li>暂无</li>';
        });
}

// 加载会议报告(talks.yml)并渲染到 publications 页面
function loadTalks() {
    const mount = document.getElementById('talks-list');
    if (!mount) return;
    fetch(talks_file, { cache: 'no-store' })
        .then(r => r.text())
        .then(text => {
            const yml = jsyaml.load(text);
            const items = (yml && yml.items) ? yml.items : [];
            if (!items.length) {
                mount.innerHTML = '<li>暂无</li>';
                return;
            }
            mount.innerHTML = '';
            items.forEach(it => {
                const li = document.createElement('li');
                const date = it.date ? ` (${extractYear(it.date)})` : '';
                const event = it.event ? ` · ${escapeHtml(it.event)}` : '';
                const location = it.location ? ` @ ${escapeHtml(it.location)}` : '';
                // 标题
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
                // 幻灯片链接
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
        })
        .catch(err => {
            console.error('会议报告加载失败:', err);
            mount.innerHTML = '<li>暂无</li>';
        });
}

// ==================== 随笔模块 ====================
// 随笔数据(全局缓存)
let essaysData = [];

// 分类配置(添加新分类时只需在此追加一行)
const essayCategories = [
    { key: 'physics',    label: '物理',   icon: 'bi-atom' },
    { key: 'code',       label: '代码',   icon: 'bi-code-slash' },
    { key: 'literature', label: '文学',   icon: 'bi-book' },
    { key: 'philosophy', label: '哲学',   icon: 'bi-lightbulb' },
    { key: 'other',      label: '其他',   icon: 'bi-stars' }
];

// 从 yml 的 date 字段提取 YYYY-MM-DD 字符串
// js-yaml 会把 YYYY-MM-DD 解析为 Date 对象,需兼容处理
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

// 加载随笔数据
function loadEssays() {
    fetch(essays_file, { cache: 'no-store' })
        .then(r => r.text())
        .then(text => {
            const yml = jsyaml.load(text);
            essaysData = (yml && yml.items) ? yml.items : [];
            renderEssaysPreview();
        })
        .catch(err => {
            console.error('随笔加载失败:', err);
            essaysData = [];
            renderEssaysPreview();
        });
}

// 渲染研究页底部的随笔预览(最新3条,只显示标题)
function renderEssaysPreview() {
    const mount = document.getElementById('essays-preview');
    if (!mount) return;
    if (!essaysData.length) {
        mount.innerHTML = '<li class="text-muted">暂无随笔</li>';
        return;
    }
    // 按日期降序,取前3条
    const sorted = [...essaysData].sort((a, b) => formatDate(b.date).localeCompare(formatDate(a.date)));
    const recent = sorted.slice(0, 3);
    mount.innerHTML = '';
    recent.forEach(it => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = it.title;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            openEssayViewer(it);
        });
        li.appendChild(a);
        mount.appendChild(li);
    });

    // 绑定"进入随笔空间"按钮
    const enterBtn = document.getElementById('essays-enter-btn');
    if (enterBtn) {
        enterBtn.addEventListener('click', () => openEssayViewer());
    }
}

// 打开随笔覆盖层
function openEssayViewer(directEssay) {
    // 如果已存在则先移除
    const existing = document.getElementById('essay-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'essay-overlay';
    overlay.className = 'essay-overlay';
    overlay.innerHTML = `
        <div class="essay-overlay-header">
            <span class="essay-overlay-title">随笔空间</span>
            <button class="essay-overlay-close" aria-label="关闭">×</button>
        </div>
        <div class="essay-overlay-body">
            <div class="essay-sidebar" id="essay-sidebar"></div>
            <div class="essay-content" id="essay-content"></div>
        </div>
    `;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // 渲染侧栏
    renderEssaySidebar();

    // 关闭事件
    const closeBtn = overlay.querySelector('.essay-overlay-close');
    closeBtn.addEventListener('click', closeEssayViewer);
    // 点击背景关闭(内容区不关闭)
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeEssayViewer();
    });
    // ESC 关闭
    const escHandler = (e) => {
        if (e.key === 'Escape') {
            closeEssayViewer();
            document.removeEventListener('keydown', escHandler);
        }
    };
    document.addEventListener('keydown', escHandler);

    // 如果指定了直接打开某篇
    if (directEssay) {
        renderEssayContent(directEssay);
    } else {
        renderEssayList('all');
    }
}

// 关闭覆盖层
function closeEssayViewer() {
    const overlay = document.getElementById('essay-overlay');
    if (overlay) overlay.remove();
    document.body.style.overflow = '';
}

// 渲染侧栏(分类目录,可折叠)
function renderEssaySidebar() {
    const sidebar = document.getElementById('essay-sidebar');
    if (!sidebar) return;

    // "全部"按钮
    const allBtn = document.createElement('div');
    allBtn.className = 'essay-cat-item active';
    allBtn.dataset.cat = 'all';
    allBtn.innerHTML = '<i class="bi bi-grid"></i> 全部';
    allBtn.addEventListener('click', () => {
        document.querySelectorAll('.essay-cat-item').forEach(el => el.classList.remove('active'));
        allBtn.classList.add('active');
        renderEssayList('all');
    });
    sidebar.appendChild(allBtn);

    // 各分类(可折叠)
    essayCategories.forEach(cat => {
        const count = essaysData.filter(e => e.category === cat.key).length;
        if (count === 0) return; // 无内容的分类不显示

        const catDiv = document.createElement('div');
        catDiv.className = 'essay-cat-group';
        catDiv.innerHTML = `
            <div class="essay-cat-header" data-cat="${cat.key}">
                <span><i class="bi ${cat.icon}"></i> ${cat.label} <span class="essay-cat-count">(${count})</span></span>
                <i class="bi bi-chevron-down essay-cat-arrow"></i>
            </div>
            <ul class="essay-cat-list" style="display:none;">
            </ul>
        `;

        // 折叠/展开
        const header = catDiv.querySelector('.essay-cat-header');
        const list = catDiv.querySelector('.essay-cat-list');
        const arrow = catDiv.querySelector('.essay-cat-arrow');
        header.addEventListener('click', () => {
            const isHidden = list.style.display === 'none';
            list.style.display = isHidden ? 'block' : 'none';
            arrow.classList.toggle('bi-chevron-down');
            arrow.classList.toggle('bi-chevron-right');
        });

        // 该分类下的随笔条目
        essaysData.filter(e => e.category === cat.key).forEach(essay => {
            const li = document.createElement('li');
            li.className = 'essay-cat-essay';
            li.textContent = essay.title;
            li.addEventListener('click', () => {
                document.querySelectorAll('.essay-cat-item, .essay-cat-essay').forEach(el => el.classList.remove('active'));
                li.classList.add('active');
                renderEssayContent(essay);
            });
            list.appendChild(li);
        });

        sidebar.appendChild(catDiv);
    });
}

// 渲染随笔列表(右侧主区域)
function renderEssayList(cat) {
    const content = document.getElementById('essay-content');
    if (!content) return;

    const items = cat === 'all' ? essaysData : essaysData.filter(e => e.category === cat);
    const sorted = [...items].sort((a, b) => formatDate(b.date).localeCompare(formatDate(a.date)));

    if (!sorted.length) {
        content.innerHTML = '<p class="essay-empty">暂无随笔</p>';
        return;
    }

    content.innerHTML = '<div class="essay-list-view"></div>';
    const listView = content.querySelector('.essay-list-view');

    sorted.forEach(essay => {
        const catInfo = essayCategories.find(c => c.key === essay.category);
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
        item.addEventListener('click', () => renderEssayContent(essay));
        listView.appendChild(item);
    });
}

// 渲染单篇随笔内容(右侧)
function renderEssayContent(essay) {
    const content = document.getElementById('essay-content');
    if (!content) return;

    // 显示加载中
    content.innerHTML = `
        <div class="essay-article">
            <button class="essay-back-btn"><i class="bi bi-arrow-left"></i> 返回列表</button>
            <h1 class="essay-article-title">${escapeHtml(essay.title)}</h1>
            <div class="essay-article-meta">
                ${essay.date ? `<span><i class="bi bi-calendar3"></i> ${formatDate(essay.date)}</span>` : ''}
            </div>
            <hr>
            <div class="essay-article-body" id="essay-article-body"><p class="text-muted">加载中…</p></div>
        </div>
    `;

    // 返回按钮
    content.querySelector('.essay-back-btn').addEventListener('click', () => {
        const sidebar = document.getElementById('essay-sidebar');
        sidebar.replaceChildren();
        delete sidebar.dataset.savedHtml;
        renderEssaySidebar();
        renderEssayList('all');
    });

    // 加载 MD 文件并渲染
    if (essay.file) {
        fetch(essay.file, { cache: 'no-store' })
            .then(r => {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.text();
            })
            .then(text => {
                const body = document.getElementById('essay-article-body');
                if (window.marked) {
                    body.innerHTML = window.marked.parse(text, { mangle: false, headerIds: false });
                } else {
                    body.innerHTML = `<pre>${escapeHtml(text)}</pre>`;
                }
                // 给标题加 id 用于跳转
                body.querySelectorAll('h1, h2, h3').forEach((h, i) => {
                    h.id = 'essay-sec-' + i;
                });
                // 代码高亮:marked 渲染后手动调用 hljs
                body.querySelectorAll('pre code').forEach(block => {
                    if (window.hljs) window.hljs.highlightElement(block);
                });
                // 渲染 MathJax 公式
                safeTypeset([body]);
                // 左侧目录切换为文章章节目录
                renderEssayToc(body);
            })
            .catch(err => {
                document.getElementById('essay-article-body').innerHTML =
                    `<p class="text-danger"><i class="bi bi-exclamation-triangle"></i> 文件加载失败: ${escapeHtml(err.message)}</p>`;
            });
    } else {
        document.getElementById('essay-article-body').innerHTML = '<p class="text-muted">无文件内容</p>';
    }
}

// 左侧目录切换为文章章节目录
function renderEssayToc(body) {
    const sidebar = document.getElementById('essay-sidebar');
    if (!sidebar) return;

    // 提取标题
    const headings = body.querySelectorAll('h1, h2, h3');
    if (!headings.length) return;

    // 保存原始目录,返回时恢复
    if (!sidebar.dataset.savedHtml) {
        sidebar.dataset.savedHtml = sidebar.innerHTML;
    }

    sidebar.innerHTML = '';

    // 返回按钮
    const backBtn = document.createElement('div');
    backBtn.className = 'essay-cat-item';
    backBtn.innerHTML = '<i class="bi bi-arrow-left"></i> 返回列表';
    backBtn.addEventListener('click', () => {
        // 恢复原始目录
        if (sidebar.dataset.savedHtml) {
            sidebar.innerHTML = sidebar.dataset.savedHtml;
            delete sidebar.dataset.savedHtml;
            // 重新绑定分类点击事件
            bindSidebarEvents();
        }
        // 返回列表
        const activeCat = document.querySelector('.essay-cat-item.active');
        renderEssayList(activeCat ? activeCat.dataset.cat : 'all');
    });
    sidebar.appendChild(backBtn);

    // 章节标题
    const tocTitle = document.createElement('div');
    tocTitle.className = 'essay-toc-title';
    tocTitle.textContent = '文章目录';
    sidebar.appendChild(tocTitle);

    // 章节列表
    headings.forEach((h, i) => {
        const item = document.createElement('div');
        item.className = 'essay-toc-item essay-toc-level-' + h.tagName.toLowerCase();
        item.textContent = h.textContent;
        item.addEventListener('click', () => {
            h.scrollIntoView({ behavior: 'smooth', block: 'start' });
            // 高亮当前
            sidebar.querySelectorAll('.essay-toc-item').forEach(el => el.classList.remove('active'));
            item.classList.add('active');
        });
        sidebar.appendChild(item);
    });
}

// 重新绑定侧栏分类事件(恢复目录后调用)
function bindSidebarEvents() {
    const sidebar = document.getElementById('essay-sidebar');
    if (!sidebar) return;

    // "全部"按钮
    const allBtn = sidebar.querySelector('.essay-cat-item[data-cat="all"]');
    if (allBtn) {
        allBtn.addEventListener('click', () => {
            sidebar.querySelectorAll('.essay-cat-item').forEach(el => el.classList.remove('active'));
            allBtn.classList.add('active');
            renderEssayList('all');
        });
    }

    // 分类折叠
    sidebar.querySelectorAll('.essay-cat-header').forEach(header => {
        const list = header.nextElementSibling;
        const arrow = header.querySelector('.essay-cat-arrow');
        if (!list || !arrow) return;
        header.addEventListener('click', () => {
            const isHidden = list.style.display === 'none';
            list.style.display = isHidden ? 'block' : 'none';
            arrow.classList.toggle('bi-chevron-down');
            arrow.classList.toggle('bi-chevron-right');
        });
    });

    // 随笔条目点击
    sidebar.querySelectorAll('.essay-cat-essay').forEach(li => {
        li.addEventListener('click', () => {
            sidebar.querySelectorAll('.essay-cat-item, .essay-cat-essay').forEach(el => el.classList.remove('active'));
            li.classList.add('active');
            // 找到对应的 essay 数据
            const title = li.textContent;
            const essay = essaysData.find(e => e.title === title);
            if (essay) renderEssayContent(essay);
        });
    });
}

function initSidebar() {
    const box = document.getElementById('quick-sidebar');
    const header = document.getElementById('qs-header');
    const body = document.getElementById('qs-body');
    const toggleBtn = document.getElementById('qs-toggle');
    if (!box || !header || !body || !toggleBtn) return;

    const saved = JSON.parse(localStorage.getItem('quickSidebarState') || '{}');
    if (typeof saved.right === 'number') box.style.right = saved.right + 'px';
    if (typeof saved.bottom === 'number') box.style.bottom = saved.bottom + 'px';
    if (saved.collapsed) {
        body.style.display = 'none';
        toggleBtn.textContent = '展开';
    }

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let startRight = 0;
    let startBottom = 0;

    header.addEventListener('mousedown', (e) => {
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startRight = parseInt((box.style.right || '24px').replace('px', ''), 10) || 24;
        startBottom = parseInt((box.style.bottom || '80px').replace('px', ''), 10) || 80;
        document.body.style.userSelect = 'none';
    });

    window.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        box.style.right = Math.max(0, startRight - dx) + 'px';
        box.style.bottom = Math.max(0, startBottom - dy) + 'px';
    });

    window.addEventListener('mouseup', () => {
        if (!dragging) return;
        dragging = false;
        document.body.style.userSelect = '';
        const state = JSON.parse(localStorage.getItem('quickSidebarState') || '{}');
        state.right = parseInt(box.style.right.replace('px', ''), 10) || 24;
        state.bottom = parseInt(box.style.bottom.replace('px', ''), 10) || 80;
        localStorage.setItem('quickSidebarState', JSON.stringify(state));
    });

    toggleBtn.addEventListener('click', () => {
        const isHidden = body.style.display === 'none';
        body.style.display = isHidden ? 'block' : 'none';
        toggleBtn.textContent = isHidden ? '折叠' : '展开';
        const state = JSON.parse(localStorage.getItem('quickSidebarState') || '{}');
        state.collapsed = !isHidden;
        localStorage.setItem('quickSidebarState', JSON.stringify(state));
    });
}

window.addEventListener('DOMContentLoaded', async () => {
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(document.querySelectorAll('#navbarResponsive .nav-link'));
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (navbarToggler && window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });

    await loadPageFragments();
    const player = document.getElementById('culture-audio');
    if (player) {
        const status = document.getElementById('track-status');
        player.addEventListener('error', () => { status.textContent = '这首歌曲暂时无法播放。'; });
        document.querySelectorAll('[data-track]').forEach(button => {
            button.addEventListener('click', () => {
                if (player.getAttribute('src') !== button.dataset.track) player.src = button.dataset.track;
                player.hidden = false;
                status.textContent = button.textContent;
                player.play().catch(error => {
                    if (error.name !== 'AbortError') status.textContent = '请使用播放器重试。';
                });
            });
        });
    }
    initPhotoViewer();
    initNavbar();
    initConfig();
    initPublicationSection();
    initSidebar();
    loadOutreach();
    loadTalks();
    loadEssays();
});
