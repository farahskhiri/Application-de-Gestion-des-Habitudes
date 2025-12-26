from flask import Flask, render_template, request, jsonify
from src.storage import HabitStorage
from src.stats import HabitStats
from datetime import datetime, timedelta

app = Flask(__name__)
storage = HabitStorage()

DEFAULT_HABITS = [
    {"id": "def-1", "name": "🧘 Méditation", "description": "Calmer l'esprit", "goal": "10 min", "created_at": "2025-01-01"},
    {"id": "def-2", "name": "💧 Hydratation", "description": "Boire de l'eau", "goal": "2 Litres", "created_at": "2025-01-01"},
    {"id": "def-3", "name": "📚 Lecture", "description": "Lire quelques pages", "goal": "15 pages", "created_at": "2025-01-01"},
    {"id": "def-4", "name": "🏃 Sport", "description": "Activité physique", "goal": "30 min", "created_at": "2025-01-01"}
]

def ensure_default_habits():
    data = storage.load_data()
    if not data['habits']:
        data['habits'] = DEFAULT_HABITS
        storage.save_data(data)

@app.route('/')
def index():
    ensure_default_habits()
    return render_template('index.html')

@app.route('/api/habits', methods=['GET'])
def get_habits():
    data = storage.load_data()
    habits = data['habits']
    completions = data['completions']
    
    for habit in habits:
        habit['streak'] = HabitStats.calculate_streak(habit['id'], completions)
        habit['weekly_rate'] = HabitStats.calculate_success_rate(habit['id'], completions, 7)
        habit['monthly_rate'] = HabitStats.calculate_success_rate(habit['id'], completions, 30)
        
        today = datetime.now().strftime('%Y-%m-%d')
        habit['completed_today'] = habit['id'] in completions and today in completions[habit['id']]
        habit['history'] = completions.get(habit['id'], [])
        
    return jsonify(habits)

@app.route('/api/habits', methods=['POST'])
def add_habit():
    new_habit_data = request.json
    data = storage.load_data()
    
    import uuid
    habit_id = str(uuid.uuid4())[:8]
    new_habit = {
        "id": habit_id,
        "name": new_habit_data['name'],
        "description": new_habit_data['description'],
        "goal": new_habit_data['goal'],
        "created_at": datetime.now().strftime('%Y-%m-%d')
    }
    data['habits'].append(new_habit)
    storage.save_data(data)
    return jsonify(new_habit), 201

@app.route('/api/habits/<habit_id>/complete', methods=['POST'])
def complete_habit(habit_id):
    data = storage.load_data()
    today = datetime.now().strftime('%Y-%m-%d')
    
    if habit_id not in data['completions']:
        data['completions'][habit_id] = []
    
    if today not in data['completions'][habit_id]:
        data['completions'][habit_id].append(today)
        storage.save_data(data)
        return jsonify({"status": "success", "message": "Habit completed for today"}), 200
    
    return jsonify({"status": "error", "message": "Already completed"}), 400

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
