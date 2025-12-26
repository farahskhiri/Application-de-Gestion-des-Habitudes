document.addEventListener('DOMContentLoaded', () => {
    const habitForm = document.getElementById('habit-form');
    const container = document.getElementById('habits-container');
    const modal = document.getElementById('history-modal');
    const closeModal = document.querySelector('.close-modal');
    const calendarGrid = document.getElementById('calendar-grid');
    const modalTitle = document.getElementById('modal-habit-name');
    
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('fr-FR', { 
        weekday: 'long', day: 'numeric', month: 'long' 
    });

    const loadHabits = async () => {
        const res = await fetch('/api/habits');
        const habits = await res.json();
        
        container.innerHTML = habits.map(habit => `
            <div class="habit-card">
                <div class="habit-info">
                    <h3>${habit.name}</h3>
                    <p>${habit.description || 'Pas de description'} • <b>${habit.goal}</b></p>
                    <div class="stats">
                        <div class="stat-item streak">🔥 ${habit.streak} jours</div>
                        <div class="stat-item">📈 ${habit.weekly_rate.toFixed(0)}%</div>
                    </div>
                </div>
                <div class="actions">
                    <button onclick="showHistory('${habit.id}', '${habit.name.replace(/'/g, "\\'")}')" class="history-btn" title="Voir l'historique">📅</button>
                    <button 
                        onclick="completeHabit('${habit.id}')" 
                        class="complete-btn ${habit.completed_today ? 'done' : ''}"
                        ${habit.completed_today ? 'disabled' : ''}
                    >
                        ${habit.completed_today ? 'Gagné !' : 'Valider'}
                    </button>
                </div>
            </div>
        `).join('');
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

    window.completeHabit = async (id) => {
        const res = await fetch(`/api/habits/${id}/complete`, { method: 'POST' });
        if (res.ok) loadHabits();
    };

    window.showHistory = async (id, name) => {
        const res = await fetch('/api/habits');
        const habits = await res.json();
        const habit = habits.find(h => h.id === id);
        
        modalTitle.textContent = `Historique : ${name}`;
        calendarGrid.innerHTML = '';
        
        const today = new Date();
        const historyDates = habit.history;

        // Générer les 28 derniers jours
        for (let i = 27; i >= 0; i--) {
            const date = new Date();
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const isCompleted = historyDates.includes(dateStr);
            const isToday = i === 0;
            
            const dayEl = document.createElement('div');
            dayEl.className = `calendar-day ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''}`;
            dayEl.textContent = date.getDate();
            dayEl.title = dateStr;
            calendarGrid.appendChild(dayEl);
        }
        
        modal.style.display = 'block';
    };

    closeModal.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; };

    loadHabits();
});
