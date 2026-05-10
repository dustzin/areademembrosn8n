const courseData = [
    {
        id: "m1",
        title: "Comece por Aqui",
        number: "Módulo 01",
        icon: "ri-flag-fill",
        lessons: [
            {
                id: "m1-l1",
                title: "[BÔNUS] Como instalar seu servidor VPS em 10 min",
                duration: "03:00",
                video: "vcvoELApBFc",
                description: "Aprenda o passo a passo para configurar o seu próprio servidor VPS rapidamente. <strong>O que economiza R$ 500/mês</strong>."
            }
        ]
    },
    {
        id: "m2",
        title: "O Arsenal (15.000 Automações)",
        number: "Módulo 02",
        icon: "ri-apps-2-fill",
        lessons: [
            {
                id: "m2-l1",
                title: "Link para o Drive Principal",
                duration: "00:00",
                noVideo: true,
                description: "Acesse agora nosso Drive exclusivo com JSONs organizados por nicho. Aqui você encontra todas as automações prontas para importar.<br><br><a href='https://drive.google.com/drive/folders/1s053xM1b4TG8jfYMMQvbQYHHGgKZESlK?usp=sharing' target='_blank' class='btn-drive'><i class='ri-google-drive-fill'></i> Acessar Drive Principal</a>"
            },
            {
                id: "m2-l2",
                title: "Tutorial rápido: Como dar \"Ctrl+C e Ctrl+V\" nos fluxos.",
                duration: "08:00",
                video: "bo9u3bFx4U8",
                description: "Veja na prática como é simples copiar os fluxos do Drive e colar diretamente no seu n8n para começar a rodar as automações instantaneamente."
            }
        ]
    },
    {
        id: "m3",
        title: "[MASTER ELITE] O Salto de I.A.",
        number: "Módulo 03",
        icon: "ri-vip-crown-fill",
        lessons: [
            {
                id: "m3-l1",
                title: "O Salto de I.A. (Exclusivo Master Elite)",
                duration: "00:00",
                isElite: true,
                noVideo: true,
                description: ""
            }
        ]
    }
];

let currentLessonId = null;
let completedLessons = new Set();
let currentView = 'home'; // 'home' | 'lesson'
let playerInstance = null;

const modulesListEl = document.getElementById('modules-list');
const modulesGridEl = document.getElementById('modules-grid');
const lessonContentEl = document.getElementById('lesson-content');
const videoWrapperEl = document.getElementById('video-wrapper');
const progressTextEl = document.getElementById('progress-text');
const progressFillEl = document.getElementById('progress-fill');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const sidebar = document.querySelector('.sidebar');
const btnInicio = document.getElementById('btn-inicio');
const homeView = document.getElementById('home-view');
const lessonView = document.getElementById('lesson-view');

function init() {
    renderSidebar();
    renderHomeCards();
    updateProgress();
    
    // Start at Home
    showView('home');

    btnInicio.addEventListener('click', () => {
        showView('home');
        if (window.innerWidth <= 1024) sidebar.classList.remove('open');
    });

    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024 && !sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });
}

function showView(view) {
    currentView = view;
    if (view === 'home') {
        homeView.classList.add('active');
        lessonView.classList.remove('active');
        btnInicio.classList.add('active');
        document.querySelectorAll('.lesson-item').forEach(el => el.classList.remove('active'));
        currentLessonId = null;
        
        // Stop video when going to home
        if (playerInstance) {
            playerInstance.stop();
        }
    } else {
        homeView.classList.remove('active');
        lessonView.classList.add('active');
        btnInicio.classList.remove('active');
    }
}

