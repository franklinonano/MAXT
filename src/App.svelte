<script>
  import { onMount } from 'svelte';
  import GameControls from './lib/components/GameControls.svelte';
  import TowerDisplay from './lib/components/TowerDisplay.svelte';
  import GameStats from './lib/components/GameStats.svelte';
  import { gameStore } from './lib/stores/gameStore.js';
  import { stakeEngine } from './lib/utils/stakeEngine.js';

  let gameState = $state(gameStore);
  let isLoading = $state(true);

  onMount(async () => {
    console.log('[v0] Initializing Stake Engine...');
    await stakeEngine.initialize();
    console.log('[v0] Stake Engine initialized successfully');
    isLoading = false;
  });

  function handleBetStart(betAmount, difficulty, autoSettings) {
    console.log('[v0] Starting new tower game:', { betAmount, difficulty, autoSettings });
    gameStore.startGame(betAmount, difficulty, autoSettings);
  }

  function handleBlockClick(level, blockIndex) {
    if (gameState.gameStatus !== 'playing') return;
    
    console.log('[v0] Block clicked:', { level, blockIndex });
    gameStore.revealBlock(level, blockIndex);
  }

  function handleCashOut() {
    console.log('[v0] Player cashing out at level:', gameState.currentLevel);
    gameStore.cashOut();
  }
</script>

<div class="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
  <div class="container mx-auto px-4 py-8">
    <header class="text-center mb-8">
      <h1 class="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">
        MAX TOWER
      </h1>
      <p class="text-gray-400">Climb the tower, avoid the bombs, win big!</p>
    </header>

    {#if isLoading}
      <div class="flex items-center justify-center h-64">
        <div class="text-cyan-400 text-xl">Loading Stake Engine...</div>
      </div>
    {:else}
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Game Controls -->
        <div class="lg:col-span-1">
          <GameControls 
            {gameState}
            onBetStart={handleBetStart}
            onCashOut={handleCashOut}
          />
        </div>

        <!-- Tower Display -->
        <div class="lg:col-span-1">
          <TowerDisplay 
            {gameState}
            onBlockClick={handleBlockClick}
          />
        </div>

        <!-- Game Stats -->
        <div class="lg:col-span-1">
          <GameStats {gameState} />
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  :global(body) {
    margin: 0;
    font-family: 'Inter', sans-serif;
    background: #0a0a0a;
    color: #ffffff;
  }
</style>
