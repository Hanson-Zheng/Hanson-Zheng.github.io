// Resolve shared assets correctly on root pages and nested project pages.
const siteAssetRoot = new URL('../', document.currentScript.src);

function applySiteCardImage(image, source, sizes) {
    const original = new URL(source, document.baseURI);
    const key = decodeURIComponent(original.pathname.slice(siteAssetRoot.pathname.length));
    const asset = original.origin === siteAssetRoot.origin && original.pathname.startsWith(siteAssetRoot.pathname)
        && typeof cardImageAssets !== 'undefined' ? cardImageAssets[key] : null;
    if (asset) {
        image.sizes = sizes;
        image.srcset = asset.sources.map(item => `${new URL(item.src, siteAssetRoot).href} ${item.width}w`).join(', ');
        image.src = new URL(asset.src, siteAssetRoot).href;
        image.addEventListener('error', () => {
            image.removeAttribute('srcset');
            image.src = original.href;
        }, { once: true });
    } else {
        image.src = original.href;
    }
}

// Shared by Publications and independent project pages. Keep author data as plain names.
function renderSiteAuthors(container, data, highlightNames = [], { showNotes = true } = {}) {
    container.replaceChildren();
    const names = Array.isArray(data.authors) ? data.authors : data.authors ? [data.authors] : [];
    const coFirstAuthors = new Set(Array.isArray(data.coFirstAuthors) ? data.coFirstAuthors : []);
    const correspondingNames = Object.prototype.hasOwnProperty.call(data, 'correspondingAuthors')
        ? (Array.isArray(data.correspondingAuthors) ? data.correspondingAuthors : [])
        : names.slice(-1);
    const correspondingAuthors = new Set(correspondingNames);
    let hasCoFirstAuthor = false;
    let correspondingCount = 0;
    names.forEach((name, index) => {
        if (index) container.append(document.createTextNode(', '));
        const author = document.createElement('span');
        author.className = 'author-name';
        if (highlightNames.includes(name)) {
            const underline = document.createElement('u');
            const bold = document.createElement('b');
            bold.textContent = name;
            underline.append(bold);
            author.append(underline);
        } else {
            author.textContent = name;
        }
        if (coFirstAuthors.has(name)) {
            const marker = document.createElement('sup');
            marker.className = 'author-dagger';
            marker.textContent = '†';
            SiteI18n.attr(marker, 'title', 'authors.coFirst');
            SiteI18n.attr(marker, 'aria-label', 'authors.coFirst');
            author.append(marker);
            hasCoFirstAuthor = true;
        }
        if (correspondingAuthors.has(name)) {
            const marker = document.createElement('sup');
            marker.className = 'author-corresponding';
            marker.textContent = coFirstAuthors.has(name) ? ',*' : '*';
            SiteI18n.attr(marker, 'title', 'authors.corresponding');
            SiteI18n.attr(marker, 'aria-label', 'authors.corresponding');
            author.append(marker);
            correspondingCount += 1;
        }
        container.append(author);
    });
    if (showNotes && hasCoFirstAuthor) {
        const note = document.createElement('span');
        note.className = 'author-contribution-note';
        SiteI18n.text(note, 'authors.equalNote');
        container.append(note);
    }
    if (showNotes && correspondingCount) {
        const note = document.createElement('span');
        note.className = 'author-correspondence-note';
        SiteI18n.text(note, correspondingCount === 1 ? 'authors.correspondingNote' : 'authors.correspondingNotes');
        container.append(note);
    }
}

