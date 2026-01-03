from flask import Flask, render_template, request, jsonify
from src.storage import HabitStorage
from src.stats import HabitStats
from datetime import datetime, timedelta

app = Flask(__name__)
storage = HabitStorage()

DEFAULT_HABITS = [
    {"id": "def-1", "name": "🧘 Méditation", "goal": "10 min", "created_at": "2025-01-01"},
    {"id": "def-2", "name": "💧 Eau (2L)", "goal": "2 Litres", "created_at": "2025-01-01"},
    {"id": "def-3", "name": "📚 Lecture", "goal": "15 pages", "created_at": "2025-01-01"},
    {"id": "def-4", "name": "🏃 Sport", "goal": "30 min", "created_at": "2025-01-01"},
    {"id": "def-5", "name": "🚶 Marche (1km)", "goal": "1 km", "created_at": "2025-01-01"}
]

@app.route('/api/stats', methods=['GET'])
def get_global_stats():
    data = storage.load_data()
    completions = data['completions']
    
    total_completions = sum(len(c) for c in completions.values())
    
    # Streaks and rates for global calculation
    all_streaks = []
    all_rates = []
    for habit in data['habits']:
        all_streaks.append(HabitStats.calculate_streak(habit['id'], completions))
        all_rates.append(HabitStats.calculate_success_rate(habit['id'], completions, 30))
    
    avg_streak = sum(all_streaks) / len(all_streaks) if all_streaks else 0
    avg_rate = sum(all_rates) / len(all_rates) if all_rates else 0
    
    return jsonify({
        "total_checkins": total_completions,
        "avg_streak": round(avg_streak, 1),
        "avg_rate": round(avg_rate, 1)
    })

HOME_EXERCISES = [
    {"name": "Pompes", "desc": "3 séries de 10", "icon": "💪", "video": "https://www.youtube.com/embed/IODxDxX7oi4", "category": "Force", "level": "Débutant"},
    {"name": "Squats", "desc": "3 séries de 15", "icon": "🦵", "video": "https://www.youtube.com/embed/aclHkVaku9U", "category": "Jambes", "level": "Débutant"},
    {"name": "Planche", "desc": "3 x 30 secondes", "icon": "🧘", "video": "https://www.youtube.com/embed/ASVnJTKGPb8", "category": "Gainage", "level": "Intermédiaire"},
    {"name": "Fentes", "desc": "2 séries de 12", "icon": "🏃", "video": "https://www.youtube.com/embed/L8XN_m_rOEc", "category": "Jambes", "level": "Débutant"}
]

RECIPES = [
    {"name": "Salade Quinoa", "time": "15 min", "goal": "Santé", "desc": "Frais et nutritif : Quinoa, concombres, tomates cerises et feta."},
    {"name": "Smoothie Vert", "time": "5 min", "goal": "Energie", "desc": "Boost vitaminé : Épinards, pomme verte, gingembre et eau de coco."},
    {"name": "Poulet Grillé", "time": "20 min", "goal": "Muscle", "desc": "Riche en protéines : Filet de poulet aux herbes de Provence et haricots verts."},
    {"name": "Avocado Toast", "time": "10 min", "goal": "Santé", "desc": "Simple et délicieux : Pain complet, avocat écrasé, œuf poché et piment."},
    {"name": "Omelette Légère", "time": "12 min", "goal": "Energie", "desc": "Riche en fer : 3 œufs, pousses d'épinards et champignons de Paris."},
    {"name": "Bol d'Avoine", "time": "8 min", "goal": "Santé", "desc": "Petit-déjeuner parfait : Flocons d'avoine, lait d'amande, baies et miel."},
    {"name": "Saumon Vapeur", "time": "15 min", "goal": "Muscle", "desc": "Oméga-3 essentiels : Pavé de saumon, brocolis et riz complet."}
]

