// ==================== APP CONFIGURATION & STATE ====================
const API_BASE_URL = ''; // Relative paths since Flask serves frontend

let state = {
    isAdmin: false,
    projects: [],
    skills: [],
    experiences: [],
    messages: []
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
    initScrollSections();
    
    // Fetch Public Data
    fetchProjects();
    fetchSkills();
    fetchExperiences();
    
    // Auth Check
    checkAdminStatus();
    
    // Event Listeners setup
    setupEventListeners();
});

// ==================== EVENT LISTENERS SETUP ====================
function setupEventListeners() {
    // Admin Toggle (Login / Dashboard)
    const adminToggleBtn = document.getElementById('adminToggleBtn');
    adminToggleBtn.addEventListener('click', () => {
        if (state.isAdmin) {
            openDashboard();
        } else {
            openModal('adminLoginModal');
        }
    });

    // Close Login Modal
    document.getElementById('closeLoginModal').addEventListener('click', () => closeModal('adminLoginModal'));
    
    // Login Form Submit
    document.getElementById('adminLoginForm').addEventListener('submit', handleAdminLogin);

    // Logout Button
    document.getElementById('adminLogoutBtn').addEventListener('click', handleAdminLogout);
    
    // Close Dashboard
    document.getElementById('closeDashboardBtn').addEventListener('click', () => closeModal('adminDashboardModal'));

    // Contact Form Submit
    document.getElementById('contactForm').addEventListener('submit', handleContactFormSubmit);

    // Filter projects
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active-filter'));
            e.target.classList.add('active-filter');
            const category = e.target.getAttribute('data-filter');
            renderProjects(category);
        });
    });

    // Sidebar Navigation in Dashboard
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    sidebarItems.forEach(item => {
        item.addEventListener('click', (e) => {
            sidebarItems.forEach(i => i.classList.remove('active'));
            const clickedItem = e.currentTarget;
            clickedItem.classList.add('active');
            
            const targetTab = clickedItem.getAttribute('data-tab');
            const panels = document.querySelectorAll('.dashboard-tab-panel');
            panels.forEach(panel => {
                panel.classList.remove('active-panel');
                if (panel.id === targetTab) {
                    panel.classList.add('active-panel');
                }
            });
        });
    });

    // Add CRUD Modal Events
    document.getElementById('closeCrudModal').addEventListener('click', () => closeModal('crudFormModal'));
    document.getElementById('cancelCrudBtn').addEventListener('click', () => closeModal('crudFormModal'));
    document.getElementById('crudForm').addEventListener('submit', handleCrudFormSubmit);

    // Add Buttons for CRUD
    document.getElementById('addNewProjectBtn').addEventListener('click', () => showCrudModal('project', 'add'));
    document.getElementById('addNewSkillBtn').addEventListener('click', () => showCrudModal('skill', 'add'));
    document.getElementById('addNewExpBtn').addEventListener('click', () => showCrudModal('experience', 'add'));
}

// ==================== UTILITY FUNCTION FOR MODALS ====================
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active-modal');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active-modal');
}

// ==================== THEME MANAGEMENT ====================
function initTheme() {
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');
    const currentTheme = localStorage.getItem('theme') || 'dark';

    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    themeToggleBtn.addEventListener('click', () => {
        let theme = document.documentElement.getAttribute('data-theme');
        let newTheme = theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    const themeIcon = document.getElementById('themeIcon');
    if (theme === 'dark') {
        themeIcon.className = 'fa-solid fa-sun';
    } else {
        themeIcon.className = 'fa-solid fa-moon';
    }
}

// ==================== MOBILE MENU ====================
function initMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('show-menu');
            const isOpened = navMenu.classList.contains('show-menu');
            navToggle.innerHTML = isOpened ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('show-menu');
            navToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
        });
    });
}

// ==================== ACTIVE SCROLL LINKS ====================
function initScrollSections() {
    const sections = document.querySelectorAll('section[id]');
    
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 80;
            const sectionId = current.getAttribute('id');
            const navLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);
            
            if (navLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navLink.classList.add('active-link');
                } else {
                    navLink.classList.remove('active-link');
                }
            }
        });
    });
}