function renderHomeCards() {
    modulesGridEl.innerHTML = '';
    courseData.forEach((module, index) => {
        const card = document.createElement('div');
        card.className = 'module-card';
        card.innerHTML = `
            <div class="module-cover module-cover-${index}">
                <i class="${module.icon}"></i>
            </div>
            <div class="module-card-content">
                <div class="module-card-number">${module.number}</div>
                <div class="module-card-title">${module.title}</div>
                <div class="module-card-footer">
                    <div class="module-card-meta">
                        <i class="ri-play-list-2-line"></i> ${module.lessons.length} aulas
                    </div>
                    <i class="ri-arrow-right-circle-line module-card-btn"></i>
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => {
            if(module.lessons.length > 0) {
                const modEl = modulesListEl.children[index];
                if(modEl && !modEl.classList.contains('active')) {
                    modEl.classList.add('active');
                }
                loadLesson(module.lessons[0].id);
            }
        });

        modulesGridEl.appendChild(card);
    });
}

function renderSidebar() {
    modulesListEl.innerHTML = '';

    courseData.forEach((module, mIndex) => {
        const moduleEl = document.createElement('div');
        moduleEl.className = 'module';

        const moduleHeader = document.createElement('div');
        moduleHeader.className = 'module-header';
        moduleHeader.innerHTML = `
            <div class="module-title-wrap">
                <span class="module-number">${module.number}</span>
                <span class="module-title">${module.title}</span>
            </div>
            <i class="ri-arrow-down-s-line module-icon"></i>
        `;
        
        moduleHeader.addEventListener('click', () => {
            moduleEl.classList.toggle('active');
        });

        const lessonsList = document.createElement('div');
        lessonsList.className = 'lessons-list';

        module.lessons.forEach((lesson) => {
            const lessonEl = document.createElement('div');
            lessonEl.className = `lesson-item ${lesson.id === currentLessonId ? 'active' : ''} ${completedLessons.has(lesson.id) ? 'completed' : ''}`;
            lessonEl.dataset.id = lesson.id;
            
            const iconClass = completedLessons.has(lesson.id) ? 'ri-checkbox-circle-fill' : (lesson.isElite ? 'ri-vip-crown-fill' : 'ri-play-circle-line');
            
            let eliteBadge = lesson.isElite ? '<span class="elite-badge">Elite</span>' : '';

            lessonEl.innerHTML = `
                <i class="${iconClass} lesson-icon"></i>
                <span>${lesson.title} ${eliteBadge}</span>
            `;

            lessonEl.addEventListener('click', () => {
                moduleEl.classList.add('active');
                loadLesson(lesson.id);
                if (window.innerWidth <= 1024) {
                    sidebar.classList.remove('open');
                }
            });

            lessonsList.appendChild(lessonEl);
        });

        moduleEl.appendChild(moduleHeader);
        moduleEl.appendChild(lessonsList);
        modulesListEl.appendChild(moduleEl);
    });
}

function loadLesson(lessonId) {
    let selectedLesson = null;
    let selectedModule = null;

    courseData.forEach(module => {
        module.lessons.forEach(lesson => {
            if (lesson.id === lessonId) {
                selectedLesson = lesson;
                selectedModule = module;
            }
        });
    });

    if (!selectedLesson) return;
    
    currentLessonId = lessonId;
    showView('lesson');
    
    // Update active state in sidebar
    document.querySelectorAll('.lesson-item').forEach(el => {
        if(el.dataset.id === lessonId) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }
    });

    // Clean up previous video player instance
    if (playerInstance) {
        playerInstance.destroy();
        playerInstance = null;
    }

    if (selectedLesson.isElite) {
        videoWrapperEl.style.display = 'none';
        videoWrapperEl.innerHTML = '';
        
        lessonContentEl.innerHTML = `
            <div class="upsell-box">
                <div class="upsell-header">
                    <h2>Dê um Salto de I.A.</h2>
                    <p>Desbloqueie o poder máximo do seu negócio. Transforme-se em um Master Elite e domine a automação em níveis avançados.</p>
                </div>
                
                <div class="upsell-features">
                    <div class="upsell-feature"><i class="ri-file-copy-2-line"></i><span>BÔNUS 1: + 7.424 Templates Extras</span></div>
                    <div class="upsell-feature"><i class="ri-server-line"></i><span>BÔNUS 2: Curso Instalação VPS</span></div>
                    <div class="upsell-feature"><i class="ri-dashboard-3-line"></i><span>BÔNUS 3: Pack Dashboards Vendas</span></div>
                    <div class="upsell-feature"><i class="ri-group-line"></i><span>Acesso ao Grupo VIP de Atualizações</span></div>
                    <div class="upsell-feature"><i class="ri-customer-service-2-line"></i><span>Suporte Prioritário para Implementação</span></div>
                </div>
                
                <div class="upsell-cta">
                    <a href="https://ggcheckout.app/checkout/v5/g407zpGzIVY3DxVgBfxG" target="_blank" class="btn-upsell">Dar o Upgrade Agora</a>
                    <div class="upsell-price">Por apenas <strong>R$ 11</strong> a mais</div>
                </div>
            </div>
        `;
    } else {
        // Handle Video or No Video
        if (selectedLesson.noVideo) {
            videoWrapperEl.style.display = 'none';
            videoWrapperEl.innerHTML = '';
        } else if (selectedLesson.video) {
            videoWrapperEl.style.display = 'block';
            videoWrapperEl.innerHTML = `
                <div class="plyr__video-embed" id="player">
                    <iframe 
                        src="https://www.youtube.com/embed/${selectedLesson.video}?origin=https://plyr.io&amp;iv_load_policy=3&amp;modestbranding=1&amp;playsinline=1&amp;showinfo=0&amp;rel=0&amp;enablejsapi=1" 
                        allowfullscreen 
                        allowtransparency 
                        allow="autoplay">
                    </iframe>
                </div>
            `;
            
            // Initialize Plyr Custom Player
            playerInstance = new Plyr('#player', {
                youtube: { noCookie: true, rel: 0, showinfo: 0, iv_load_policy: 3, modestbranding: 1 }
            });
        }

        const isCompleted = completedLessons.has(lessonId);

        lessonContentEl.innerHTML = `
            <div class="lesson-header">
                <div class="lesson-title-area">
                    <h1>${selectedLesson.title}</h1>
                    <div class="lesson-meta">
                        <div class="meta-item">
                            <i class="ri-folder-line"></i> ${selectedModule.number}
                        </div>
                        <div class="meta-item">
                            <i class="ri-time-line"></i> ${selectedLesson.duration}
                        </div>
                    </div>
                </div>
                <button class="btn-complete ${isCompleted ? 'completed' : ''}" onclick="toggleComplete('${lessonId}')">
                    <i class="${isCompleted ? 'ri-check-double-line' : 'ri-check-line'}"></i>
                    ${isCompleted ? 'Aula Concluída' : 'Marcar como Concluída'}
                </button>
            </div>
            <div class="lesson-description">
                ${selectedLesson.description}
            </div>
        `;
    }
}

window.toggleComplete = function(lessonId) {
    if (completedLessons.has(lessonId)) {
        completedLessons.delete(lessonId);
    } else {
        completedLessons.add(lessonId);
    }
    
    renderSidebar();
    
    document.querySelectorAll('.lesson-item').forEach(el => {
        if(el.dataset.id === currentLessonId) el.classList.add('active');
    });

    // Only update the button, don't reload the entire lesson to avoid reloading the video
    const btnComplete = document.querySelector('.btn-complete');
    if (btnComplete) {
        const isCompleted = completedLessons.has(lessonId);
        btnComplete.className = `btn-complete ${isCompleted ? 'completed' : ''}`;
        btnComplete.innerHTML = `<i class="${isCompleted ? 'ri-check-double-line' : 'ri-check-line'}"></i> ${isCompleted ? 'Aula Concluída' : 'Marcar como Concluída'}`;
    }

    updateProgress();
};

function updateProgress() {
    let totalLessons = 0;
    courseData.forEach(module => totalLessons += module.lessons.length);
    
    const completedCount = completedLessons.size;
    const percentage = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);
    
    progressTextEl.textContent = `${percentage}%`;
    progressFillEl.style.width = `${percentage}%`;
}

// Initialize
init();