document.addEventListener('DOMContentLoaded', () => {

    // Visible link labels and their accessible names follow the same content language.
    const newsLinkLabels = new WeakMap();
    function refreshNewsLinkLabel(link, record) {
        link.setAttribute('aria-label', `${record.label.textContent}: ${SiteI18n.value(record.item, 'title')}`);
    }
    window.addEventListener('site:languagechange', () => {
        document.querySelectorAll('.news-links a').forEach(link => {
            const record = newsLinkLabels.get(link);
            if (record) refreshNewsLinkLabel(link, record);
        });
    });

    // Shared geometry lives in config.js; CSS keeps fallbacks for missing data.
    const siteLayout = typeof configData === 'undefined' ? {} : configData.siteLayout ?? {};
    document.documentElement.classList.toggle('hide-desktop-page-titles', siteLayout.showDesktopPageTitles === false);
    const homeLayout = typeof configData === 'undefined' ? {} : configData.homeLayout ?? {};
    const pixels = (value, fallback, minimum = 0) => Number.isFinite(value) && value >= minimum ? value : fallback;
    const containerMax = pixels(siteLayout.containerMaxWidth, 1600, 1);
    const containerMin = Math.min(pixels(siteLayout.containerMinWidth, 1000, 1), containerMax);
    const sideMargin = pixels(siteLayout.fluidSideMargin, 80);
    const railMin = pixels(homeLayout.railMinWidth, 320, 1);
    const geometry = {
        '--site-container-width': `clamp(${containerMin}px, calc(100vw - ${sideMargin * 2}px), ${containerMax}px)`,
        '--content-padding': `${pixels(siteLayout.contentPadding, 20)}px`,
        '--mobile-content-padding': `${pixels(siteLayout.mobileContentPadding, 30)}px`,
        '--home-projects-gap': `${pixels(homeLayout.columnGap, 48)}px`,
        '--home-rail-min-width': `${railMin}px`,
        '--home-rail-max-width': `${Math.max(railMin, pixels(homeLayout.railMaxWidth, 360, 1))}px`,
        '--home-padding-top': `${pixels(homeLayout.paddingTop, 120)}px`,
        '--home-padding-bottom': `${pixels(homeLayout.paddingBottom, 96)}px`,
        '--home-mobile-padding-top': `${pixels(homeLayout.mobilePaddingTop, 40)}px`,
        '--home-mobile-padding-bottom': `${pixels(homeLayout.mobilePaddingBottom, 40)}px`,
        '--home-mobile-film-gap': `${pixels(homeLayout.mobileFilmGap, 28)}px`,
        '--home-name-gap-zh': `${pixels(homeLayout.nameGapZh, 40)}px`,
        '--home-mobile-name-gap-zh': `${pixels(homeLayout.mobileNameGapZh, 28)}px`,
        '--home-education-gap': `${pixels(homeLayout.educationGap, 56)}px`
    };
    Object.entries(geometry).forEach(([name, value]) => document.documentElement.style.setProperty(name, value));

    // Keep the shared site name as the Logo's accessible label and tooltip.
    if (typeof configData !== 'undefined' && configData.siteName) {
        document.querySelectorAll('.navbar .logo').forEach(logo => {
            SiteI18n.attr(logo, 'aria-label', 'nav.logo', { site: configData.siteName });
            SiteI18n.attr(logo, 'title', 'nav.logo', { site: configData.siteName });
        });
    }

    // --- 0.0 Theme Toggle (Light/Dark) ---
    const navLinksContainer = document.querySelector('.nav-links');
    let savedTheme = 'light';
    try { savedTheme = localStorage.getItem('site-theme') || 'light'; } catch { /* Storage can be blocked. */ }

    function applyTheme(theme) {
        const normalizedTheme = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', normalizedTheme);
        try { localStorage.setItem('site-theme', normalizedTheme); } catch { /* Keep the current theme usable. */ }
    }

    applyTheme(savedTheme);

    function setupThemeToggle() {
        if (!navLinksContainer) return;

        const themeToggleItem = document.createElement('li');
        themeToggleItem.className = 'theme-toggle-item';

        const themeToggleBtn = document.createElement('button');
        themeToggleBtn.type = 'button';
        themeToggleBtn.className = 'theme-toggle-btn';

        const updateToggleUi = () => {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            SiteI18n.attr(themeToggleBtn, 'aria-label', isDark ? 'theme.toLight' : 'theme.toDark');
            SiteI18n.attr(themeToggleBtn, 'title', isDark ? 'theme.toLight' : 'theme.toDark');
            themeToggleBtn.innerHTML = isDark
                ? '<i class="fas fa-sun"></i><span data-i18n="theme.light">Light</span>'
                : '<i class="fas fa-moon"></i><span data-i18n="theme.dark">Dark</span>';
        };

        updateToggleUi();

        themeToggleBtn.addEventListener('click', () => {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            applyTheme(isDark ? 'light' : 'dark');
            updateToggleUi();
            if (citationChartInstance) {
                const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim();
                citationChartInstance.data.datasets[0].backgroundColor = accent;
                citationChartInstance.data.datasets[0].borderColor = accent;
                citationChartInstance.update('none');
            }
        });

        themeToggleItem.appendChild(themeToggleBtn);
        navLinksContainer.appendChild(themeToggleItem);
        const menuButton = document.querySelector('.mobile-menu-btn');
        if (menuButton) {
            const actions = document.createElement('div');
            actions.className = 'nav-mobile-actions';
            menuButton.before(actions);
            actions.append(menuButton);
            const compactNavigation = matchMedia('(max-width: 768px)');
            let themeHadFocus = false;
            document.addEventListener('focusin', event => { themeHadFocus = event.target === themeToggleBtn; });
            document.addEventListener('pointerdown', event => {
                if (!themeToggleBtn.contains(event.target)) themeHadFocus = false;
            }, { capture: true });
            const placeThemeButton = () => {
                const focused = themeHadFocus || document.activeElement === themeToggleBtn;
                if (compactNavigation.matches) actions.insertBefore(themeToggleBtn, menuButton);
                else themeToggleItem.append(themeToggleBtn);
                themeToggleItem.hidden = compactNavigation.matches;
                if (focused) themeToggleBtn.focus({ preventScroll: true });
            };
            compactNavigation.addEventListener('change', placeThemeButton);
            placeThemeButton();
        }
    }

    setupThemeToggle();

    // --- 0. Shared Logic (Navbar Active State) ---
    const normalizePage = path => path.replace(/\/index\.html$/, '/');
    const currentPage = normalizePage(window.location.pathname);
    const isProjectDetail = /\/project\/[^/]+\/(?:index\.html)?$/.test(window.location.pathname);
    const navLinks = document.querySelectorAll('.nav-links a');
    
    // Compare full paths so a project's index.html is not mistaken for Home.
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        const linkUrl = new URL(href, window.location.href);
        const isCurrentPage = !linkUrl.hash && linkUrl.origin === window.location.origin
            && normalizePage(linkUrl.pathname) === currentPage;

        if (isCurrentPage || (isProjectDetail && link.dataset.section === 'projects')) {
            link.classList.add('active');
            link.setAttribute('aria-current', isCurrentPage ? 'page' : 'location');
        } else {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
        }

        // Close the mobile menu before following a page or section link.
        link.addEventListener('click', () => {
            navLinksContainer.classList.remove('active');
            document.querySelector('.mobile-menu-btn')?.setAttribute('aria-expanded', 'false');
        });
    });

    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if(mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
             const expanded = navLinksContainer.classList.toggle('active');
             mobileMenuBtn.setAttribute('aria-expanded', String(expanded));
        });
    }


    // Spend the free space beside the logo before reducing actual item spacing.
    const navigationContainer = document.querySelector('.nav-container');
    const navigationLogo = navigationContainer?.querySelector('.logo');
    const desktopNavigation = matchMedia('(min-width: 769px)');
    let navigationFitFrame = 0;
    function fitNavigation() {
        if (!navigationContainer || !navLinksContainer || !navigationLogo) return;
        if (!desktopNavigation.matches) {
            navigationContainer.removeAttribute('data-nav-density');
            navLinksContainer.style.removeProperty('--nav-item-gap');
            return;
        }
        const style = getComputedStyle(navigationContainer);
        const available = navigationContainer.clientWidth - parseFloat(style.paddingLeft)
            - parseFloat(style.paddingRight) - navigationLogo.getBoundingClientRect().width
            - (parseFloat(style.columnGap) || 24);
        const items = [...navLinksContainer.children].filter(item => getComputedStyle(item).display !== 'none');
        const gaps = Math.max(1, items.length - 1);
        let gap = 30;
        for (const density of ['comfortable', 'compact', 'minimal']) {
            navigationContainer.dataset.navDensity = density;
            const itemWidth = items.reduce((sum, item) => sum + item.getBoundingClientRect().width, 0);
            const room = (available - itemWidth) / gaps;
            gap = Math.max(12, Math.min(30, room));
            if (room >= 12) break;
        }
        navLinksContainer.style.setProperty('--nav-item-gap', `${gap}px`);
    }
    function scheduleNavigationFit() {
        if (navigationFitFrame) return;
        navigationFitFrame = requestAnimationFrame(() => {
            navigationFitFrame = 0;
            fitNavigation();
        });
    }
    if (navigationContainer) {
        new ResizeObserver(scheduleNavigationFit).observe(navigationContainer);
        desktopNavigation.addEventListener('change', scheduleNavigationFit);
        window.addEventListener('resize', scheduleNavigationFit, { passive: true });
        window.addEventListener('site:languagechange', scheduleNavigationFit);
        document.querySelector('.theme-toggle-btn')?.addEventListener('click', scheduleNavigationFit);
        document.fonts?.ready.then(scheduleNavigationFit);
        document.fonts?.addEventListener('loadingdone', scheduleNavigationFit);
        scheduleNavigationFit();
    }

    // --- 1. Home Profile & Shared Contact ---
    if (typeof configData !== 'undefined') {
        const nameEl = document.getElementById('profile-name');
        const titleEl = document.getElementById('profile-title');
        const introEl = document.getElementById('profile-intro');
        const linksEl = document.getElementById('social-links');
        const heroImgContainer = document.getElementById('hero-image-container');
        const contactEmailEl = document.getElementById('contact-email');
        const footerTextEl = document.getElementById('footer-text');
        const aboutEl = document.getElementById('profile-about');
        const educationEl = document.getElementById('profile-education');

        // Keep the opening English independently of translated education and site navigation.
        const translateHomeIntro = configData.language?.translateHomeIntro === true;
        const introSource = translateHomeIntro ? configData
            : Object.fromEntries(Object.entries(configData).filter(([key]) => !key.endsWith('Zh')));

        const profileField = (tag, className, source, field, options = {}) => {
            const node = document.createElement(tag);
            if (className) node.className = className;
            return SiteI18n.content(node, source, field, options);
        };

        // Keep the greeting's line breaks separate from the name and its blue highlight.
        if (nameEl) {
            const greeting = document.createElement('span');
            greeting.className = 'hero-greeting';
            const welcome = profileField('span', 'hero-welcome', introSource, 'introduction');
            const name = document.createElement('span');
            name.className = 'hero-name';
            const ending = document.createElement('span');
            name.append(profileField('span', 'highlight', introSource, 'name'), ending);
            nameEl.replaceChildren(greeting, welcome, document.createTextNode(' '), name);
            const greetingData = {
                greeting: typeof configData.greeting === 'string' ? configData.greeting : 'Hello,|this is',
                greetingZh: introSource.greetingZh
            };
            const originalPageTitle = document.title;
            const updateGreeting = () => {
                const chinese = translateHomeIntro && SiteI18n.language === 'zh-CN';
                document.title = chinese ? `${SiteI18n.value(introSource, 'name')} | ${SiteI18n.t('nav.home')}` : originalPageTitle;
                nameEl.dataset.profileLanguage = chinese ? 'zh-CN' : 'en';
                nameEl.lang = chinese ? 'zh-CN' : 'en';
                welcome.hidden = !chinese;
                if (!chinese) welcome.replaceChildren();
                if (introEl) introEl.hidden = chinese;
                greeting.lang = chinese && typeof greetingData.greetingZh === 'string' && greetingData.greetingZh.trim() ? 'zh-CN' : 'en';
                greeting.replaceChildren();
                SiteI18n.value(greetingData, 'greeting').split('|').forEach((part, index) => {
                    if (index) {
                        const lineBreak = document.createElement('br');
                        lineBreak.className = 'hero-desktop-break';
                        greeting.append(lineBreak, document.createTextNode(' '));
                    }
                    greeting.append(document.createTextNode(part.trim()));
                });
                ending.textContent = chinese ? '' : '.';
            };
            updateGreeting();
            window.addEventListener('site:languagechange', updateGreeting);
        }
        if (titleEl) {
            // Pipes keep the desktop separator and the existing mobile two-line layout.
            const updateTitle = () => {
                const chinese = translateHomeIntro && SiteI18n.language === 'zh-CN';
                titleEl.lang = chinese && typeof configData.titleZh === 'string' && configData.titleZh.trim() ? 'zh-CN' : 'en';
                const parts = SiteI18n.value(introSource, 'title').split('|').map(part => part.trim()).filter(Boolean);
                titleEl.replaceChildren();
                parts.forEach((part, index) => {
                    const segment = document.createElement('span');
                    segment.className = 'profile-title-part';
                    segment.textContent = part;
                    if (index) {
                        const separator = document.createElement('span');
                        separator.className = 'profile-title-separator';
                        separator.textContent = chinese ? ' \u00B7 ' : ' | ';
                        segment.prepend(separator);
                    }
                    titleEl.append(segment);
                });
            };
            updateTitle();
            window.addEventListener('site:languagechange', updateTitle);
        }
        if (introEl) SiteI18n.content(introEl, introSource, 'introduction');

        if (aboutEl) {
            const asParagraphs = value => Array.isArray(value) ? value : value ? [value] : [];
            const source = { paragraphs: asParagraphs(introSource.aboutMe), paragraphsZh: asParagraphs(introSource.aboutMeZh) };
            const count = Math.max(source.paragraphs.length, source.paragraphsZh.length);
            aboutEl.replaceChildren(...Array.from({ length: count }, (_, index) => profileField('p', '', source, 'paragraphs', { index, hideEmpty: true })));
        }

        // Each education field keeps its English source beside an optional Chinese version.
        if (educationEl && Array.isArray(configData.education)) {
            educationEl.replaceChildren(...configData.education.map(item => {
                const row = document.createElement('li');
                row.className = 'education-item';
                const details = document.createElement('div');
                details.className = 'education-details';
                const degree = document.createElement('div');
                degree.className = 'education-degree';
                degree.append(profileField('span', 'education-degree-text', item, 'degree'));
                if (item.thesis) {
                    const thesis = document.createElement('a');
                    thesis.className = 'education-thesis';
                    thesis.href = item.thesis;
                    thesis.target = '_blank';
                    thesis.rel = 'noopener noreferrer';
                    const icon = document.createElement('i');
                    icon.className = 'fas fa-link';
                    icon.setAttribute('aria-hidden', 'true');
                    const label = document.createElement('span');
                    SiteI18n.text(label, 'common.thesis');
                    thesis.append(icon, document.createTextNode(' '), label);
                    degree.append(document.createTextNode(' '), thesis);
                }
                details.append(degree, profileField('div', 'education-institution', item, 'institution'));
                row.append(profileField('div', 'education-year', item, 'year'), details);
                return row;
            }));
        }

        // Contact
        if (contactEmailEl) {
            contactEmailEl.textContent = configData.email;
            contactEmailEl.href = `mailto:${configData.email}`;
        }
        
        // Footer
        if (footerTextEl) {
            footerTextEl.textContent = `© ${configData.copyrightYear} ${configData.name}. Hosted on GitHub Pages.`;
            footerTextEl.lang = 'en';
        }

        // Social Links
        if (linksEl && configData.socialLinks) {
            linksEl.replaceChildren(...configData.socialLinks.map(link => {
                const anchor = document.createElement('a');
                anchor.href = link.url;
                anchor.target = '_blank';
                anchor.rel = 'noopener noreferrer';
                const label = { label: link.label || link.url, labelZh: link.labelZh };
                SiteI18n.content(anchor, label, 'label', { attribute: 'title' });
                SiteI18n.content(anchor, label, 'label', { attribute: 'aria-label' });
                const icon = document.createElement('i');
                icon.className = link.icon;
                icon.setAttribute('aria-hidden', 'true');
                anchor.append(icon);
                return anchor;
            }));
        }

        // Avatar logic
        if (heroImgContainer) {
            if (configData.avatar && configData.avatar.trim() !== "") {
                heroImgContainer.innerHTML = `<img src="${configData.avatar}" alt="${configData.name}" class="hero-image-img" onerror="this.style.display='none'">`;
            } else {
                const initial = configData.name ? configData.name.charAt(0) : "H";
                heroImgContainer.innerHTML = `<div class="avatar-placeholder">${initial}</div>`;
            }
        }
    }


    // --- 2. Publications Rendering (publications.html) ---
    const pubListContainer = document.getElementById('pub-list');
    const yearFiltersContainer = document.getElementById('year-filters');
    let citationChartInstance = null;

    if (pubListContainer && typeof publicationsData !== 'undefined') {
        initPublications(publicationsData);
    } else if (pubListContainer) {
         pubListContainer.replaceChildren(SiteI18n.element('p', '', 'publications.loadError'));
    }

    function initPublications(data) {
        const sortedData = [...data].sort((a, b) => {
            const dateDifference = getPublicationSortDate(b) - getPublicationSortDate(a);
            if (dateDifference) return dateDifference;
            const aTitle = String(a.title || '');
            const bTitle = String(b.title || '');
            return aTitle < bTitle ? -1 : aTitle > bTitle ? 1 : 0;
        });
        renderPublications(sortedData);
        loadCitationChart(sortedData);
        if(yearFiltersContainer) { // Only if sidebar exists
            generateYearBookmarks(sortedData);
            setupScrollSpy();
        }
        setupPublicationSearch(sortedData);
    }

    function getPublicationSortDate(pub) {
        const value = String(pub.publicationDate ?? '').trim();
        if (/^[0-9]{8}$/.test(value)) {
            const year = Number(value.slice(0, 4));
            const month = Number(value.slice(4, 6));
            const day = Number(value.slice(6, 8));
            const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
            const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
            if (year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1]) {
                return Number(value);
            }
        }
        return (Number(pub.year) || 0) * 10000;
    }

    function getPublicationYear(pub) {
        // Use the date's year when provided, so year groups retain chronological order.
        return Math.floor(getPublicationSortDate(pub) / 10000);
    }

    function getPublicationVenue(pub) {
        const year = pub.year || '';
        const venue = [pub.venue, year].filter(Boolean).join(', ');
        if (!pub.venueZh?.trim()) return { venue };

        const conference = /^(inproceedings|conference)$/i.test(pub.type);
        const abbreviation = (pub.venueAbbr || pub.venueShort || '').replaceAll(' ', '\u00a0');
        const tag = [abbreviation, conference && year].filter(Boolean).join('\u00a0');
        const name = pub.venueZh + (tag ? `（${tag}）` : '');
        return { venue, venueZh: !conference && year ? `${name}，${year} 年` : name };
    }

    function renderPublications(pubs) {
        pubListContainer.innerHTML = '';
        
        const pubsByYear = pubs.reduce((acc, pub) => {
            const year = getPublicationYear(pub);
            acc[year] = acc[year] || [];
            acc[year].push(pub);
            return acc;
        }, {});

        const years = Object.keys(pubsByYear).sort((a, b) => b - a);

        if (years.length === 0) {
            pubListContainer.replaceChildren(SiteI18n.element('p', '', 'publications.none'));
        }

        years.forEach(year => {
            const yearGroup = document.createElement('div');
            yearGroup.className = 'pub-year-group';
            yearGroup.id = `year-${year}`;

            const yearHeader = document.createElement('h3');
            yearHeader.className = 'pub-year-header';
            yearHeader.textContent = year;
            yearGroup.appendChild(yearHeader);

            pubsByYear[year].forEach(pub => {
                const pubItem = document.createElement('div');
                pubItem.className = 'pub-item';
                pubItem.dataset.publicationId = pub.id || '';
                const hasCitation = Object.prototype.hasOwnProperty.call(pub, 'citations');
                const citationCount = Number.isFinite(Number(pub.citations)) ? Number(pub.citations) : 0;
                
                let linksHtml = '';
                if (pub.links) {
                    if (pub.links.code) linksHtml += `<a href="${pub.links.code}" target="_blank" class="pub-link"><i class="fab fa-github"></i> Code</a>`;
                    if (pub.links.doi) linksHtml += `<a href="${pub.links.doi}" target="_blank" rel="noopener noreferrer" class="pub-link pub-link--doi">DOI <span aria-hidden="true">↗</span></a>`;
                }
                const projectUrl = typeof pub.links?.project === 'string' ? pub.links.project.trim() : '';
                let projectLink = '';
                if (projectUrl) {
                    const link = document.createElement('a');
                    link.className = 'pub-link pub-link--project';
                    link.href = projectUrl;
                    SiteI18n.text(link, 'common.projectPage');
                    projectLink = link.outerHTML;
                }

                pubItem.innerHTML = `
                    <div class="pub-title"><span class="pub-title-text"></span> <span class="tag-badge">${pub.type}</span></div>
                    <div class="pub-authors" lang="en"></div>
                    <div class="pub-venue"></div>
                    <div class="pub-abstract" id="abstract-${pub.id}" hidden></div>
                    <div class="pub-links">
                        <div class="pub-links-left">
                            ${linksHtml}
                            <button type="button" class="pub-link pub-link--abstract toggle-abstract" aria-expanded="false" aria-controls="abstract-${pub.id}" data-i18n="common.abstract">Abstract</button>
                            ${projectLink}
                        </div>
                        ${hasCitation ? `<span class="pub-citations"><i class="fas fa-quote-right"></i> <span data-i18n="publications.cited" data-i18n-params='{"count":${citationCount}}'>Cited by ${citationCount}</span></span>` : ''}
                    </div>
                `;
                SiteI18n.content(pubItem.querySelector('.pub-title-text'), pub, 'title');
                SiteI18n.content(pubItem.querySelector('.pub-venue'), getPublicationVenue(pub), 'venue');
                SiteI18n.content(pubItem.querySelector('.pub-abstract'), pub, 'abstract');
                renderSiteAuthors(pubItem.querySelector('.pub-authors'), pub,
                    ["Hanson Zheng", "Zheng Yumin", "Yumin Zheng"], { showNotes: false });
                const abstractButton = pubItem.querySelector('.toggle-abstract');
                abstractButton.addEventListener('click', () => {
                    const abstract = pubItem.querySelector('.pub-abstract');
                    abstract.hidden = !abstract.hidden;
                    abstractButton.setAttribute('aria-expanded', String(!abstract.hidden));
                    const excerpt = pubItem.querySelector('.pub-search-excerpt');
                    if (excerpt?.dataset.match === 'abstract') excerpt.hidden = !abstract.hidden;
                });
                yearGroup.appendChild(pubItem);
            });

            pubListContainer.appendChild(yearGroup);
        });

        renderPeerReview();

        const citationSection = document.createElement('section');
        citationSection.id = 'citation-metrics';
        citationSection.className = 'citation-card';
        SiteI18n.attr(citationSection, 'aria-label', 'publications.metrics');
        citationSection.innerHTML = `
            <div class="citation-card-header">
                <h3 data-i18n="publications.metrics">Citation Metrics</h3>
                <p id="citation-summary" data-i18n="publications.chartIntro">Add citation data to publication entries to visualize yearly citations.</p>
            </div>
            <div class="citation-chart-wrap">
                <canvas id="citation-chart" aria-label="Yearly citation bar chart" data-i18n-aria-label="publications.chart" role="img"></canvas>
            </div>
            <div class="citation-card-footer">
                <span id="citation-updated-on">Updated on ${getCitationUpdateStamp()}</span>
            </div>
        `;
        SiteI18n.text(citationSection.querySelector('#citation-updated-on'), 'publications.updated', { date: getCitationUpdateStamp() });
        pubListContainer.appendChild(citationSection);
    }

    function renderPeerReview() {
        const source = typeof reviewingData === 'undefined' ? {} : reviewingData;
        const groups = ['journals', 'conferences'].map(key => ({
            key,
            entries: (Array.isArray(source?.[key]) ? source[key] : []).filter(entry =>
                typeof entry?.abbreviation === 'string' && entry.abbreviation.trim()
                && typeof entry.name === 'string' && entry.name.trim())
        })).filter(group => group.entries.length);
        if (!groups.length) return;

        const section = document.createElement('section');
        section.id = 'peer-review';
        section.className = 'reviewing-card';
        const title = SiteI18n.element('h3', '', 'publications.peerReview');
        title.id = 'peer-review-title';
        section.setAttribute('aria-labelledby', title.id);
        const grid = document.createElement('div');
        grid.className = 'reviewing-groups';
        groups.forEach(group => {
            const column = document.createElement('section');
            column.className = 'reviewing-group';
            const heading = SiteI18n.element('h4', '', group.key === 'journals'
                ? 'publications.reviewJournals' : 'publications.reviewConferences');
            heading.id = `reviewing-${group.key}`;
            column.setAttribute('aria-labelledby', heading.id);
            const list = document.createElement('ul');
            group.entries.forEach((entry, index) => {
                const item = document.createElement('li');
                item.className = 'reviewing-venue';
                const abbreviation = document.createElement('button');
                abbreviation.type = 'button';
                abbreviation.className = 'reviewing-abbreviation';
                abbreviation.textContent = entry.abbreviation;
                abbreviation.lang = 'en';
                const name = document.createElement('span');
                name.className = 'reviewing-name';
                name.id = `reviewing-name-${group.key}-${index}`;
                name.setAttribute('role', 'tooltip');
                name.hidden = true;
                abbreviation.setAttribute('aria-describedby', name.id);
                abbreviation.setAttribute('aria-controls', name.id);
                abbreviation.setAttribute('aria-expanded', 'false');
                SiteI18n.content(name, entry, 'name');
                item.append(abbreviation, name);
                list.appendChild(item);
            });
            column.append(heading, list);
            grid.appendChild(column);
        });
        section.append(title, grid);
        setupReviewBadges(section);
        pubListContainer.appendChild(section);
    }

    function setupReviewBadges(section) {
        let openButton = null;
        let pinned = false;

        function closeName() {
            if (!openButton) return;
            openButton.nextElementSibling.hidden = true;
            openButton.setAttribute('aria-expanded', 'false');
            openButton = null;
            pinned = false;
        }

        function showName(button) {
            if (openButton !== button) closeName();
            openButton = button;
            const name = button.nextElementSibling;
            name.hidden = false;
            button.setAttribute('aria-expanded', 'true');

            const badge = button.getBoundingClientRect();
            const bounds = section.getBoundingClientRect();
            const label = name.getBoundingClientRect();
            const left = Math.max(bounds.left + 6, Math.min(
                badge.left + (badge.width - label.width) / 2, bounds.right - label.width - 6
            ));
            name.style.left = (left - badge.left) + 'px';
            name.toggleAttribute('data-above', badge.bottom + label.height + 8 > window.innerHeight);
        }

        section.querySelectorAll('.reviewing-venue').forEach(item => {
            const button = item.querySelector('button');
            item.addEventListener('pointerenter', event => {
                if (event.pointerType === 'mouse') showName(button);
            });
            item.addEventListener('pointerleave', event => {
                if (event.pointerType === 'mouse' && openButton === button && !pinned) closeName();
            });
            button.addEventListener('focus', () => showName(button));
            button.addEventListener('blur', () => { if (openButton === button) closeName(); });
            button.addEventListener('click', event => {
                if (event.pointerType === 'mouse') return showName(button);
                if (openButton === button && pinned) return closeName();
                showName(button);
                pinned = true;
            });
        });

        document.addEventListener('pointerdown', event => {
            if (openButton && !openButton.parentElement.contains(event.target)) closeName();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && openButton) closeName();
        });
        document.getElementById('publication-search')?.addEventListener('input', closeName);
        window.addEventListener('resize', () => { if (openButton) showName(openButton); });
        window.addEventListener('site:languagechange', closeName);
    }

    function setupPublicationSearch(pubs) {
        const input = document.getElementById('publication-search');
        const form = input?.closest('form');
        if (!form) return;

        const clearButton = document.getElementById('publication-search-clear');
        const status = document.getElementById('publication-search-status');
        const emptyState = document.getElementById('publication-search-empty');
        const yearNavigation = document.getElementById('publication-years');
        const citationSection = document.getElementById('citation-metrics');
        const reviewingSection = document.getElementById('peer-review');
        const pubContent = pubListContainer.closest('.pub-content');
        const items = [...pubListContainer.querySelectorAll('.pub-item')];
        const entries = pubs.map((pub, index) => {
            const item = items[index];
            const abstract = item.querySelector('.pub-abstract');
            const excerpt = document.createElement('p');
            excerpt.className = 'pub-search-excerpt';
            excerpt.hidden = true;
            const label = document.createElement('span');
            label.className = 'pub-search-excerpt-label';
            SiteI18n.text(label, 'common.abstract');
            const text = document.createElement('span');
            excerpt.append(label, text);
            abstract.before(excerpt);
            const venue = getPublicationVenue(pub);
            const versions = {
                en: { title: pub.title, venue: venue.venue, abstract: pub.abstract },
                'zh-CN': { title: pub.titleZh, venue: venue.venueZh, abstract: pub.abstractZh }
            };
            const searchText = [...pub.authors, ...Object.values(versions).flatMap(Object.values)]
                .filter(Boolean).join(' ').toLowerCase();
            return { pub, item, abstract, excerpt, excerptLabel: label, excerptText: text, versions, searchText };
        });
        let timer;
        let composing = false;

        function applySearch(scrollToResults = true) {
            const terms = [...new Set(input.value.trim().toLowerCase().split(/\s+/u).filter(Boolean))];
            const searching = terms.length > 0;
            const matches = [];
            entries.forEach(entry => {
                entry.item.querySelectorAll('mark.pub-search-match').forEach(mark => mark.replaceWith(document.createTextNode(mark.textContent)));
                entry.item.normalize();
                const matched = terms.every(term => entry.searchText.includes(term));
                entry.item.hidden = !matched;
                entry.excerpt.hidden = true;
                delete entry.excerpt.dataset.match;
                if (!matched) return;
                matches.push(entry.pub);
                if (!searching) return;

                const visibleMetadata = [...entry.item.querySelectorAll('.pub-title-text, .pub-authors, .pub-venue')]
                    .map(node => node.textContent).join(' ').toLowerCase();
                const missingTerms = terms.filter(term => !visibleMetadata.includes(term));
                if (missingTerms.length) {
                    // Show the text that actually matched, even when the reader searches in the other language.
                    const otherLang = SiteI18n.language === 'en' ? 'zh-CN' : 'en';
                    const other = entry.versions[otherLang];
                    const sources = [
                        { text: entry.abstract.textContent, lang: entry.abstract.lang, field: 'abstract' },
                        { text: other.title, lang: otherLang, field: 'title' },
                        { text: other.venue, lang: otherLang, field: 'venue' },
                        { text: other.abstract, lang: otherLang, field: 'abstract' }
                    ];
                    for (const source of sources) {
                        const excerpt = getPublicationExcerpt(source.text, missingTerms, source.lang);
                        if (!excerpt) continue;
                        const isAbstract = source.field === 'abstract';
                        const currentAbstract = isAbstract && source.lang === entry.abstract.lang;
                        entry.excerptLabel.hidden = !isAbstract;
                        entry.excerptText.lang = source.lang;
                        entry.excerptText.textContent = excerpt;
                        entry.excerpt.dataset.match = currentAbstract ? 'abstract' : 'translation';
                        entry.excerpt.hidden = currentAbstract && !entry.abstract.hidden;
                        highlightPublicationMatches(entry.excerptText, terms);
                        break;
                    }
                }
                entry.item.querySelectorAll('.pub-title, .pub-authors, .pub-venue, .pub-abstract').forEach(element => highlightPublicationMatches(element, terms));
            });
            pubListContainer.querySelectorAll('.pub-year-group').forEach(group => {
                group.hidden = ![...group.querySelectorAll('.pub-item')].some(item => !item.hidden);
            });
            if (citationSection) citationSection.hidden = searching;
            if (reviewingSection) reviewingSection.hidden = searching;
            clearButton.hidden = input.value.length === 0;
            status.hidden = !searching;
            SiteI18n.text(status, 'publications.results', { count: matches.length, total: pubs.length });
            emptyState.hidden = !searching || matches.length > 0;
            yearNavigation.hidden = matches.length === 0;
            generateYearBookmarks(matches, { includeCitation: !searching, includeReviewing: !searching, showCounts: searching });

            // A sticky desktop search may be used far down the page. Bring results into view.
            // Mobile keeps the field in place while the on-screen keyboard is open.
            if (scrollToResults && matchMedia('(min-width: 769px)').matches && pubContent.getBoundingClientRect().top < 80) {
                window.scrollTo({ top: Math.max(0, pubContent.getBoundingClientRect().top + window.scrollY - 100), behavior: 'instant' });
            }
        }

        function scheduleSearch() {
            clearTimeout(timer);
            if (!composing) timer = setTimeout(applySearch, 120);
        }
        function clearSearch() {
            clearTimeout(timer);
            input.value = '';
            applySearch();
            input.focus({ preventScroll: true });
        }
        input.addEventListener('input', scheduleSearch);
        input.addEventListener('search', scheduleSearch);
        input.addEventListener('compositionstart', () => { composing = true; clearTimeout(timer); });
        input.addEventListener('compositionend', () => { composing = false; scheduleSearch(); });
        input.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !event.isComposing) { event.preventDefault(); clearSearch(); }
        });
        form.addEventListener('submit', event => {
            event.preventDefault();
            clearTimeout(timer);
            if (!composing) {
                applySearch();
                if (matchMedia('(max-width: 768px)').matches) input.blur();
            }
        });
        clearButton.addEventListener('click', clearSearch);
        emptyState.querySelector('button').addEventListener('click', clearSearch);
        form.hidden = false;
        if (input.value) applySearch();
        window.addEventListener('site:languagechange', () => {
            if (input.value) applySearch(false);
        });
    }

    function getPublicationExcerpt(text, terms, lang) {
        if (!text) return '';
        const lower = text.toLowerCase();
        const first = terms.map(term => ({ at: lower.indexOf(term), length: term.length }))
            .filter(hit => hit.at >= 0).sort((a, b) => a.at - b.at)[0];
        if (!first) return '';

        const chinese = lang === 'zh-CN';
        let start = Math.max(0, first.at - (chinese ? 18 : 48));
        if (start && !chinese) start = text.lastIndexOf(' ', start) + 1;
        const matchEnd = first.at + first.length;
        let end = Math.min(text.length, Math.max(matchEnd, start + (chinese ? 85 : 220)));
        if (!chinese && end < text.length) {
            const space = text.lastIndexOf(' ', end);
            if (space >= matchEnd) end = space;
        }
        return `${start ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`;
    }

    function highlightPublicationMatches(element, terms) {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(node => {
            const text = node.textContent;
            const lowerText = text.toLowerCase();
            const fragment = document.createDocumentFragment();
            let cursor = 0;
            while (cursor < text.length) {
                let next = text.length;
                let length = 0;
                terms.forEach(term => {
                    const index = lowerText.indexOf(term, cursor);
                    if (index >= 0 && (index < next || (index === next && term.length > length))) {
                        next = index;
                        length = term.length;
                    }
                });
                if (!length) break;
                fragment.append(document.createTextNode(text.slice(cursor, next)));
                const mark = document.createElement('mark');
                mark.className = 'pub-search-match';
                mark.textContent = text.slice(next, next + length);
                fragment.append(mark);
                cursor = next + length;
            }
            if (cursor > 0) {
                fragment.append(document.createTextNode(text.slice(cursor)));
                node.replaceWith(fragment);
            }
        });
    }

    function getCitationUpdateStamp() {
        if (typeof publicationsUpdatedOn !== 'undefined' && publicationsUpdatedOn) {
            return publicationsUpdatedOn;
        }

        return 'Unknown';
    }

    function loadCitationChart(pubs) {
        if (!document.getElementById('citation-chart')) return;
        if (typeof Chart !== 'undefined') {
            renderCitationChart(pubs);
            return;
        }
        // The paper list and search are ready before the optional chart library arrives.
        const script = document.createElement('script');
        script.src = new URL('assets/vendor/chartjs/4.6.1/chart.umd.min.js', siteAssetRoot).href;
        script.async = true;
        script.addEventListener('load', () => renderCitationChart(pubs), { once: true });
        script.addEventListener('error', () => {
            const summary = document.getElementById('citation-summary');
            if (summary) SiteI18n.text(summary, 'publications.chartUnavailable');
        }, { once: true });
        document.head.append(script);
    }

    function renderCitationChart(pubs) {
        const citationChartCanvas = document.getElementById('citation-chart');
        const citationSummary = document.getElementById('citation-summary');
        if (!citationChartCanvas) return;

        const citationsByYear = {};
        let totalCitations = 0;

        pubs.forEach(pub => {
            if (pub.citationsByYear && typeof pub.citationsByYear === 'object') {
                Object.entries(pub.citationsByYear).forEach(([year, count]) => {
                    const y = String(year);
                    const c = Number(count) || 0;
                    citationsByYear[y] = (citationsByYear[y] || 0) + c;
                    totalCitations += c;
                });
            } else if (Number.isFinite(Number(pub.citations)) && pub.year) {
                const y = String(pub.year);
                const c = Number(pub.citations) || 0;
                citationsByYear[y] = (citationsByYear[y] || 0) + c;
                totalCitations += c;
            }
        });

        const years = Object.keys(citationsByYear).sort((a, b) => Number(a) - Number(b));
        const values = years.map(year => citationsByYear[year]);

        if (citationChartInstance) {
            citationChartInstance.destroy();
            citationChartInstance = null;
        }

        if (years.length === 0) {
            if (citationSummary) {
                SiteI18n.text(citationSummary, 'publications.noCitations');
            }
            return;
        }

        if (citationSummary) {
            SiteI18n.text(citationSummary, 'publications.totalCitations', { count: totalCitations });
        }

        if (typeof Chart === 'undefined') {
            if (citationSummary) {
                SiteI18n.text(citationSummary, 'publications.chartFailed', { count: totalCitations });
            }
            return;
        }

        citationChartInstance = new Chart(citationChartCanvas, {
            type: 'bar',
            data: {
                labels: years,
                datasets: [{
                    label: SiteI18n.t('publications.citations'),
                    data: values,
                    backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim(),
                    borderColor: getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim(),
                    borderWidth: 1,
                    borderRadius: 6,
                    maxBarThickness: 36
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { display: false }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: { precision: 0 }
                    }
                }
            }
        });
    }

    window.addEventListener('site:languagechange', () => {
        if (citationChartInstance) {
            citationChartInstance.data.datasets[0].label = SiteI18n.t('publications.citations');
            citationChartInstance.update('none');
        }
    });

    function generateYearBookmarks(pubs, { includeCitation = true, includeReviewing = true, showCounts = false } = {}) {
        if (!yearFiltersContainer) return;
        yearFiltersContainer.innerHTML = '';
        const years = [...new Set(pubs.map(getPublicationYear))].sort((a, b) => b - a);

        function addBookmark(label, targetId, year, count) {
            const li = document.createElement('li');
            li.dataset.year = year;
            const link = document.createElement('a');
            link.href = `#${targetId}`;
            if (year === 'citation-metrics') SiteI18n.text(link, 'publications.metrics');
            else if (year === 'peer-review') SiteI18n.text(link, 'publications.peerReview');
            else link.textContent = label;
            if (showCounts && count) {
                const countLabel = document.createElement('span');
                countLabel.className = 'pub-year-count';
                countLabel.textContent = count;
                SiteI18n.attr(countLabel, 'aria-label', 'publications.count', { count });
                link.appendChild(countLabel);
            }
            link.addEventListener('click', event => {
                event.preventDefault();
                const target = document.getElementById(targetId);
                if (target) {
                    const offsetPosition = target.getBoundingClientRect().top + window.scrollY - 90;
                    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
                    window.scrollTo({ top: offsetPosition, behavior: reduceMotion ? 'instant' : 'smooth' });
                }
            });
            li.appendChild(link);
            yearFiltersContainer.appendChild(li);
        }
        years.forEach(year => addBookmark(String(year), `year-${year}`, year, pubs.filter(pub => getPublicationYear(pub) === year).length));
        if (includeReviewing && document.getElementById('peer-review')) addBookmark('Peer Review', 'peer-review', 'peer-review');
        if (includeCitation && document.getElementById('citation-metrics')) addBookmark('Citation Metrics', 'citation-metrics', 'citation-metrics');
        updatePublicationBookmarks();
    }

    function updatePublicationBookmarks() {
        if (!yearFiltersContainer) return;
        const sections = [...pubListContainer.querySelectorAll('.pub-year-group, #peer-review, #citation-metrics')].filter(section => !section.hidden);
        let current = sections[0]?.id || '';
        sections.forEach(section => {
            if (section.getBoundingClientRect().top <= 150) current = section.id;
        });
        const currentYear = current.startsWith('year-') ? current.slice(5) : current;
        yearFiltersContainer.querySelectorAll('li').forEach(li => {
            const active = li.dataset.year === currentYear;
            li.classList.toggle('active', active);
            const link = li.querySelector('a');
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }

    function setupScrollSpy() {
        let pending = false;
        window.addEventListener('scroll', () => {
            if (pending) return;
            pending = true;
            requestAnimationFrame(() => { pending = false; updatePublicationBookmarks(); });
        }, { passive: true });
    }


    // --- 3. News/Highlights/Life Rendering (Generic System) ---
    
    const highlightEntries = new WeakMap();

    // Initialize Highlights Section
    setupFilterableGrid('highlights-list', 'highlights-filter', (typeof highlightsData !== 'undefined' ? highlightsData : []));
    
    // Initialize Life Section
    setupFilterableGrid('life-list', 'life-filter', (typeof lifeData !== 'undefined' ? lifeData : []));

    function setupFilterableGrid(containerId, filterId, dataItems) {
        const container = document.getElementById(containerId);
        const filterContainer = document.getElementById(filterId);
        const isHighlightsPage = containerId === 'highlights-list';

        if (!container) return; // This page doesn't have this grid

        if (isHighlightsPage) {
            container.classList.remove('highlights-grid');
            container.classList.add('highlights-sections');
            setupHighlightsView(container);
        }

        if (!dataItems || dataItems.length === 0) {
            const lifeEmpty = containerId === 'life-list' ? container.querySelector('[data-life-empty]') : null;
            if (lifeEmpty) {
                if (filterContainer) filterContainer.hidden = true;
                const motionToggle = lifeEmpty.querySelector('[data-life-motion]');
                if (motionToggle) {
                    motionToggle.addEventListener('click', () => {
                        const paused = motionToggle.getAttribute('aria-pressed') !== 'true';
                        lifeEmpty.dataset.paused = String(paused);
                        motionToggle.setAttribute('aria-pressed', String(paused));
                        const key = paused ? 'life.play' : 'life.pause';
                        SiteI18n.attr(motionToggle, 'aria-label', key);
                        SiteI18n.attr(motionToggle, 'title', key);
                    });
                    motionToggle.hidden = false;
                    lifeEmpty.dataset.motionReady = '';
                }
            } else {
                container.replaceChildren(SiteI18n.element('p', '', 'common.noContent'));
            }
            return;
        }

        // Initial Render
        if (isHighlightsPage) {
            renderHighlightsByYear(container, dataItems);
        } else {
            renderGridItems(container, dataItems);
        }

        // Generate Filters if filter container exists
        if (filterContainer) {
            filterContainer.innerHTML = '';
            // Extract years from YYYY-MM-DD
            const years = [...new Set(dataItems.map(item => item.date.substring(0, 4)))].sort().reverse();
            
            // "All" button
            const allBtn = document.createElement('button');
            allBtn.className = 'filter-btn active';
            SiteI18n.text(allBtn, 'common.all');
            allBtn.onclick = () => {
                setActiveBtn(filterContainer, allBtn);
                if (isHighlightsPage) {
                    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
                } else {
                    renderGridItems(container, dataItems);
                }
            };
            filterContainer.appendChild(allBtn);

            // Year buttons
            years.forEach(year => {
                const btn = document.createElement('button');
                btn.className = 'filter-btn';
                btn.textContent = year;
                btn.onclick = () => {
                    setActiveBtn(filterContainer, btn);
                    if (isHighlightsPage) {
                        // Keep the existing sections, view and expanded entries.
                        const yearSection = document.getElementById(`highlights-year-${year}`);
                        if (yearSection) {
                            const headerOffset = 90;
                            const elementPosition = yearSection.getBoundingClientRect().top;
                            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                            window.scrollTo({ top: offsetPosition, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
                        }
                    } else {
                        const filtered = dataItems.filter(item => item.date.startsWith(year));
                        renderGridItems(container, filtered);
                    }
                };
                filterContainer.appendChild(btn);
            });
        }
    }

    function setActiveBtn(container, targetBtn) {
        const btns = container.querySelectorAll('.filter-btn');
        btns.forEach(b => b.classList.remove('active'));
        targetBtn.classList.add('active');
    }

    function renderGridItems(container, items) {
        container.innerHTML = '';
        if(items.length === 0) {
            container.replaceChildren(SiteI18n.element('p', '', 'common.noPeriod'));
            return;
        }

        items.forEach(item => {
            const card = createNewsCard(item);
            container.appendChild(card);
        });
    }

    function createNewsCard(item) {
        const card = document.createElement('article');
        card.className = 'news-card';

        if (typeof item.image === 'string' && item.image.trim()) {
            const wrapper = document.createElement('div');
            wrapper.className = 'news-image';
            const image = document.createElement('img');
            image.className = 'news-image-img';
            applySiteCardImage(image, item.image,
                '(max-width: 768px) calc(100vw - 60px), (min-width: 1600px) 480px, min(720px, calc((100vw - 72px) / 2))');
            SiteI18n.content(image, { imageAlt: item.imageAlt || item.title || '', imageAltZh: item.imageAltZh || (!item.imageAlt ? item.titleZh : undefined) }, 'imageAlt', { attribute: 'alt' });
            image.loading = 'lazy';
            image.decoding = 'async';
            if (['contain', 'cover'].includes(item.imageFit)) image.style.objectFit = item.imageFit;
            if (typeof item.imagePosition === 'string') image.style.objectPosition = item.imagePosition;
            if (Number.isFinite(item.imageContrast) && item.imageContrast > 0) image.style.filter = `contrast(${item.imageContrast})`;
            wrapper.append(image);
            card.append(wrapper);
        }

        const content = document.createElement('div');
        content.className = 'news-content';
        const date = document.createElement('time');
        date.className = 'news-date';
        date.dateTime = item.date || '';
        date.textContent = item.date || '';
        const title = document.createElement('h3');
        title.className = 'news-title';
        SiteI18n.content(title, item, 'title');
        const description = document.createElement('p');
        description.className = 'news-desc';
        SiteI18n.content(description, item, 'description');
        content.append(date, title, description);
        card.append(content);

        const linkGroup = document.createElement('div');
        linkGroup.className = 'news-links';
        (Array.isArray(item.links) ? item.links : []).forEach(info => {
            if (!info || typeof info.url !== 'string' || !info.url.trim()) return;
            let destination;
            try {
                destination = new URL(info.url.trim(), document.baseURI);
            } catch {
                return;
            }
            const localFile = window.location.protocol === 'file:' && destination.protocol === 'file:';
            if (!['http:', 'https:', 'mailto:'].includes(destination.protocol) && !localFile) return;
            const link = document.createElement('a');
            link.className = 'pub-link';
            if (typeof info.kind === 'string' && info.kind) link.dataset.kind = info.kind;
            const label = typeof info.label === 'string' && info.label.trim() ? info.label.trim() : 'Read more';
            if (typeof info.icon === 'string' && info.icon.trim()) {
                const icon = document.createElement('i');
                icon.className = info.icon.trim();
                icon.setAttribute('aria-hidden', 'true');
                link.append(icon);
            }
            const labelText = document.createElement('span');
            const customLabel = (typeof info.label === 'string' && info.label.trim()) || (typeof info.labelZh === 'string' && info.labelZh.trim());
            if (customLabel) SiteI18n.content(labelText, { label, labelZh: info.labelZh }, 'label');
            else SiteI18n.text(labelText, 'common.readMore');
            link.append(labelText);
            link.href = destination.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            const labelRecord = { label: labelText, item };
            newsLinkLabels.set(link, labelRecord);
            refreshNewsLinkLabel(link, labelRecord);
            linkGroup.appendChild(link);
        });
        if (linkGroup.childElementCount) {
            const date = card.querySelector('.news-date');
            const metadata = document.createElement('div');
            metadata.className = 'news-meta';
            date.replaceWith(metadata);
            metadata.append(date, linkGroup);
        }

        const imageEl = card.querySelector('.news-image-img');
        if (imageEl) {
            let canRetryOriginal = Boolean(imageEl.srcset);
            imageEl.addEventListener('load', () => {
                const wrapper = imageEl.closest('.news-image');
                if (wrapper) wrapper.style.removeProperty('display');
                applySmartImageFit(imageEl);
            });
            imageEl.addEventListener('error', () => {
                // The shared image helper retries the original after a WebP error.
                if (canRetryOriginal) {
                    canRetryOriginal = false;
                    return;
                }
                const wrapper = imageEl.closest('.news-image');
                if (wrapper) wrapper.style.display = 'none';
            });
            if (imageEl.complete && imageEl.naturalWidth > 0) {
                applySmartImageFit(imageEl);
            }
        }

        return card;
    }

    function applySmartImageFit(imageEl) {
        imageEl.classList.remove('img-landscape', 'img-portrait', 'img-square');
        const ratio = imageEl.naturalWidth / imageEl.naturalHeight;

        if (ratio > 1.1) {
            imageEl.classList.add('img-landscape');
        } else if (ratio < 0.9) {
            imageEl.classList.add('img-portrait');
        } else {
            imageEl.classList.add('img-square');
        }
    }

    function setupHighlightsView(container) {
        const controls = document.getElementById('highlights-view-switch');
        if (!controls) return;
        let view = 'cards';
        try {
            if (localStorage.getItem('highlights-view') === 'list') view = 'list';
        } catch { /* A reading preference is optional when storage is unavailable. */ }
        container.dataset.view = view;
        controls.hidden = false;
        const buttons = controls.querySelectorAll('[data-highlights-view]');
        const updateButtons = () => buttons.forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.highlightsView === container.dataset.view));
        });
        const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
        let viewAnimation;
        const cancelViewAnimation = () => {
            viewAnimation?.cancel();
            viewAnimation = null;
            container.classList.remove('is-view-changing');
        };
        window.addEventListener('resize', cancelViewAnimation, { passive: true });
        window.addEventListener('site:languagechange', cancelViewAnimation);
        reducedMotion.addEventListener('change', cancelViewAnimation);
        container.addEventListener('pointerdown', cancelViewAnimation);
        container.addEventListener('keydown', cancelViewAnimation);
        document.getElementById('highlights-filter')?.addEventListener('click', cancelViewAnimation);
        updateButtons();
        buttons.forEach(button => button.addEventListener('click', () => {
            const next = button.dataset.highlightsView;
            if (next === container.dataset.view) return;
            const previousHeight = container.getBoundingClientRect().height;
            cancelViewAnimation();
            if (container.dataset.view === 'list') {
                container.querySelectorAll('.highlight-entry').forEach(entry => {
                    highlightEntries.get(entry).expanded = entry.open;
                });
            }
            container.dataset.view = next;
            container.querySelectorAll('.highlight-entry').forEach(entry => {
                const state = highlightEntries.get(entry);
                const expanded = next === 'cards' || state.expanded;
                entry.querySelector('summary').hidden = next === 'cards';
                if (expanded) state.prepare(next);
                entry.open = expanded;
            });
            updateButtons();
            try { localStorage.setItem('highlights-view', next); } catch { /* Keep the view usable. */ }
            if (reducedMotion.matches || typeof container.animate !== 'function') return;
            const nextHeight = container.getBoundingClientRect().height;
            container.classList.add('is-view-changing');
            const animation = container.animate([
                { height: `${previousHeight}px`, opacity: 0.45 },
                { height: `${nextHeight}px`, opacity: 1 }
            ], { duration: 240, easing: 'cubic-bezier(0.2, 0.7, 0.25, 1)' });
            viewAnimation = animation;
            animation.finished.then(() => {
                if (viewAnimation === animation) {
                    viewAnimation = null;
                    container.classList.remove('is-view-changing');
                }
            }).catch(() => { /* A new view or interaction can cancel this animation. */ });
        }));
    }

    function createHighlightEntry(item, view) {
        const entry = document.createElement('details');
        entry.className = 'highlight-entry';
        const summary = document.createElement('summary');
        summary.className = 'highlight-entry-summary';
        const date = document.createElement('time');
        date.className = 'highlight-entry-date';
        date.dateTime = item.date || '';
        date.textContent = item.date || '';
        const title = document.createElement('h3');
        title.className = 'highlight-entry-title';
        SiteI18n.content(title, item, 'title');
        const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        arrow.setAttribute('viewBox', '0 0 20 20');
        arrow.setAttribute('fill', 'none');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.classList.add('highlight-entry-arrow');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M5 7.5L10 12.5L15 7.5');
        arrow.append(path);
        summary.append(date, title, arrow);
        summary.hidden = view === 'cards';
        entry.append(summary);
        const state = {
            expanded: false,
            prepare(currentView = 'cards') {
                const card = entry.querySelector('.news-card') || createNewsCard(item);
                card.classList.toggle('news-card--no-image', !card.querySelector('.news-image'));
                const image = card.querySelector('img');
                if (image) image.sizes = currentView === 'list'
                    ? '(max-width: 600px) calc(100vw - 94px), (max-width: 1000px) 480px, 360px'
                    : '(max-width: 768px) calc(100vw - 60px), (min-width: 1600px) 480px, min(720px, calc((100vw - 72px) / 2))';
                // Compact entries only create images when first expanded.
                if (!card.parentElement) entry.append(card);
            }
        };
        highlightEntries.set(entry, state);
        entry.addEventListener('toggle', () => {
            if (entry.closest('.highlights-sections')?.dataset.view !== 'list') return;
            state.expanded = entry.open;
            if (entry.open) state.prepare('list');
        });
        if (view === 'cards') {
            state.prepare();
            entry.open = true;
        }
        return entry;
    }

    function renderHighlightsByYear(container, items) {
        container.innerHTML = '';
        if(items.length === 0) {
            container.replaceChildren(SiteI18n.element('p', '', 'common.noPeriod'));
            return;
        }

        const ordered = [...items].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
        const itemsByYear = ordered.reduce((acc, item) => {
            const year = (item.date || '').substring(0, 4) || 'Unknown';
            acc[year] = acc[year] || [];
            acc[year].push(item);
            return acc;
        }, {});

        const years = Object.keys(itemsByYear).sort((a, b) => b.localeCompare(a));

        years.forEach(year => {
            const section = document.createElement('section');
            section.className = 'year-section';
            section.id = `highlights-year-${year}`;

            const divider = document.createElement('h2');
            divider.className = 'year-divider';
            divider.innerHTML = `<span>${year}</span>`;
            section.appendChild(divider);

            const grid = document.createElement('div');
            grid.className = 'highlights-grid year-grid';

            itemsByYear[year].forEach(item => {
                grid.appendChild(createHighlightEntry(item, container.dataset.view || 'cards'));
            });

            section.appendChild(grid);
            container.appendChild(section);
        });
    }

});
