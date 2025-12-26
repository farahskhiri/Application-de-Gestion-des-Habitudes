document.addEventListener('DOMContentLoaded', () => {
    const habitForm = document.getElementById('habit-form');
    const container = document.getElementById('habits-container');

    const loadHabits = async () => {
        const res = await fetch('/api/habits');
        const habits = await res.json();
        
        container.innerHTML = habits.map(habit => `
            <div class="habit-card">
                <div class="habit-info">
                    <h3>${habit.name}</h3>
                    <p>${habit.description || ''} • <b>Objectif: ${habit.goal}</b></p>
                    <div class="stats">
                        <span class="streak">🔥 ${habit.streak} jours</span>
                        <span>Semaine: ${habit.weekly_rate.toFixed(1)}%</span>
                    </div>
                </div>
                <button 
                    onclick="completeHabit('${habit.id}')" 
                    class="complete-btn ${habit.completed_today ? 'done' : ''}"
                    ${habit.completed_today ? 'disabled' : ''}
                >
                    ${habit.completed_today ? 'Complété ✓' : 'Valider'}
                </button>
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

    loadHabits();
});
