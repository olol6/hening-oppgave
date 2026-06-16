document.addEventListener("DOMContentLoaded", () => {
    
    // --- Startup Animation ---
    const startupScreen = document.getElementById('startup-screen');
    // Hide startup screen after 2.5 seconds
    setTimeout(() => {
        startupScreen.style.opacity = '0';
        setTimeout(() => {
            startupScreen.style.display = 'none';
        }, 1000);
    }, 2500);

    // --- Clock Setup ---
    function updateClock() {
        const now = new Date();
        const hours = now.getHours().toString().padStart(2, '0');
        const mins = now.getMinutes().toString().padStart(2, '0');
        document.getElementById('clock').innerText = `${hours}:${mins}`;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // --- State Management ---
    const apps = document.querySelectorAll('.app-item');
    const cursor = document.getElementById('cursor');
    const gridContainer = document.querySelector('.app-grid-container');
    const topContent = document.getElementById('top-content');
    const appTitle = document.getElementById('app-title');
    
    let selectedIndex = 0;

    // --- Functions ---
    function loadTemplate(id) {
        const template = document.getElementById(`tpl-${id}`);
        if (template) {
            topContent.innerHTML = '';
            topContent.appendChild(template.content.cloneNode(true));
            
            if (id === 'settings') {
                bindThemeButtons();
            }
            if (id === 'gallery') {
                bindPhotoCards();
            }
        } else {
            topContent.innerHTML = `<div class="content-panel fade-in"><h2>Coming Soon</h2><p>Content for ${id} goes here.</p></div>`;
        }
    }

    // Show a photo full-size inside the top screen (desktop 3DS)
    function showImageInScreen(src, caption) {
        topContent.innerHTML = `
            <div class="content-panel fade-in" style="padding:10px; gap:8px;">
                <div id="img-back-btn" style="cursor:pointer; font-weight:bold; font-size:13px; color:var(--primary-color); display:flex; align-items:center; gap:5px; flex-shrink:0;">&#9664; Back to Gallery</div>
                <div style="flex:1; display:flex; align-items:center; justify-content:center; overflow:hidden; min-height:0;">
                    <img src="${src}" alt="${caption}" style="max-width:100%; max-height:100%; object-fit:contain; border-radius:8px; box-shadow:0 4px 12px rgba(0,0,0,0.2);">
                </div>
                <div style="text-align:center; font-weight:800; color:#555; font-size:12px; flex-shrink:0;">${caption}</div>
            </div>`;
        document.getElementById('img-back-btn').addEventListener('click', () => loadTemplate('gallery'));
    }

    function bindPhotoCards() {
        topContent.querySelectorAll('.photo-card[data-src]').forEach(card => {
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                showImageInScreen(card.dataset.src, card.dataset.caption);
            });
        });
    }

    function updateSelection(index) {
        selectedIndex = index;
        const targetApp = apps[index];
        const appId = targetApp.getAttribute('data-id');
        const appName = targetApp.querySelector('.app-label').innerText;
        
        // Move cursor dynamically based on the app's actual position
        const offset = targetApp.offsetLeft - 6; // 6px padding offset
        cursor.style.left = `${offset}px`;

        // Center scroll
        const targetLeft = targetApp.offsetLeft;
        gridContainer.scrollTo({
            left: targetLeft - gridContainer.clientWidth / 2 + 32,
            behavior: 'smooth'
        });

        // Update Bottom Bar Title
        appTitle.innerText = appName;

        // Load Content to Top Screen
        loadTemplate(appId);
    }

    // --- Event Listeners ---
    
    // Click on app
    apps.forEach((app, index) => {
        app.addEventListener('click', () => {
            updateSelection(index);
        });
    });

    // Hardware buttons
    const btnLeft = document.querySelector('.d-btn.left');
    const btnRight = document.querySelector('.d-btn.right');
    const btnA = document.querySelector('.btn-action.a');
    const homeBtn = document.getElementById('home-button');

    if (btnLeft) btnLeft.addEventListener('click', () => navigate(-1));
    if (btnRight) btnRight.addEventListener('click', () => navigate(1));
    // Pressing 'A' or 'Home' returns to the 'About Me' intro
    if (btnA) btnA.addEventListener('click', () => updateSelection(0));
    if (homeBtn) homeBtn.addEventListener('click', () => updateSelection(0));

    function navigate(dir) {
        let newIndex = selectedIndex + dir;
        if (newIndex >= 0 && newIndex < apps.length) {
            updateSelection(newIndex);
        }
    }

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') navigate(1);
        if (e.key === 'ArrowLeft') navigate(-1);
    });

    // --- Theme Switching ---
    function bindThemeButtons() {
        const themeBtns = document.querySelectorAll('.theme-btn');
        themeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.target.getAttribute('data-theme');
                document.documentElement.setAttribute('data-theme', theme);
            });
        });
    }

    // Quick Theme Switch from system bar
    function bindSysButton(btnId, targetId) {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.addEventListener('click', () => {
                let targetIndex = 0;
                apps.forEach((app, idx) => {
                    if (app.getAttribute('data-id') === targetId) targetIndex = idx;
                });
                updateSelection(targetIndex);
            });
        }
    }

    bindSysButton('btn-theme', 'settings');
    bindSysButton('btn-projects', 'projects');
    bindSysButton('btn-about', 'about');
    bindSysButton('btn-contact', 'contact');

    // Initialize first app (About Me)
    updateSelection(0);

    // Responsive scaling (desktop only)
    function resizeConsole() {
        const wrapper = document.querySelector('.console-wrapper');
        if (!wrapper) return;
        if (window.innerWidth <= 600) {
            wrapper.style.transform = 'none';
            return;
        }
        const padding = 20;
        const scaleX = window.innerWidth / (850 + padding);
        const scaleY = window.innerHeight / (850 + padding);
        const scale = Math.min(scaleX, scaleY, 1);
        wrapper.style.transform = `scale(${scale})`;
    }
    window.addEventListener('resize', resizeConsole);
    resizeConsole();

    // ============================================
    // GAME BOY MOBILE LOGIC
    // ============================================
    const gbAppItems = document.querySelectorAll('.gb-app-item');
    const gbHomeView = document.getElementById('gb-home-view');
    const gbContentView = document.getElementById('gb-content-view');
    const gbContentArea = document.getElementById('gb-content-area');
    const gbClock = document.getElementById('gb-clock');

    let gbSelectedIndex = 0;

    // GB Clock
    function updateGbClock() {
        if (!gbClock) return;
        const now = new Date();
        const h = now.getHours().toString().padStart(2, '0');
        const m = now.getMinutes().toString().padStart(2, '0');
        gbClock.textContent = `${h}:${m}`;
    }
    setInterval(updateGbClock, 1000);
    updateGbClock();

    function gbUpdateSelected(index) {
        gbSelectedIndex = Math.max(0, Math.min(index, gbAppItems.length - 1));
        gbAppItems.forEach((item, i) => {
            item.classList.toggle('selected', i === gbSelectedIndex);
        });
        // Scroll into view
        gbAppItems[gbSelectedIndex].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    function gbOpenApp(id) {
        const template = document.getElementById(`tpl-${id}`);
        if (!template) return;

        gbContentArea.innerHTML = '';

        const backBar = document.createElement('div');
        backBar.className = 'gb-back-bar';
        backBar.innerHTML = '&#9664; BACK';
        backBar.addEventListener('click', gbGoBack);
        backBar.addEventListener('touchend', (e) => { e.preventDefault(); gbGoBack(); });
        gbContentArea.appendChild(backBar);

        const clone = template.content.cloneNode(true);
        gbContentArea.appendChild(clone);

        if (id === 'settings') {
            gbContentArea.querySelectorAll('.theme-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    document.documentElement.setAttribute('data-theme', e.target.getAttribute('data-theme'));
                });
            });
        }

        if (id === 'gallery') {
            gbBindPhotoCards();
        }

        gbHomeView.classList.add('hidden');
        gbContentView.classList.remove('hidden');
    }

    // Show image full-size inside the Game Boy screen
    function gbShowImage(src, caption) {
        gbContentArea.innerHTML = `
            <div class="gb-back-bar" id="gb-img-back">&#9664; BACK</div>
            <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:8px; overflow:hidden; background:#8bac0f;">
                <img src="${src}" alt="${caption}" style="max-width:100%; max-height:210px; object-fit:contain; border-radius:4px; border:3px solid #0f380f;">
                <div style="font-family:'VT323',monospace; color:#0f380f; font-size:18px; margin-top:6px; text-align:center;">${caption}</div>
            </div>`;
        document.getElementById('gb-img-back').addEventListener('click', () => gbOpenApp('gallery'));
    }

    function gbBindPhotoCards() {
        gbContentArea.querySelectorAll('.photo-card[data-src]').forEach(card => {
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                gbShowImage(card.dataset.src, card.dataset.caption);
            });
        });
    }

    function gbGoBack() {
        gbContentView.classList.add('hidden');
        gbHomeView.classList.remove('hidden');
    }

    // Tap to open
    gbAppItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            gbSelectedIndex = index;
            gbUpdateSelected(index);
            gbOpenApp(item.getAttribute('data-id'));
        });
    });

    // D-pad navigation
    const gbUp    = document.getElementById('gb-up');
    const gbDown  = document.getElementById('gb-down');
    const gbLeft  = document.getElementById('gb-left');
    const gbRight = document.getElementById('gb-right');
    const gbBtnA  = document.getElementById('gb-btn-a');
    const gbBtnB  = document.getElementById('gb-btn-b');
    const gbSelect = document.getElementById('gb-select');
    const gbStart  = document.getElementById('gb-start');

    if (gbUp)    gbUp.addEventListener('click', () => gbUpdateSelected(gbSelectedIndex - 1));
    if (gbDown)  gbDown.addEventListener('click', () => gbUpdateSelected(gbSelectedIndex + 1));
    if (gbLeft)  gbLeft.addEventListener('click', () => gbUpdateSelected(gbSelectedIndex - 1));
    if (gbRight) gbRight.addEventListener('click', () => gbUpdateSelected(gbSelectedIndex + 1));

    if (gbBtnA) gbBtnA.addEventListener('click', () => {
        if (!gbContentView.classList.contains('hidden')) return;
        const item = gbAppItems[gbSelectedIndex];
        if (item) gbOpenApp(item.getAttribute('data-id'));
    });

    if (gbBtnB) gbBtnB.addEventListener('click', () => {
        if (!gbContentView.classList.contains('hidden')) gbGoBack();
    });

    // START = go home
    if (gbStart) gbStart.addEventListener('click', gbGoBack);

    // Initialise
    gbUpdateSelected(0);

});
