from datetime import datetime, timedelta

class HabitStats:
    @staticmethod
    def calculate_streak(habit_id, completions):
        if habit_id not in completions or not completions[habit_id]:
            return 0
        
        dates = sorted([datetime.strptime(d, '%Y-%m-%d').date() for d in completions[habit_id]], reverse=True)
        today = datetime.now().date()
        
        streak = 0
        current_date = today
        
        # Check if completed today or yesterday to maintain streak
        if dates and (dates[0] == today or dates[0] == today - timedelta(days=1)):
            if dates[0] == today - timedelta(days=1):
                current_date = today - timedelta(days=1)
            
            for date in dates:
                if date == current_date:
                    streak += 1
                    current_date -= timedelta(days=1)
                elif date > current_date:
                    continue
                else:
                    break
        return streak

    @staticmethod
    def calculate_success_rate(habit_id, completions, days=7):
        if habit_id not in completions or not completions[habit_id]:
            return 0.0
        
        today = datetime.now().date()
        start_date = today - timedelta(days=days)
        
        relevant_completions = [
            d for d in completions[habit_id] 
            if datetime.strptime(d, '%Y-%m-%d').date() > start_date
        ]
        
        return (len(relevant_completions) / days) * 100