// ==================== CONTACT FORM SUBMISSION ====================
async function handleContactFormSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const subject = document.getElementById('contactSubject').value;
    const message = document.getElementById('contactMessage').value;
    const statusMsg = document.getElementById('contactFormStatus');
    const submitBtn = document.getElementById('contactSubmitBtn');

    submitBtn.innerText = 'Sending...';
    submitBtn.disabled = true;
    statusMsg.className = 'form-status';
    statusMsg.innerText = '';

    try {
        const response = await fetch(`${API_BASE_URL}/api/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, subject, message })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            statusMsg.className = 'form-status success-text';
            statusMsg.innerText = result.message || 'Message sent successfully!';
            document.getElementById('contactForm').reset();
        } else {
            statusMsg.className = 'form-status error-text';
            statusMsg.innerText = result.error || 'Failed to send message.';
        }
    } catch (error) {
        statusMsg.className = 'form-status error-text';
        statusMsg.innerText = 'Server error occurred. Please try again.';
    } finally {
        submitBtn.innerText = 'Send Message';
        submitBtn.disabled = false;
    }
}

// ==================== FETCH PUBLIC DATA ====================

async function fetchProjects() {
    try {
        const res = await fetch(`${API_BASE_URL}/api/projects`);
        state.projects = await res.json();
        renderProjects('all');
    } catch (err) {
        document.getElementById('projectsGrid').innerHTML = '<div class="error-text text-center">Failed to load projects</div>';
    }
}

function renderProjects(filterCategory = 'all') {
    const projectsGrid = document.getElementById('projectsGrid');
    projectsGrid.innerHTML = '';
    
    const filtered = filterCategory === 'all' 
        ? state.projects 
        : state.projects.filter(p => p.category.toLowerCase() === filterCategory.toLowerCase());
        
    if (filtered.length === 0) {
        projectsGrid.innerHTML = '<div class="loading-spinner">No projects found in this category.</div>';
        return;
    }

    filtered.forEach(p => {
        const tagsHtml = p.technologies.map(t => `<span class="project-tag">${t}</span>`).join('');
        const githubLinkHtml = p.github_url ? `<a href="${p.github_url}" target="_blank" class="project-link"><i class="fa-brands fa-github"></i> Code</a>` : '';
        const liveLinkHtml = p.live_url ? `<a href="${p.live_url}" target="_blank" class="project-link"><i class="fa-solid fa-arrow-up-right-from-square"></i> Demo</a>` : '';
        
        const card = document.createElement('article');
        card.className = 'project-card';
        card.innerHTML = `
            <div class="project-img-wrapper">
                <img src="${p.image_url || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=60'}" alt="${p.title}" class="project-img">
            </div>
            <div class="project-content">
                <span class="project-category">${p.category}</span>
                <h3 class="project-title">${p.title}</h3>
                <p class="project-description">${p.description}</p>
                <div class="project-tags">
                    ${tagsHtml}
                </div>
                <div class="project-links">
                    ${githubLinkHtml}
                    ${liveLinkHtml}
                </div>
            </div>
        `;
        projectsGrid.appendChild(card);
    });
}

async function fetchSkills() {
    try {
        const res = await fetch(`${API_BASE_URL}/api/skills`);
        state.skills = await res.json();
        renderSkills();
    } catch (err) {
        document.getElementById('skillsContainer').innerHTML = '<div class="error-text text-center">Failed to load skills</div>';
    }
}

function renderSkills() {
    const container = document.getElementById('skillsContainer');
    container.innerHTML = '';

    // Group skills by category
    const categories = ['Frontend', 'Backend', 'Tools'];
    categories.forEach(cat => {
        const catSkills = state.skills.filter(s => s.category.toLowerCase() === cat.toLowerCase());
        if (catSkills.length === 0) return;

        const catBox = document.createElement('div');
        catBox.className = 'skills-category';
        
        let skillsListHtml = '';
        catSkills.forEach(s => {
            skillsListHtml += `
                <div class="skill-item">
                    <div class="skill-info">
                        <span class="skill-name-icon">
                            <i class="${s.icon_class || 'fa-solid fa-code'}"></i>
                            ${s.name}
                        </span>
                        <span class="skill-percentage">${s.proficiency}%</span>
                    </div>
                    <div class="skill-bar">
                        <div class="skill-progress" style="width: ${s.proficiency}%"></div>
                    </div>
                </div>
            `;
        });

        catBox.innerHTML = `
            <h3 class="skills-category-title">${cat} Skills</h3>
            <div class="skills-list">
                ${skillsListHtml}
            </div>
        `;
        container.appendChild(catBox);
    });
}

async function fetchExperiences() {
    try {
        const res = await fetch(`${API_BASE_URL}/api/experiences`);
        state.experiences = await res.json();
        renderExperiences();
    } catch (err) {
        document.getElementById('workTimeline').innerHTML = '<div class="error-text">Failed to load experience details</div>';
    }
}

function renderExperiences() {
    const workTimeline = document.getElementById('workTimeline');
    const educationTimeline = document.getElementById('educationTimeline');
    
    workTimeline.innerHTML = '';
    educationTimeline.innerHTML = '';

    const workItems = state.experiences.filter(exp => exp.type.toLowerCase() === 'work');
    const eduItems = state.experiences.filter(exp => exp.type.toLowerCase() === 'education');

    if (workItems.length === 0) {
        workTimeline.innerHTML = '<p class="timeline-description">No work experience entries listed.</p>';
    } else {
        workItems.forEach(w => {
            const item = document.createElement('div');
            item.className = 'timeline-item';
            item.innerHTML = `
                <h4 class="timeline-title">${w.title}</h4>
                <span class="timeline-company">${w.company}</span>
                <span class="timeline-duration">${w.duration}</span>
                <p class="timeline-description">${w.description || ''}</p>
            `;
            workTimeline.appendChild(item);
        });
    }

    if (eduItems.length === 0) {
        educationTimeline.innerHTML = '<p class="timeline-description">No education entries listed.</p>';
    } else {
        eduItems.forEach(e => {
            const item = document.createElement('div');
            item.className = 'timeline-item';
            item.innerHTML = `
                <h4 class="timeline-title">${e.title}</h4>
                <span class="timeline-company">${e.company}</span>
                <span class="timeline-duration">${e.duration}</span>
                <p class="timeline-description">${e.description || ''}</p>
            `;
            educationTimeline.appendChild(item);
        });
    }
}

// ==================== ADMIN STATE & AUTHENTICATION ====================

async function checkAdminStatus() {
    try {
        const res = await fetch(`${API_BASE_URL}/api/admin/check`);
        const result = await res.json();
        if (result.logged_in) {
            setAdminLoggedIn(result.username);
        } else {
            setAdminLoggedOut();
        }
    } catch (e) {
        setAdminLoggedOut();
    }
}

function setAdminLoggedIn(username) {
    state.isAdmin = true;
    const adminToggleBtn = document.getElementById('adminToggleBtn');
    adminToggleBtn.innerHTML = '<i class="fa-solid fa-gauge"></i> Dashboard';
    adminToggleBtn.classList.add('btn-primary');
    document.getElementById('adminWelcome').innerText = `Welcome, ${username}`;
}

function setAdminLoggedOut() {
    state.isAdmin = false;
    const adminToggleBtn = document.getElementById('adminToggleBtn');
    adminToggleBtn.innerHTML = '<i class="fa-solid fa-lock"></i> Admin';
    adminToggleBtn.classList.remove('btn-primary');
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    const statusMsg = document.getElementById('adminLoginStatus');

    statusMsg.innerText = '';

    try {
        const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const result = await res.json();
        
        if (res.ok) {
            setAdminLoggedIn(result.username);
            closeModal('adminLoginModal');
            document.getElementById('adminLoginForm').reset();
            openDashboard();
        } else {
            statusMsg.innerText = result.error || 'Authentication failed.';
        }
    } catch (err) {
        statusMsg.innerText = 'Error connecting to auth server.';
    }
}

async function handleAdminLogout() {
    try {
        await fetch(`${API_BASE_URL}/api/admin/logout`, { method: 'POST' });
        setAdminLoggedOut();
        closeModal('adminDashboardModal');
    } catch (err) {
        alert('Logout connection failed.');
    }
}

// ==================== ADMIN DASHBOARD MAIN ACTIONS ====================

function openDashboard() {
    openModal('adminDashboardModal');
    loadDashboardData();
}

async function loadDashboardData() {
    try {
        // Refresh items in background
        const [projRes, skillRes, expRes, msgRes] = await Promise.all([
            fetch(`${API_BASE_URL}/api/projects`),
            fetch(`${API_BASE_URL}/api/skills`),
            fetch(`${API_BASE_URL}/api/experiences`),
            fetch(`${API_BASE_URL}/api/admin/messages`)
        ]);

        state.projects = await projRes.json();
        state.skills = await skillRes.json();
        state.experiences = await expRes.json();
        state.messages = await msgRes.json();

        // Re-render dashboard lists
        renderAdminProjectsTable();
        renderAdminSkillsTable();
        renderAdminExpTable();
        renderAdminMessagesList();
        
        // Update unread messages count
        const unreadCount = state.messages.filter(m => !m.is_read).length;
        const badge = document.getElementById('messageBadge');
        badge.innerText = unreadCount;
        badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';

        // Re-render public parts too to keep synchronized
        renderProjects('all');
        renderSkills();
        renderExperiences();
    } catch (e) {
        console.error('Failed to load dashboard statistics/data', e);
    }
}

// Render Project Rows
function renderAdminProjectsTable() {
    const tbody = document.getElementById('adminProjectsTable');
    tbody.innerHTML = '';
    state.projects.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${p.title}</strong></td>
            <td><span class="project-category">${p.category}</span></td>
            <td><small>${p.technologies.join(', ')}</small></td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('project', ${p.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-outline btn-sm btn-danger" onclick="deleteItem('project', ${p.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Render Skill Rows
function renderAdminSkillsTable() {
    const tbody = document.getElementById('adminSkillsTable');
    tbody.innerHTML = '';
    state.skills.forEach(s => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><i class="${s.icon_class || 'fa-solid fa-code'}"></i> <strong>${s.name}</strong></td>
            <td>${s.category}</td>
            <td>${s.proficiency}%</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('skill', ${s.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-outline btn-sm btn-danger" onclick="deleteItem('skill', ${s.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Render Experience Rows
function renderAdminExpTable() {
    const tbody = document.getElementById('adminExpTable');
    tbody.innerHTML = '';
    state.experiences.forEach(e => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <strong>${e.title}</strong><br>
                <small>${e.company}</small>
            </td>
            <td><span style="text-transform: capitalize;">${e.type}</span></td>
            <td>${e.duration}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editItem('experience', ${e.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-outline btn-sm btn-danger" onclick="deleteItem('experience', ${e.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Render Message Cards
function renderAdminMessagesList() {
    const list = document.getElementById('adminMessagesList');
    list.innerHTML = '';
    
    if (state.messages.length === 0) {
        list.innerHTML = '<div class="loading-spinner">No visitor messages received yet.</div>';
        return;
    }

    state.messages.forEach(m => {
        const card = document.createElement('div');
        card.className = `message-card ${m.is_read ? '' : 'unread'}`;
        card.innerHTML = `
            <div class="message-card-header">
                <div class="msg-sender-info">
                    <h4>${m.name}</h4>
                    <p>${m.email}</p>
                </div>
                <div class="msg-date-actions">
                    <span class="msg-date">${m.created_at}</span>
                </div>
            </div>
            <div class="msg-subject">Subject: ${m.subject || '(No Subject)'}</div>
            <div class="msg-text">${m.message}</div>
            <div class="msg-card-actions">
                ${!m.is_read ? `<button class="msg-action-btn read-btn" onclick="markMessageRead(${m.id})"><i class="fa-solid fa-check-double"></i> Mark as Read</button>` : '<span class="success-text"><i class="fa-solid fa-circle-check"></i> Read</span>'}
                <button class="msg-action-btn delete-btn" onclick="deleteMessage(${m.id})"><i class="fa-solid fa-trash-can"></i> Delete</button>
            </div>
        `;
        list.appendChild(card);
    });
}

// ==================== CRUD OPERATIONS MODAL ====================

let currentCrudContext = {
    type: '', // 'project', 'skill', 'experience'
    action: '', // 'add', 'edit'
    id: null
};

window.editItem = function(type, id) {
    let item = null;
    if (type === 'project') item = state.projects.find(p => p.id === id);
    if (type === 'skill') item = state.skills.find(s => s.id === id);
    if (type === 'experience') item = state.experiences.find(e => e.id === id);
    
    if (item) {
        showCrudModal(type, 'edit', item);
    }
};

window.deleteItem = async function(type, id) {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;
    
    let url = '';
    if (type === 'project') url = `/api/admin/projects/${id}`;
    if (type === 'skill') url = `/api/admin/skills/${id}`;
    if (type === 'experience') url = `/api/admin/experiences/${id}`;

    try {
        const res = await fetch(url, { method: 'DELETE' });
        if (res.ok) {
            loadDashboardData();
        } else {
            const err = await res.json();
            alert(`Delete failed: ${err.error}`);
        }
    } catch (e) {
        alert('Server delete error.');
    }
};

window.markMessageRead = async function(id) {
    try {
        const res = await fetch(`/api/admin/messages/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ is_read: true })
        });
        if (res.ok) {
            loadDashboardData();
        }
    } catch (e) {
        console.error('Failed to mark message read', e);
    }
};

