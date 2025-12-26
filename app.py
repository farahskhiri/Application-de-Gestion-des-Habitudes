from flask import Flask, render_template, request, jsonify
from src.storage import HabitStorage
from src.stats import HabitStats
from datetime import datetime

app = Flask(__name__)
storage = HabitStorage()

@app.route('/')
def index():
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
        
    return jsonify(habits)

@app.route('/api/habits', methods=['POST'])
def add_habit():
    new_habit_data = request.json
    data = storage.load_data()
    
    habit_id = str(len(data['habits']) + 1)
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
