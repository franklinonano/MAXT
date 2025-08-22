<script lang="ts">
  import { getContext } from '../game/context';
  import TowerBlock from './TowerBlock.svelte';
  import type { EmitterEventTowerDisplay } from '../game/typesEmitterEvent';
  
  interface Props {
    onBlockClick?: (position: number) => void;
  }
  
  let { onBlockClick }: Props = $props();
  
  const context = getContext();
  
  let visible = $state(true);
  let currentMultiplier = $state(1.0);
  let gameResult = $state<'win' | 'loss' | null>(null);
  
  // Tower configuration - 8 levels, 3 blocks per level
  const TOWER_LEVELS = 8;
  const BLOCKS_PER_LEVEL = 3;
  
  // Generate tower structure
  const towerStructure = Array.from({ length: TOWER_LEVELS }, (_, level) => 
    Array.from({ length: BLOCKS_PER_LEVEL }, (_, block) => ({
      position: level * BLOCKS_PER_LEVEL + block,
      level: TOWER_LEVELS - level // Reverse for visual stacking
    }))
  );
  
  context.eventEmitter.subscribeOnMount({
    towerShow: () => {
      visible = true;
    },
    
    towerHide: () => {
      visible = false;
    },
    
    towerReset: () => {
      currentMultiplier = 1.0;
      gameResult = null;
    },
    
    towerUpdateMultiplier: (event) => {
      currentMultiplier = event.multiplier;
    },
    
    towerGameOver: (event) => {
      gameResult = event.result;
    }
  });
  
  const handleBlockClick = (position: number) => {
    if (gameResult === null && onBlockClick) {
      onBlockClick(position);
    }
  };
</script>

{#if visible}
  <div class="tower-display">
    <div class="tower-header">
      <h2>MAX TOWER</h2>
      <div class="multiplier-display">
        <span class="multiplier-label">Current Multiplier:</span>
        <span class="multiplier-value">{currentMultiplier.toFixed(2)}x</span>
      </div>
    </div>
    
    <div class="tower-container">
      {#each towerStructure as levelBlocks, levelIndex}
        <div class="tower-level" data-level={levelIndex + 1}>
          {#each levelBlocks as block}
            <TowerBlock 
              position={block.position}
              level={block.level}
              onClick={handleBlockClick}
            />
          {/each}
        </div>
      {/each}
    </div>
    
    {#if gameResult}
      <div class="game-result" class:win={gameResult === 'win'} class:loss={gameResult === 'loss'}>
        {#if gameResult === 'win'}
          <div class="result-text">🎉 YOU WIN! 🎉</div>
          <div class="result-amount">{currentMultiplier.toFixed(2)}x Multiplier</div>
        {:else}
          <div class="result-text">💥 BOOM! 💥</div>
          <div class="result-amount">Better luck next time!</div>
        {/if}
      </div>
    {/if}
  </div>
{/if}

<style>
  .tower-display {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
    background: radial-gradient(circle at center, #1a1a1a 0%, #000000 100%);
    border-radius: 15px;
    border: 2px solid #333;
    min-height: 600px;
  }
  
  .tower-header {
    text-align: center;
    margin-bottom: 20px;
  }
  
  .tower-header h2 {
    color: #00ffff;
    font-size: 28px;
    font-weight: bold;
    text-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
    margin: 0 0 10px 0;
  }
  
  .multiplier-display {
    display: flex;
    align-items: center;
    gap: 10px;
    justify-content: center;
  }
  
  .multiplier-label {
    color: #ccc;
    font-size: 14px;
  }
  
  .multiplier-value {
    color: #39ff14;
    font-size: 18px;
    font-weight: bold;
    text-shadow: 0 0 5px rgba(57, 255, 20, 0.5);
  }
  
  .tower-container {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: center;
  }
  
  .tower-level {
    display: flex;
    gap: 4px;
    justify-content: center;
  }
  
  .game-result {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(0, 0, 0, 0.9);
    padding: 30px;
    border-radius: 15px;
    text-align: center;
    border: 3px solid;
    animation: resultAppear 0.5s ease-out;
  }
  
  .game-result.win {
    border-color: #39ff14;
    box-shadow: 0 0 30px rgba(57, 255, 20, 0.5);
  }
  
  .game-result.loss {
    border-color: #ff007f;
    box-shadow: 0 0 30px rgba(255, 0, 127, 0.5);
  }
  
  .result-text {
    font-size: 24px;
    font-weight: bold;
    margin-bottom: 10px;
  }
  
  .game-result.win .result-text {
    color: #39ff14;
    text-shadow: 0 0 10px rgba(57, 255, 20, 0.5);
  }
  
  .game-result.loss .result-text {
    color: #ff007f;
    text-shadow: 0 0 10px rgba(255, 0, 127, 0.5);
  }
  
  .result-amount {
    font-size: 18px;
    color: #ccc;
  }
  
  @keyframes resultAppear {
    from {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.5);
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  }
</style>
