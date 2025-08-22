import csv
import json
import random
import hashlib
from typing import List, Dict, Any
import os

class TowerMathEngine:
    def __init__(self):
        self.difficulties = {
            'easy': {'bomb_count': 1, 'total_blocks': 4},
            'medium': {'bomb_count': 2, 'total_blocks': 4}, 
            'hard': {'bomb_count': 3, 'total_blocks': 4}
        }
        self.tower_height = 8
        self.base_multiplier = 1.0
        
    def calculate_multiplier(self, level: int, difficulty: str) -> float:
        """Calculate multiplier based on level reached and difficulty"""
        config = self.difficulties[difficulty]
        safe_blocks = config['total_blocks'] - config['bomb_count']
        
        # Progressive multiplier calculation
        multiplier = self.base_multiplier
        for i in range(level):
            level_risk = config['bomb_count'] / config['total_blocks']
            level_multiplier = 1 / (1 - level_risk)
            multiplier *= level_multiplier
            
        return round(multiplier, 2)
    
    def generate_tower_outcome(self, simulation_id: int, difficulty: str) -> Dict[str, Any]:
        """Generate a single tower game outcome"""
        random.seed(simulation_id)  # Deterministic based on simulation ID
        
        config = self.difficulties[difficulty]
        bomb_positions = set()
        events = []
        final_multiplier = 0.0
        levels_climbed = 0
        
        # Generate bomb positions for each level
        tower_layout = {}
        for level in range(self.tower_height):
            level_bombs = set()
            while len(level_bombs) < config['bomb_count']:
                bomb_pos = random.randint(0, config['total_blocks'] - 1)
                level_bombs.add(bomb_pos)
            tower_layout[level] = level_bombs
        
        # Simulate climbing until hitting a bomb or reaching top
        for level in range(self.tower_height):
            # Player chooses a random block (simulated)
            chosen_block = random.randint(0, config['total_blocks'] - 1)
            
            # Check if it's a bomb
            if chosen_block in tower_layout[level]:
                # Hit a bomb - game over
                events.append({
                    "index": len(events),
                    "type": "reveal",
                    "level": level,
                    "block": chosen_block,
                    "result": "bomb",
                    "gameOver": True
                })
                events.append({
                    "index": len(events),
                    "type": "finalWin",
                    "amount": final_multiplier,
                    "levelsClimbed": levels_climbed
                })
                break
            else:
                # Safe block - continue climbing
                levels_climbed += 1
                current_multiplier = self.calculate_multiplier(levels_climbed, difficulty)
                
                events.append({
                    "index": len(events),
                    "type": "reveal",
                    "level": level,
                    "block": chosen_block,
                    "result": "safe",
                    "multiplier": current_multiplier
                })
                
                # Player can cash out or continue (simulated decision)
                cash_out_chance = 0.3 + (level * 0.1)  # Increasing chance to cash out
                if random.random() < cash_out_chance or level == self.tower_height - 1:
                    # Cash out
                    final_multiplier = current_multiplier
                    events.append({
                        "index": len(events),
                        "type": "cashOut",
                        "level": level,
                        "multiplier": final_multiplier
                    })
                    events.append({
                        "index": len(events),
                        "type": "finalWin",
                        "amount": final_multiplier,
                        "levelsClimbed": levels_climbed
                    })
                    break
        
        return {
            "id": simulation_id,
            "payoutMultiplier": final_multiplier,
            "events": events,
            "criteria": difficulty,
            "levelsClimbed": levels_climbed,
            "towerLayout": {str(k): list(v) for k, v in tower_layout.items()}
        }
    
    def generate_simulations(self, num_simulations: int = 10000):
        """Generate simulation outcomes for all difficulties"""
        print(f"[v0] Generating {num_simulations} tower simulations...")
        
        # Create directories
        os.makedirs("library/books", exist_ok=True)
        os.makedirs("library/lookup_tables", exist_ok=True)
        
        simulation_id = 1
        
        for difficulty in self.difficulties.keys():
            print(f"[v0] Generating {difficulty} difficulty outcomes...")
            
            # Generate books (detailed outcomes)
            books_file = f"library/books/books_{difficulty}.jsonl"
            lookup_file = f"library/lookup_tables/lookUpTable_{difficulty}.csv"
            
            with open(books_file, 'w') as books, open(lookup_file, 'w', newline='') as lookup:
                csv_writer = csv.writer(lookup)
                csv_writer.writerow(['simulationId', 'probability', 'payoutMultiplier'])
                
                for i in range(num_simulations):
                    outcome = self.generate_tower_outcome(simulation_id, difficulty)
                    
                    # Write to books file
                    books.write(json.dumps(outcome) + '\n')
                    
                    # Write to lookup table
                    csv_writer.writerow([
                        simulation_id,
                        1,  # Initial probability weight
                        outcome['payoutMultiplier']
                    ])
                    
                    simulation_id += 1
            
            print(f"[v0] Generated {num_simulations} outcomes for {difficulty} difficulty")
        
        print("[v0] Tower simulation generation complete!")
        
        # Generate summary statistics
        self.generate_statistics()
    
    def generate_statistics(self):
        """Generate game statistics and RTP analysis"""
        print("[v0] Calculating game statistics...")
        
        stats = {}
        for difficulty in self.difficulties.keys():
            lookup_file = f"library/lookup_tables/lookUpTable_{difficulty}.csv"
            
            total_outcomes = 0
            total_payout = 0.0
            win_count = 0
            
            with open(lookup_file, 'r') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    total_outcomes += 1
                    payout = float(row['payoutMultiplier'])
                    total_payout += payout
                    if payout > 0:
                        win_count += 1
            
            rtp = (total_payout / total_outcomes) if total_outcomes > 0 else 0
            hit_rate = (win_count / total_outcomes) if total_outcomes > 0 else 0
            
            stats[difficulty] = {
                'rtp': round(rtp, 4),
                'hit_rate': round(hit_rate, 4),
                'total_outcomes': total_outcomes,
                'average_win': round(total_payout / win_count, 2) if win_count > 0 else 0
            }
            
            print(f"[v0] {difficulty.upper()} - RTP: {rtp:.2%}, Hit Rate: {hit_rate:.2%}")
        
        # Save statistics
        with open('library/game_statistics.json', 'w') as f:
            json.dump(stats, f, indent=2)

if __name__ == "__main__":
    engine = TowerMathEngine()
    engine.generate_simulations(1000)  # Generate 1000 simulations per difficulty
