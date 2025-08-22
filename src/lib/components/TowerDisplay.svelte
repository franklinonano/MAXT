<script>
  let { gameState, onBlockClick } = $props();

  function handleBlockClick(level, blockIndex) {
    if (gameState.gameStatus === 'playing' && level === gameState.currentLevel) {
      onBlockClick(level, blockIndex);
    }
  }

  function getBlockClass(block, level) {
    let classes = 'tower-block relative w-16 h-16 rounded-lg border-2 cursor-pointer transition-all duration-300 ';
    
    if (block.revealed) {
      if (block.isBomb) {
        classes += 'bg-red-600 border-red-400 shadow-lg shadow-red-500/50 ';
      } else {
        classes += 'bg-green-600 border-green-400 shadow-lg shadow-green-500/50 ';
      }
    } else if (level === gameState.currentLevel && gameState.gameStatus === 'playing') {
      classes += 'bg-gray-700 border-cyan-400 hover:bg-gray-600 hover:shadow-lg hover:shadow-cyan-500/30 ';
    } else {
      classes += 'bg-gray-800 border-gray-600 ';
    }
    
    return classes;
  }
</script>

<div class="tower-container bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
  <h3 class="text-xl font-bold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
    Tower Level {gameState.currentLevel}/8
  </h3>
  
  <div class="tower-grid space-y-3">
    {#each Array.from({length: 8}).reverse() as _, levelIndex}
      {@const level = 7 - levelIndex}
      <div class="level-row flex justify-center gap-2">
        <div class="level-indicator text-sm text-gray-400 w-8 flex items-center justify-center">
          {level + 1}
        </div>
        
        <div class="blocks-row flex gap-2">
          {#each gameState.towerBlocks[level] || Array.from({length: 4}) as block, blockIndex}
            <button
              class={getBlockClass(block || {}, level)}
              onclick={() => handleBlockClick(level, blockIndex)}
              disabled={gameState.gameStatus !== 'playing' || level !== gameState.currentLevel}
            >
              {#if block?.revealed}
                {#if block.isBomb}
                  <div class="flex items-center justify-center h-full text-2xl">💣</div>
                {:else}
                  <div class="flex flex-col items-center justify-center h-full text-xs">
                    <div class="text-white font-bold">{block.multiplier?.toFixed(1)}x</div>
                  </div>
                {/if}
              {:else if level === gameState.currentLevel && gameState.gameStatus === 'playing'}
                <div class="flex items-center justify-center h-full text-cyan-400">?</div>
              {/if}
            </button>
          {/each}
        </div>
      </div>
    {/each}
  </div>

  {#if gameState.gameStatus === 'playing'}
    <div class="mt-6 text-center">
      <div class="text-2xl font-bold text-green-400 mb-2">
        Current Multiplier: {gameState.currentMultiplier.toFixed(2)}x
      </div>
      <div class="text-lg text-gray-300">
        Potential Win: ${(gameState.currentBet * gameState.currentMultiplier).toFixed(2)}
      </div>
    </div>
  {/if}
</div>

<style>
  .tower-block {
    min-width: 4rem;
    min-height: 4rem;
  }
  
  .tower-block:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
</style>