window.deleteMessage = async function(id) {
    if (!confirm('Are you sure you want to delete this message?')) return;
    try {
        const res = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
        if (res.ok) {
            loadDashboardData();
        }
    } catch (e) {
        console.error('Failed to delete message', e);
    }
};

function showCrudModal(type, action, data = null) {
    currentCrudContext = { type, action, id: data ? data.id : null };
    
    const title = document.getElementById('crudModalTitle');
    const fieldsContainer = document.getElementById('crudFormFields');
    
    title.innerText = `${action === 'add' ? 'Add New' : 'Edit'} ${type.toUpperCase()}`;
    fieldsContainer.innerHTML = '';
    
    // Inject respective form fields based on type
    if (type === 'project') {
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="pTitle">Project Title</label>
                <input type="text" id="pTitle" required value="${data ? data.title : ''}">
            </div>
            <div class="form-group">
                <label for="pCategory">Category</label>
                <select id="pCategory">
                    <option value="frontend" ${data && data.category === 'frontend' ? 'selected' : ''}>Frontend</option>
                    <option value="backend" ${data && data.category === 'backend' ? 'selected' : ''}>Backend</option>
                    <option value="fullstack" ${data && data.category === 'fullstack' ? 'selected' : ''}>Full-Stack</option>
                </select>
            </div>
            <div class="form-group">
                <label for="pDescription">Description</label>
                <textarea id="pDescription" required rows="3">${data ? data.description : ''}</textarea>
            </div>
            <div class="form-group">
                <label for="pTech">Technologies (Comma separated)</label>
                <input type="text" id="pTech" placeholder="React, Node.js, MySQL" value="${data ? data.technologies.join(', ') : ''}">
            </div>
            <div class="form-group">
                <label for="pImg">Image URL</label>
                <input type="text" id="pImg" placeholder="https://..." value="${data ? data.image_url : ''}">
            </div>
            <div class="form-group">
                <label for="pGithub">GitHub URL</label>
                <input type="text" id="pGithub" value="${data ? data.github_url : ''}">
            </div>
            <div class="form-group">
                <label for="pLive">Live Demo URL</label>
                <input type="text" id="pLive" value="${data ? data.live_url : ''}">
            </div>
        `;
    } 
    else if (type === 'skill') {
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="sName">Skill Name</label>
                <input type="text" id="sName" required value="${data ? data.name : ''}">
            </div>
            <div class="form-group">
                <label for="sCategory">Category</label>
                <select id="sCategory">
                    <option value="Frontend" ${data && data.category === 'Frontend' ? 'selected' : ''}>Frontend</option>
                    <option value="Backend" ${data && data.category === 'Backend' ? 'selected' : ''}>Backend</option>
                    <option value="Tools" ${data && data.category === 'Tools' ? 'selected' : ''}>Tools</option>
                </select>
            </div>
            <div class="form-group">
                <label for="sProficiency">Proficiency (0-100%)</label>
                <input type="number" id="sProficiency" min="0" max="100" required value="${data ? data.proficiency : '80'}">
            </div>
            <div class="form-group">
                <label for="sIcon">Icon Class (FontAwesome)</label>
                <input type="text" id="sIcon" placeholder="fa-brands fa-react" value="${data ? data.icon_class : 'fa-solid fa-code'}">
            </div>
        `;
    } 
    else if (type === 'experience') {
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="eTitle">Title / Degree</label>
                <input type="text" id="eTitle" required placeholder="Software Engineer" value="${data ? data.title : ''}">
            </div>
            <div class="form-group">
                <label for="eCompany">Company / Institution</label>
                <input type="text" id="eCompany" required placeholder="University or Corp" value="${data ? data.company : ''}">
            </div>
            <div class="form-group">
                <label for="eDuration">Duration</label>
                <input type="text" id="eDuration" required placeholder="Jan 2026 - Present" value="${data ? data.duration : ''}">
            </div>
            <div class="form-group">
                <label for="eType">Type</label>
                <select id="eType">
                    <option value="work" ${data && data.type === 'work' ? 'selected' : ''}>Work History</option>
                    <option value="education" ${data && data.type === 'education' ? 'selected' : ''}>Education</option>
                </select>
            </div>
            <div class="form-group">
                <label for="eDescription">Details / Description</label>
                <textarea id="eDescription" rows="3">${data ? data.description : ''}</textarea>
            </div>
            <div class="form-group">
                <label for="eOrder">Sorting Index (Smaller values show first)</label>
                <input type="number" id="eOrder" value="${data ? data.order_index : '1'}">
            </div>
        `;
    }

    openModal('crudFormModal');
}

async function handleCrudFormSubmit(e) {
    e.preventDefault();
    
    const { type, action, id } = currentCrudContext;
    let payload = {};
    let url = '';

    // Collect values based on active tab type
    if (type === 'project') {
        payload = {
            title: document.getElementById('pTitle').value,
            category: document.getElementById('pCategory').value,
            description: document.getElementById('pDescription').value,
            technologies: document.getElementById('pTech').value,
            image_url: document.getElementById('pImg').value,
            github_url: document.getElementById('pGithub').value,
            live_url: document.getElementById('pLive').value
        };
        url = action === 'add' ? '/api/admin/projects' : `/api/admin/projects/${id}`;
    } 
    else if (type === 'skill') {
        payload = {
            name: document.getElementById('sName').value,
            category: document.getElementById('sCategory').value,
            proficiency: parseInt(document.getElementById('sProficiency').value),
            icon_class: document.getElementById('sIcon').value
        };
        url = action === 'add' ? '/api/admin/skills' : `/api/admin/skills/${id}`;
    } 
    else if (type === 'experience') {
        payload = {
            title: document.getElementById('eTitle').value,
            company: document.getElementById('eCompany').value,
            duration: document.getElementById('eDuration').value,
            type: document.getElementById('eType').value,
            description: document.getElementById('eDescription').value,
            order_index: parseInt(document.getElementById('eOrder').value)
        };
        url = action === 'add' ? '/api/admin/experiences' : `/api/admin/experiences/${id}`;
    }

    const method = action === 'add' ? 'POST' : 'PUT';

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (res.ok) {
            closeModal('crudFormModal');
            loadDashboardData();
        } else {
            const err = await res.json();
            alert(`Error: ${err.error}`);
        }
    } catch (e) {
        alert('Server connection error while saving data.');
    }
}
