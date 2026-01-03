document.addEventListener('DOMContentLoaded', () => {
    const loginScreen = document.getElementById('login-screen');
    const loginForm = document.getElementById('simulated-login');
    const habitForm = document.getElementById('habit-form');
    const profileForm = document.getElementById('profile-form');
    const container = document.getElementById('habits-container');
    const modal = document.getElementById('history-modal');
    
    // Vérifier si déjà connecté (simulé)
    if (localStorage.getItem('isLoggedIn')) {
        loginScreen.classList.remove('active');
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        localStorage.setItem('isLoggedIn', 'true');
        loginScreen.classList.remove('active');
        loadHabits();
    });

    window.logout = () => {
        localStorage.removeItem('isLoggedIn');
        loginScreen.classList.add('active');
    };

    window.showView = (viewName) => {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.getElementById(`view-${viewName}`).classList.add('active');
        document.getElementById(`nav-${viewName}`).classList.add('active');
        if (viewName === 'exercises') loadExercises();
        if (viewName === 'profile') loadProfile();
        if (viewName === 'habits') loadHabits();
        if (viewName === 'stats') loadGlobalStats();
        if (viewName === 'nutrition') loadNutrition();
        if (viewName === 'meds') loadMeds();
        if (viewName === 'help') loadHelp();
    };

    const loadHelp = async () => {
        const res = await fetch('/api/help');
        const tips = await res.json();
        const container = document.getElementById('help-container');
        if (!container) return;
        
        container.innerHTML = tips.map(tip => `
            <div class="card" style="background:rgba(99,102,241,0.05); border-color:var(--primary)">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 style="margin:0; color:var(--primary)"><i class="fas fa-lightbulb"></i> ${tip.title}</h3>
                    <span class="badge-pro" style="font-size:0.7rem;">${tip.category}</span>
                </div>
                <p class="text-light" style="margin:0; font-size:0.9rem;">${tip.text}</p>
            </div>
        `).join('');
    };

    let timerInterval;
    let seconds = 0;
    window.toggleTimer = () => {
        const btn = document.getElementById('timer-btn');
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
            btn.innerHTML = '<i class="fas fa-play"></i>';
        } else {
            timerInterval = setInterval(() => {
                seconds++;
                const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
                const secs = (seconds % 60).toString().padStart(2, '0');
                document.getElementById('timer-time').textContent = `${mins}:${secs}`;
            }, 1000);
            btn.innerHTML = '<i class="fas fa-pause"></i>';
        }
    };

    const loadNutrition = async () => {
       // Load Recipes
const resRecipes = await fetch('/api/recipes');
const recipes = await resRecipes.json();
const recipeContainer = document.getElementById('recipes-container');

if (recipeContainer) {
    recipeContainer.innerHTML = recipes.map(r => `
        <div class="card recipe-card-mini" style="background:rgba(99,102,241,0.1); cursor:pointer;" onclick="this.classList.toggle('expanded')">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <h3 style="margin:0; font-size:1.1rem; color:var(--text);">${r.name}</h3>
                <div>
                    <i class="fas fa-heart" style="color:${r.favorite ? 'red' : 'gray'}; cursor:pointer;" onclick="toggleFavorite(event, '${r.name}')"></i>
                    <i class="fas fa-chevron-down" style="font-size:0.8rem; color:var(--text-light); margin-left:5px;"></i>
                </div>
            </div>
            <div class="recipe-details" style="display:none; margin-top:15px; border-top:1px solid rgba(255,255,255,0.05); padding-top:10px;">
                <div style="margin-bottom: 10px;">
                    <span class="badge-pro" style="background:var(--success)">${r.time}</span>
                    <span class="badge-pro">${r.goal}</span>
                    <button onclick="markConsumed(event, '${r.name}')" style="margin-left:10px;">✔️ Consommée aujourd’hui</button>
                </div>
                <p class="text-light" style="font-size:0.9rem; margin:0;">${r.desc}</p>
            </div>
        </div>
    `).join('');
}

// Toggle favorite
function toggleFavorite(e, recipeName) {
    e.stopPropagation(); // pour ne pas déclencher l’expansion
    const icon = e.currentTarget;
    const isFav = icon.style.color === 'red';
    icon.style.color = isFav ? 'gray' : 'red';

    // ici, tu peux ajouter un fetch POST/PUT pour sauvegarder l’état dans le backend
    console.log(`${recipeName} favorite: ${!isFav}`);
}

// Mark as consumed today
function markConsumed(e, recipeName) {
    e.stopPropagation();
    e.currentTarget.textContent = '✔️ Consommée !';
    
    // ici, tu peux envoyer un fetch POST vers /api/daily-stats ou /api/habits pour lier aux stats
    console.log(`${recipeName} consommée aujourd'hui`);
}


        // Load Daily Meals
        const resDaily = await fetch('/api/daily-meals');
        if (resDaily.ok) {
            const dailyMeals = await resDaily.json();
            const dailyContainer = document.getElementById('daily-meals-container');
            if (dailyContainer) {
                dailyContainer.innerHTML = dailyMeals.map(cat => `
                    <div class="card" style="background:rgba(99,102,241,0.08); border-color:rgba(99,102,241,0.2);">
                        <h3 style="margin:0 0 15px 0; color:var(--accent); font-size:1.1rem;">${cat.category}</h3>
                        <div style="display:grid; gap:10px;">
                            ${cat.items.map(item => `
                                <div style="padding:10px; background:rgba(255,255,255,0.03); border-radius:10px;">
                                    <div style="font-weight:600; font-size:0.9rem;">${item.name}</div>
                                    <div style="font-size:0.8rem; color:var(--text-light);">${item.desc}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('');
            }
        }
    };

    const loadMeds = async () => {
        const res = await fetch('/api/meds');
        const meds = await res.json();
        const container = document.getElementById('meds-container');
        if (!container) return;
        
        container.innerHTML = meds.map(m => `
            <div class="card" style="background:rgba(244,63,94,0.1); border-color:var(--danger); display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h3 style="margin:0; text-decoration: ${m.active ? 'none' : 'line-through'}; opacity: ${m.active ? 1 : 0.5}">💊 ${m.name}</h3>
                    <p style="margin:5px 0">Posologie: ${m.dosage}</p>
                    <p style="color:var(--accent)"><i class="fas fa-clock"></i> Rappel: ${m.time}</p>
                </div>
                <div class="actions">
                    <button onclick="toggleMed('${m.id}')" class="btn-icon" title="${m.active ? 'Désactiver' : 'Activer'}">
                        <i class="fas ${m.active ? 'fa-bell' : 'fa-bell-slash'}"></i>
                    </button>
                    <button onclick="deleteMed('${m.id}')" class="btn-icon" style="color: var(--danger)"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `).join('');
    };

    const medForm = document.getElementById('med-form');
    if (medForm) {
        medForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                name: document.getElementById('med-name').value,
                dosage: document.getElementById('med-dosage').value,
                time: document.getElementById('med-time').value
            };
            await fetch('/api/meds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            medForm.reset();
            loadMeds();
        });
    }

    window.toggleMed = async (id) => {
        await fetch(`/api/meds/${id}/toggle`, { method: 'POST' });
        loadMeds();
    };

    window.deleteMed = async (id) => {
        if (confirm('Supprimer ce médicament ?')) {
            await fetch(`/api/meds/${id}`, { method: 'DELETE' });
            loadMeds();
        }
    };

    const loadGlobalStats = async () => {
        const res = await fetch('/api/stats');
        const stats = await res.json();
        document.getElementById('stat-total-checkins').textContent = stats.total_checkins;
        document.getElementById('stat-avg-streak').textContent = stats.avg_streak;
        document.getElementById('stat-avg-rate').textContent = stats.avg_rate + '%';
    };

    const loadHabits = async () => {
        const res = await fetch('/api/habits');
        const habits = await res.json();
        
        // Ensure container exists before setting innerHTML
        if (!container) return;
        
        container.innerHTML = habits.map(habit => `
            <div class="habit-card">
                <div class="habit-info">
                    <h3>${habit.name}</h3>
                    <p>Objectif: <b>${habit.goal}</b></p>
                    <div class="stats">
                        <div class="stat-item" style="color:var(--accent)"><i class="fas fa-fire"></i> ${habit.streak} jours</div>
                        <div class="stat-item"><i class="fas fa-chart-line"></i> ${habit.weekly_rate.toFixed(0)}% score</div>
                    </div>
                </div>
                <div class="actions">
                    <button onclick="showHistory('${habit.id}', '${habit.name.replace(/'/g, "\\'")}')" class="btn-icon" title="Historique"><i class="fas fa-calendar-alt"></i></button>
                    <button onclick="deleteHabit('${habit.id}')" class="btn-icon btn-delete" title="Supprimer"><i class="fas fa-trash-alt"></i></button>
                    <button onclick="toggleHabit('${habit.id}')" class="complete-btn ${habit.completed_today ? 'done' : ''}">
                        ${habit.completed_today ? '<i class="fas fa-undo"></i> Annuler' : '<i class="fas fa-check-circle"></i> Valider'}
                    </button>
                </div>
            </div>
        `).join('');
        updateMiniProfile();
    };

    const updateMiniProfile = async () => {
        const res = await fetch('/api/profile');
        const data = await res.json();
        document.getElementById('mini-name').textContent = data.info.name || "Utilisateur Pro";
        document.getElementById('mini-status').textContent = data.total_completions > 20 ? "Elite Level" : "Active Member";
    };

    const loadProfile = async () => {
        const res = await fetch('/api/profile');
        const data = await res.json();
        document.getElementById('prof-display-name').textContent = data.info.name || "Utilisateur Pro";
        document.getElementById('user-name').value = data.info.name || '';
        document.getElementById('user-email').value = data.info.email || '';
        document.getElementById('user-phone').value = data.info.phone || '';
        document.getElementById('prof-total-habits').textContent = data.total_habits;
        document.getElementById('prof-total-success').textContent = data.total_completions;
    };

    const loadExercises = async () => {
        const res = await fetch('/api/exercises');
        const exercises = await res.json();
        document.getElementById('exercises-container').innerHTML = exercises.map(ex => `
            <div class="exercise-card card">
                <div style="font-size: 3rem; margin-bottom: 15px;">${ex.icon}</div>
                <h3>${ex.name}</h3>
                <div style="margin-bottom:10px">
                    <span class="badge-pro" style="background:rgba(255,255,255,0.1)">${ex.category}</span>
                    <span class="badge-pro" style="background:var(--accent); color:var(--bg)">${ex.level}</span>
                </div>
                <p style="color:var(--text-light); margin-bottom: 15px;">${ex.desc}</p>
                <div style="border-radius: 15px; overflow: hidden; background: #000;">
                    <iframe width="100%" height="180" src="${ex.video}" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
        `).join('');
    };
      window.toggleFavorite = function (e, recipeName) {
        e.stopPropagation();

        const icon = e.currentTarget;
        let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

        if (favorites.includes(recipeName)) {
            favorites = favorites.filter(r => r !== recipeName);
            icon.style.color = "gray";
        } else {
            favorites.push(recipeName);
            icon.style.color = "red";
        } localStorage.setItem("favorites", JSON.stringify(favorites));
    };

    window.markConsumed = function (e, recipeName) {
        e.stopPropagation();
        e.currentTarget.textContent = "✔️ Consommée !";
        console.log(recipeName + " consommée aujourd'hui");
    };



    window.toggleHabit = async (id) => {
        await fetch(`/api/habits/${id}/toggle`, { method: 'POST' });
        loadHabits();
    };

    window.deleteHabit = async (id) => {
        if (confirm('Supprimer cette routine ?')) {
            await fetch(`/api/habits/${id}`, { method: 'DELETE' });
            loadHabits();
        }
    };

    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('user-name').value,
            email: document.getElementById('user-email').value,
            phone: document.getElementById('user-phone').value
        };
        await fetch('/api/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        alert('Profil Elite Pro Mis à Jour !');
        loadProfile();
        updateMiniProfile();
    });

    if (habitForm) {
        habitForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                name: document.getElementById('habit-name').value,
                goal: document.getElementById('habit-goal').value
            };
            await fetch('/api/habits', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            habitForm.reset();
            loadHabits();
        });
    }

    window.showHistory = async (id, name) => {
        const res = await fetch('/api/habits');
        const habits = await res.json();
        const habit = habits.find(h => h.id === id);
        document.getElementById('modal-habit-name').textContent = name;
        const grid = document.getElementById('calendar-grid');
        grid.innerHTML = '';
        const today = new Date();
        for (let i = 27; i >= 0; i--) {
            const date = new Date();
            date.setDate(today.getDate() - i);
            const isCompleted = habit.history.includes(date.toISOString().split('T')[0]);
            const dayEl = document.createElement('div');
            dayEl.className = `calendar-day ${isCompleted ? 'completed' : ''} ${i === 0 ? 'today' : ''}`;
            dayEl.textContent = date.getDate();
            grid.appendChild(dayEl);
        }
        document.getElementById('history-modal').style.display = 'flex';
    };

    document.querySelector('.close-modal').onclick = () => document.getElementById('history-modal').style.display = 'none';

    loadHabits();
}); 