NUTRITION_TIPS = [
    {"category": "Assiette 🍽️", "title": "Assiette équilibrée", "text": "Répartition idéale : 1/2 légumes, 1/4 protéines, 1/4 glucides et bonnes graisses."},
    {"category": "Hydratation 💧", "title": "Hydratation", "text": "Buvez au moins 2L d'eau par jour. Rappels : un verre au réveil et avant chaque repas."},
    {"category": "Timing ⏰", "title": "Timing des repas", "text": "Glucides complexes 2-3h avant le sport. Protéines et glucides simples 30-60 min après."},
    {"category": "Snacks 🍎", "title": "Choix de snacks sains", "text": "Amandes, fruits frais ou yaourt nature au lieu de produits industriels."},
    {"category": "Alertes ⚠️", "title": "Erreurs courantes", "text": "Sauter les repas ralentit le métabolisme. Évitez l'excès de sucre et le grignotage tardif."},
    {"category": "Objectifs 🔥", "title": "Nutrition par objectif", "text": "Perte: déficit léger. Muscle: surplus protéiné. Maintien: équilibre calorique."},
    {"category": "Sport 🏋️", "title": "Avant / Après sport", "text": "Énergie avant (banane), récupération après (poulet, poisson ou légumineuses)."},
    {"category": "Portions 🧂", "title": "Contrôle des portions", "text": "Main = repère. Paume pour protéines, poing pour légumes, pouce pour graisses."},
    {"category": "Calories 📊", "title": "Calories simplifiées", "text": "Focus sur la densité nutritionnelle plutôt que le comptage obsessionnel."},
    {"category": "Profil 🌱", "title": "Conseils personnalisés", "text": "Écoutez vos signaux de faim et adaptez vos apports selon votre activité réelle."}
]

DAILY_MEALS = [
    {"category": "🍳 Petit-déjeuner (5–10 min)", "items": [
        {"name": "🥚 Omelette express", "desc": "Œufs + fromage frais + pain"},
        {"name": "🥣 Yaourt & fruits", "desc": "Yaourt nature + banane / pomme + avoine"},
        {"name": "🍞 Toast healthy", "desc": "Pain toasté + beurre de cacahuète ou fromage"},
        {"name": "🍌 Smoothie rapide", "desc": "Lait ou yaourt + banane + dattes"}
    ]},
    {"category": "🥗 Déjeuner / Dîner (10–15 min)", "items": [
        {"name": "🍗 Poulet grillé rapide", "desc": "Poulet + salade + pain"},
        {"name": "🍝 Pâtes au thon", "desc": "Pâtes + thon + tomate"},
        {"name": "🌯 Wrap express", "desc": "Galette + œuf ou poulet + légumes"},
        {"name": "🥚 Œufs brouillés", "desc": "Œufs + légumes sautés"}
    ]},
    {"category": "🍎 Snacks Healthy (5 min)", "items": [
        {"name": "🍏 Fruit + amandes", "desc": "Simple et efficace"},
        {"name": "🥪 Mini sandwich", "desc": "Pain + fromage ou thon"},
        {"name": "🥛 Milkshake simple", "desc": "Lait + banane"},
        {"name": "🧀 Fromage + pain", "desc": "Classique healthy"}
    ]},
    {"category": "🏋️ Avant / Après Sport", "items": [
        {"name": "⚡ Avant sport", "desc": "Banane, dattes, toast"},
        {"name": "💪 Après sport", "desc": "Œufs, yaourt, poulet"}
    ]}
]

@app.route('/api/daily-meals', methods=['GET'])
def get_daily_meals():
    return jsonify(DAILY_MEALS)


@app.route('/api/help', methods=['GET'])
def get_help():
    HELP_TIPS = [
        {"category": "Sommeil 😴", "title": "Repos Réparateur", "text": "Dormir 7-8h est crucial pour la récupération musculaire et mentale."},
        {"category": "Consistance 📈", "title": "Discipline Quotidienne", "text": "Mieux vaut 10 min par jour que 2h une fois par semaine."},
        {"category": "Santé 🏥", "title": "Prise de Médicaments", "text": "Prenez vos médicaments à heures fixes pour maximiser l'efficacité."}
    ]
    return jsonify(HELP_TIPS)

@app.route('/api/meds', methods=['GET', 'POST', 'DELETE'])
def manage_meds():
    data = storage.load_data()
    if 'meds' not in data:
        data['meds'] = [
            {"id": "med-1", "name": "Vitamines", "dosage": "1 gélule", "time": "08:00", "active": True},
            {"id": "med-2", "name": "Magnésium", "dosage": "1 sachet", "time": "20:00", "active": True}
        ]
        storage.save_data(data)

    if request.method == 'GET':
        return jsonify(data['meds'])
    
    if request.method == 'POST':
        new_med = request.json
        import uuid
        new_med['id'] = str(uuid.uuid4())[:8]
        if 'active' not in new_med: new_med['active'] = True
        data['meds'].append(new_med)
        storage.save_data(data)
        return jsonify(new_med), 201

    return jsonify({"status": "error"}), 400

