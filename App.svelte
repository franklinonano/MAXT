<script>
  import TowerBlock from './lib/components/TowerBlock.svelte'
  import GameStats from './lib/components/GameStats.svelte'
  import LiveFeed from './lib/components/LiveFeed.svelte'
  import GameControls from './lib/components/GameControls.svelte'
  import { gameStore } from './lib/stores/gameStore.js'
  import { stakeEngine } from './lib/utils/stakeEngine.js'

  let gameState = $state(gameStore)

  // Initialize game outcomes on mount
  $effect(() => {
    stakeEngine.initializeOutcomes()
  })

  function startGame() {
    if (gameState.betAmount > gameState.balance) return
    
    gameState.balance -= gameState.betAmount
    gameState.gameStatus = 'playing'
    gameState.currentLevel = 0
    gameState.totalMultiplier = 1
    gameState.isMaxTower = false
    
    // Generate provably fair game sequence
    const gameRound = stakeEngine.generateGameRound(gameState.difficulty)
    gameState.blocks = gameRound.blocks
    gameState.serverSeed = gameRound.serverSeed
    gameState.clientSeed = gameRound.clientSeed
    gameState.nonce = gameRound.nonce
  }

  function revealBlock(blockIndex) {
    if (gameState.gameStatus !== 'playing' || blockIndex !== gameState.currentLevel) return

    const block = gameState.blocks[blockIndex]
    block.revealed = true

    if (block.type === 'bomb') {
      gameState.gameStatus = 'lost'
      return
    }

    gameState.totalMultiplier *= block.multiplier
    gameState.currentLevel += 1

    // Check for MAX TOWER mode (8+ consecutive blocks)
    if (blockIndex >= 7) {
      gameState.isMaxTower = true
    }

    // Auto-stop logic
    if (gameState.autoStop && blockIndex + 1 >= gameState.autoStopLevel) {
      cashOut()
      return
    }

    // Check if reached the top
    if (blockIndex === gameState.blocks.length - 1) {
      gameState.gameStatus = 'won'
      gameState.balance += gameState.betAmount * gameState.totalMultiplier
    }
  }

  function cashOut() {
    if (gameState.gameStatus === 'playing') {
      gameState.gameStatus = 'won'
      gameState.balance += gameState.betAmount * gameState.totalMultiplier
    }
  }

  function resetGame() {
    gameState.gameStatus = 'idle'
    gameState.currentLevel = 0
    gameState.totalMultiplier = 1
    gameState.blocks = []
    gameState.isMaxTower = false
  }
</script>

<div class="min-h-screen bg-gray-900 text-white p-4">
  <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
    <!-- Game Controls -->
    <div class="lg:col-span-1">
      <GameControls 
        {gameState}
        {startGame}
        {cashOut}
        {resetGame}
      />
      <GameStats {gameState} />
    </div>

    <!-- Tower Display -->
    <div class="lg:col-span-2">
      <div class="bg-gray-800 border border-cyan-500/30 rounded-lg p-6 min-h-[600px]">
        <div class="flex flex-col items-center space-y-2">
          <div class="flex items-center gap-2 mb-4">
            <h3 class="text-2xl font-bold text-cyan-400">TOWER</h3>
            {#if gameState.isMaxTower}
              <span class="bg-pink-500 text-white px-2 py-1 rounded text-sm animate-pulse">
                MAX TOWER!
              </span>
            {/if}
          </div>

          <div class="grid grid-cols-1 gap-2 w-full max-w-md">
            {#each gameState.blocks.slice().reverse() as block, index}
              {@const actualIndex = gameState.blocks.length - 1 - index}
              <TowerBlock
                {block}
                index={actualIndex}
                isActive={actualIndex === gameState.currentLevel}
                isClickable={gameState.gameStatus === 'playing' && actualIndex === gameState.currentLevel}
                onclick={() => revealBlock(actualIndex)}
              />
            {/each}
          </div>

          {#if gameState.gameStatus === 'lost'}
            <div class="text-center mt-4">
              <div class="text-2xl font-bold text-red-400 animate-pulse">💥 BOMB HIT!</div>
              <div class="text-gray-400">You lost {gameState.betAmount} coins</div>
            </div>
          {/if}

          {#if gameState.gameStatus === 'won'}
            <div class="text-center mt-4">
              <div class="text-2xl font-bold text-green-400 animate-pulse">🎉 WIN!</div>
              <div class="text-white">You won {(gameState.betAmount * gameState.totalMultiplier).toFixed(2)} coins</div>
            </div>
          {/if}
        </div>
      </div>
    </div>

    <!-- Live Feed -->
    <div class="lg:col-span-1">
      <LiveFeed />
    </div>
  </div>
</div>

<style>
  :global(body) {
    margin: 0;
    background: #0a0a0a;
    font-family: 'Inter', sans-serif;
  }
</style>
