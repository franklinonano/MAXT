<script lang="ts">
  import { getContext } from '../game/context';
  import TowerDisplay from './TowerDisplay.svelte';
  import GameControls from './GameControls.svelte';
  import { createPlayBookUtils } from '../utils/createPlayBookUtils';
  import type { BookEvent } from '../game/typesBookEvent';
  
  const context = getContext();
  const { playBookEvents } = createPlayBookUtils();
  
  let currentBet = $state(10);
  let gameInProgress = $state(false);
  let currentLevel = $state(0);
  
  // Mock book data - in real implementation this comes from Stake Engine math SDK
  const generateMockBook = (blockPosition: number, betAmount: number): BookEvent[] => {
    const level = Math.floor(blockPosition / 3);
    const isBomb = Math.random() < 0.33; // 1 in 3 chance of bomb
    const multiplier = isBomb ? 0 : 1.2 + (level * 0.3);
    
    const events: BookEvent[] = [
      {
        index: 0,
        type: 'reveal',
        position: blockPosition,
        isBomb,
        multiplier,
        gameState: isBomb ? 'exploded' : 'continue'
      }
    ];
    
    if (isBomb) {
      events.push({
        index: 1,
        type: 'setTotalWin',
        amount: 0
      });
      events.push({
        index: 2,
        type: 'finalWin',
        amount: 0
      });
      events.push({
        index: 3,
        type: 'gameEnd',
        result: 'loss',
        finalAmount: 0
      });
    }
    
    return events;
  };
  
  const generateCashoutBook = (multiplier: number, betAmount: number): BookEvent[] => {
    const winAmount = betAmount * multiplier;
    
    return [
      {
        index: 0,
        type: 'cashout',
        finalMultiplier: multiplier,
        winAmount
      },
      {
        index: 1,
        type: 'setTotalWin',
        amount: winAmount
      },
      {
        index: 2,
        type: 'finalWin',
        amount: winAmount
      },
      {
        index: 3,
        type: 'gameEnd',
        result: 'win',
        finalAmount: winAmount
      }
    ];
  };
  
  const handleStartGame = async () => {
    gameInProgress = true;
    currentLevel = 0;
    
    // Disable controls during game start
    context.eventEmitter.broadcast({ type: 'gameControlsDisable' });
    
    // Reset tower
    context.eventEmitter.broadcast({ type: 'towerReset' });
    context.eventEmitter.broadcast({ type: 'towerShow' });
    
    // Enable controls for block selection
    context.eventEmitter.broadcast({ type: 'gameControlsEnable' });
  };
  
  const handleBlockClick = async (position: number) => {
    if (!gameInProgress) return;
    
    // Disable controls during processing
    context.eventEmitter.broadcast({ type: 'gameControlsDisable' });
    
    // Generate and play book events
    const bookEvents = generateMockBook(position, currentBet);
    await playBookEvents(bookEvents);
    
    // Check if game ended
    const lastEvent = bookEvents[bookEvents.length - 1];
    if (lastEvent.type === 'gameEnd') {
      gameInProgress = false;
    } else {
      // Re-enable controls for next move
      context.eventEmitter.broadcast({ type: 'gameControlsEnable' });
      currentLevel++;
    }
  };
  
  const handleCashout = async () => {
    if (!gameInProgress) return;
    
    // Disable controls
    context.eventEmitter.broadcast({ type: 'gameControlsDisable' });
    
    // Calculate current multiplier based on level
    const multiplier = 1.2 + (currentLevel * 0.3);
    
    // Generate and play cashout book events
    const bookEvents = generateCashoutBook(multiplier, currentBet);
    await playBookEvents(bookEvents);
    
    gameInProgress = false;
  };
  
  const handleBetChange = (amount: number) => {
    currentBet = amount;
  };
</script>

<div class="game-container">
  <div class="game-header">
    <h1>MAX TOWER</h1>
    <p>Climb the tower, avoid the bombs, cash out before it's too late!</p>
  </div>
  
  <div class="game-layout">
    <div class="tower-section">
      <TowerDisplay onBlockClick={handleBlockClick} />
    </div>
    
    <div class="controls-section">
      <GameControls 
        onStartGame={handleStartGame}
        onCashout={handleCashout}
        onBetChange={handleBetChange}
      />
    </div>
  </div>
</div>

<style>
  .game-container {
    min-height: 100vh;
    background: radial-gradient(circle at center, #1a1a2e 0%, #16213e 50%, #0f0f23 100%);
    color: #fff;
    padding: 20px;
    font-family: 'Arial', sans-serif;
  }
  
  .game-header {
    text-align: center;
    margin-bottom: 30px;
  }
  
  .game-header h1 {
    font-size: 48px;
    font-weight: bold;
    color: #00ffff;
    text-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
    margin: 0 0 10px 0;
  }
  
  .game-header p {
    font-size: 18px;
    color: #ccc;
    margin: 0;
  }
  
  .game-layout {
    display: flex;
    gap: 30px;
    justify-content: center;
    align-items: flex-start;
    flex-wrap: wrap;
  }
  
  .tower-section {
    flex: 1;
    max-width: 600px;
    min-width: 400px;
  }
  
  .controls-section {
    flex: 0 0 320px;
  }
  
  @media (max-width: 768px) {
    .game-layout {
      flex-direction: column;
      align-items: center;
    }
    
    .controls-section {
      flex: none;
      width: 100%;
      max-width: 400px;
    }
  }
</style>