@app.route('/api/meds/<med_id>/toggle', methods=['POST'])
def toggle_med(med_id):
    data = storage.load_data()
    for med in data.get('meds', []):
        if med['id'] == med_id:
            med['active'] = not med.get('active', True)
            storage.save_data(data)
            return jsonify(med)
    return jsonify({"status": "error"}), 404

@app.route('/api/meds/<med_id>', methods=['DELETE'])
def delete_med(med_id):
    data = storage.load_data()
    data['meds'] = [m for m in data.get('meds', []) if m['id'] != med_id]
    storage.save_data(data)
    return jsonify({"status": "success"})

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
        "goal": new_habit_data['goal'],
        "created_at": datetime.now().strftime('%Y-%m-%d')
    }
    data['habits'].append(new_habit)
    storage.save_data(data)
    return jsonify(new_habit), 201

@app.route('/api/habits/<habit_id>', methods=['DELETE'])
def delete_habit(habit_id):
    data = storage.load_data()
    data['habits'] = [h for h in data['habits'] if h['id'] != habit_id]
    if habit_id in data['completions']:
        del data['completions'][habit_id]
    storage.save_data(data)
    return jsonify({"status": "success"}), 200

@app.route('/api/habits/<habit_id>/toggle', methods=['POST'])
def toggle_habit(habit_id):
    data = storage.load_data()
    today = datetime.now().strftime('%Y-%m-%d')
    
    if habit_id not in data['completions']:
        data['completions'][habit_id] = []
    
    if today in data['completions'][habit_id]:
        data['completions'][habit_id].remove(today)
        storage.save_data(data)
        return jsonify({"status": "uncompleted", "message": "Habit cancelled for today"}), 200
    else:
        data['completions'][habit_id].append(today)
        storage.save_data(data)
        return jsonify({"status": "completed", "message": "Habit completed for today"}), 200

@app.route('/api/exercises', methods=['GET'])
def get_exercises():
    return jsonify(HOME_EXERCISES)

@app.route('/api/profile', methods=['GET', 'POST'])
def profile():
    data = storage.load_data()
    if 'user' not in data:
        data['user'] = {"name": "Utilisateur", "email": "", "phone": "", "role": "Membre Pro"}
    
    if request.method == 'POST':
        update = request.json
        data['user'].update(update)
        storage.save_data(data)
        return jsonify(data['user'])
        
    total_habits = len(data['habits'])
    total_completions = sum(len(c) for c in data['completions'].values())
    return jsonify({
        "info": data['user'],
        "total_habits": total_habits,
        "total_completions": total_completions
    })
# ---------------- Recettes avancées ---------------- #

@app.route('/api/recipes', methods=['GET'])
def get_recipes():
    return jsonify(RECIPES)

# ❤️ Favoris recettes
@app.route('/api/recipes/favorite/<name>', methods=['POST'])
def toggle_recipe_favorite(name):
    data = storage.load_data()
    data.setdefault('favorites', [])

    if name in data['favorites']:
        data['favorites'].remove(name)
        status = "removed"
    else:
        data['favorites'].append(name)
        status = "added"

    storage.save_data(data)
    return jsonify({"status": status, "favorites": data['favorites']})

# ✔️ Consommée aujourd'hui
@app.route('/api/recipes/consume', methods=['POST'])
def consume_recipe():
    data = storage.load_data()
    today = datetime.now().strftime('%Y-%m-%d')
    recipe = request.json

    data.setdefault('meals_log', {})
    data['meals_log'].setdefault(today, [])

    # éviter doublon
    if recipe['name'] not in [r['name'] for r in data['meals_log'][today]]:
        data['meals_log'][today].append(recipe)

    storage.save_data(data)
    return jsonify({"status": "consumed", "today_meals": data['meals_log'][today]})

# 📊 Stats nutrition journalières
@app.route('/api/recipes/stats', methods=['GET'])
def recipes_stats():
    data = storage.load_data()
    today = datetime.now().strftime('%Y-%m-%d')
    meals_today = data.get('meals_log', {}).get(today, [])
    goals = list(set(m.get('goal', '') for m in meals_today))
    return jsonify({
        "meals_today": len(meals_today),
        "goals": goals
    })

# ⭐ Récupérer la liste des favoris
@app.route('/api/recipes/favorites', methods=['GET'])
def get_favorite_recipes():
    data = storage.load_data()
    return jsonify(data.get('favorites', []))

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
