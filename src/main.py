import sys
import os
from datetime import datetime
from storage import HabitStorage
from stats import HabitStats

class HabitTrackerApp:
    def __init__(self):
        self.storage = HabitStorage()
        self.data = self.storage.load_data()

    def clear_screen(self):
        os.system('cls' if os.name == 'nt' else 'clear')

    def display_menu(self):
        print("\n--- Habit Tracker ---")
        print("1. Liste des habitudes")
        print("2. Ajouter une habitude")
        print("3. Marquer une habitude comme complétée (Aujourd'hui)")
        print("4. Voir les statistiques")
        print("5. Quitter")
        return input("\nChoisissez une option: ")

    def list_habits(self):
        print("\n--- Mes Habitudes ---")
        if not self.data['habits']:
            print("Aucune habitude configurée.")
            return
        for i, habit in enumerate(self.data['habits']):
            streak = HabitStats.calculate_streak(habit['id'], self.data['completions'])
            print(f"{i+1}. {habit['name']} - {habit['goal']} (Série actuelle: {streak} jours)")

    def add_habit(self):
        name = input("Nom de l'habitude: ")
        description = input("Description: ")
        goal = input("Objectif (ex: 30 min, 2 litres): ")
        
        habit_id = str(len(self.data['habits']) + 1)
        new_habit = {
            "id": habit_id,
            "name": name,
            "description": description,
            "goal": goal,
            "created_at": datetime.now().strftime('%Y-%m-%d')
        }
        self.data['habits'].append(new_habit)
        self.storage.save_data(self.data)
        print("Habitude ajout.!")

    def complete_habit(self):
        self.list_habits()
        if not self.data['habits']: return
        
        try:
            choice = int(input("Numéro de l'habitude complétée: ")) - 1
            habit_id = self.data['habits'][choice]['id']
            today = datetime.now().strftime('%Y-%m-%d')
            
            if habit_id not in self.data['completions']:
                self.data['completions'][habit_id] = []
            
            if today not in self.data['completions'][habit_id]:
                self.data['completions'][habit_id].append(today)
                self.storage.save_data(self.data)
                print("Bravo ! Habitude marquée pour aujourd'hui.")
            else:
                print("Déjà marqué pour aujourd'hui !")
        except (ValueError, IndexError):
            print("Choix invalide.")

    def view_stats(self):
        self.list_habits()
        if not self.data['habits']: return
        
        try:
            choice = int(input("Choisir une habitude pour les détails: ")) - 1
            habit = self.data['habits'][choice]
            habit_id = habit['id']
            
            streak = HabitStats.calculate_streak(habit_id, self.data['completions'])
            weekly_rate = HabitStats.calculate_success_rate(habit_id, self.data['completions'], 7)
            monthly_rate = HabitStats.calculate_success_rate(habit_id, self.data['completions'], 30)
            
            print(f"\n--- Stats pour {habit['name']} ---")
            print(f"Série actuelle: {streak} jours")
            print(f"Taux de réussite (7 jours): {weekly_rate:.1f}%")
            print(f"Taux de réussite (30 jours): {monthly_rate:.1f}%")
        except (ValueError, IndexError):
            print("Choix invalide.")

    def run(self):
        while True:
            choice = self.display_menu()
            if choice == '1': self.list_habits()
            elif choice == '2': self.add_habit()
            elif choice == '3': self.complete_habit()
            elif choice == '4': self.view_stats()
            elif choice == '5': break
            else: print("Option non valide.")

if __name__ == "__main__":
    app = HabitTrackerApp()
    app.run()
