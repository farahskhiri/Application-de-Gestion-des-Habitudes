document.addEventListener('DOMContentLoaded', () => {
    const habitForm = document.getElementById('habit-form');
    const container = document.getElementById('habits-container');
    const modal = document.getElementById('history-modal');
    const closeModal = document.querySelector('.close-modal');
    
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('fr-FR', { 
        weekday: 'long', day: 'numeric', month: 'long' 
    });

    window.showView = (viewName) => {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        
        document.getElementById(`view-${viewName}`).classList.add('active');
        document.getElementById(`nav-${viewName}`).classList.add('active');

        if (viewName === 'exercises') loadExercises();
        if (viewName === 'profile') loadProfile();
        if (viewName === 'habits') loadHabits();
    };

    const loadHabits = async () => {
        const res = await fetch('/api/habits');
        const habits = await res.json();
        
        container.innerHTML = habits.map(habit => `
            <div class="habit-card">
                <div class="habit-info">
                    <h3>${habit.name}</h3>
                    <p>${habit.description || 'Routine active'} • <b>${habit.goal}</b></p>
                    <div class="stats">
                        <div class="stat-item streak">🔥 ${habit.streak} jours</div>
                        <div class="stat-item">🚀 ${habit.weekly_rate.toFixed(0)}% semaine</div>
                    </div>
                </div>
                <div class="actions">
                    <button onclick="showHistory('${habit.id}', '${habit.name.replace(/'/g, "\\'")}')" class="btn-icon" title="Historique">📅</button>
                    <button onclick="deleteHabit('${habit.id}')" class="btn-icon btn-delete" title="Supprimer">🗑️</button>
                    <button 
                        onclick="completeHabit('${habit.id}')" 
                        class="complete-btn ${habit.completed_today ? 'done' : ''}"
                        ${habit.completed_today ? 'disabled' : ''}
                    >
                        ${habit.completed_today ? 'Complété' : 'Valider'}
                    </button>
                </div>
            </div>
        `).join('');
        
        // Update mini profile if we are in habits view
        updateMiniStats(habits);
    };

    const updateMiniStats = (habits) => {
        const totalCompletions = habits.reduce((acc, h) => acc + h.history.length, 0);
        const statusEl = document.getElementById('mini-status');
        if (totalCompletions > 50) statusEl.textContent = "Maître de la discipline !";
        else if (totalCompletions > 20) statusEl.textContent = "Sur la bonne voie !";
        else statusEl.textContent = "C'est un bon début !";
    };

    const loadExercises = async () => {
        const res = await fetch('/api/exercises');
        const exercises = await res.json();
        const exContainer = document.getElementById('exercises-container');
        exContainer.innerHTML = exercises.map(ex => `
            <div class="exercise-card">
                <div class="exercise-icon">${ex.icon}</div>
                <h3>${ex.name}</h3>
                <p style="color: rgba(255,255,255,0.8)">${ex.desc}</p>
            </div>
        `).join('');
    };

    const loadProfile = async () => {
        const res = await fetch('/api/profile');
        const profile = await res.json();
        document.getElementById('prof-total-habits').textContent = profile.total_habits;
        document.getElementById('prof-total-success').textContent = profile.total_completions;
    };

    habitForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('habit-name').value,
            goal: document.getElementById('habit-goal').value,
            description: document.getElementById('habit-desc').value
        };
        await fetch('/api/habits', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        habitForm.reset();
        loadHabits();
    });

    window.deleteHabit = async (id) => {
        if (confirm('Supprimer définitivement cette habitude ?')) {
            await fetch(`/api/habits/${id}`, { method: 'DELETE' });
            loadHabits();
        }
    };

    window.completeHabit = async (id) => {
        const res = await fetch(`/api/habits/${id}/complete`, { method: 'POST' });
        if (res.ok) {
            confettiEffect();
            loadHabits();
        }
    };

    const confettiEffect = () => {
        // Simple visual feedback could be added here if needed
        console.log("Victoire !");
    };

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
            const dateStr = date.toISOString().split('T')[0];
            const isCompleted = habit.history.includes(dateStr);
            
            const dayEl = document.createElement('div');
            dayEl.className = `calendar-day ${isCompleted ? 'completed' : ''} ${i === 0 ? 'today' : ''}`;
            dayEl.textContent = date.getDate();
            grid.appendChild(dayEl);
        }
        modal.style.display = 'block';
    };

    closeModal.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; };

    loadHabits();
});
