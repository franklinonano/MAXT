<script>
  let { gameState, onBetStart, onCashOut } = $props();
  
  let betAmount = $state(10.00);
  let selectedDifficulty = $state('medium');
  let autoEnabled = $state(false);

  function handleStartGame() {
    const autoSettings = {
      enabled: autoEnabled,
      stopOnWin: false,
      stopOnLoss: false,
      maxWins: 0,
      maxLosses: 0
    };
    
    onBetStart(betAmount, selectedDifficulty, autoSettings);
  }

  function handleCashOut() {
    onCashOut();
  }

  $effect(() => {
    // Update bet amount when game state changes
    if (gameState.currentBet) {
      betAmount = gameState.currentBet;
    }
  });
</script>

<div class="game-controls bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 space-y-6">
  <h3 class="text-xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
    Game Controls
  </h3>

  <!-- Balance Display -->
  <div class="balance-display text-center p-4 bg-gray-800/50 rounded-lg border border-gray-600">
    <div class="text-sm text-gray-400">Balance</div>
    <div class="text-2xl font-bold text-green-400">${gameState.balance.toFixed(2)}</div>
  </div>

  <!-- Bet Controls -->
  <div class="bet-controls space-y-4">
    <div>
      <label for="betAmount" class="block text-sm font-medium text-gray-300 mb-2">Bet Amount</label>
      <input
        id="betAmount"
        type="number"
        bind:value={betAmount}
        min="1"
        max={gameState.balance}
        step="0.01"
        disabled={gameState.gameStatus === 'playing'}
        class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
      />
    </div>

    <div>
      <label for="difficulty" class="block text-sm font-medium text-gray-300 mb-2">Difficulty</label>
      <select
        id="difficulty"
        bind:value={selectedDifficulty}
        disabled={gameState.gameStatus === 'playing'}
        class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
      >
        <option value="easy">Easy (1 bomb)</option>
        <option value="medium">Medium (2 bombs)</option>
        <option value="hard">Hard (3 bombs)</option>
      </select>
    </div>
  </div>

  <!-- Game Actions -->
  <div class="game-actions space-y-3">
    {#if gameState.gameStatus === 'idle' || gameState.gameStatus === 'finished'}
      <button
        onclick={handleStartGame}
        disabled={betAmount > gameState.balance || betAmount <= 0}
        class="w-full py-3 px-4 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold rounded-lg transition-all duration-200 disabled:cursor-not-allowed"
      >
        Start Climbing ({selectedDifficulty})
      </button>
    {:else if gameState.gameStatus === 'playing'}
      <button
        onclick={handleCashOut}
        class="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold rounded-lg transition-all duration-200"
      >
        Cash Out (${(gameState.currentBet * gameState.currentMultiplier).toFixed(2)})
      </button>
    {/if}
  </div>

  <!-- Auto Settings -->
  <div class="auto-settings">
    <label class="flex items-center space-x-2">
      <input
        type="checkbox"
        bind:checked={autoEnabled}
        disabled={gameState.gameStatus === 'playing'}
        class="rounded border-gray-600 bg-gray-800 text-cyan-500 focus:ring-cyan-500"
      />
      <span class="text-sm text-gray-300">Auto Play</span>
    </label>
  </div>

  <!-- Provably Fair -->
  {#if gameState.currentRound?.provablyFair}
    <div class="provably-fair bg-gray-800/30 rounded-lg p-3 border border-gray-700">
      <div class="text-xs text-gray-400 mb-2">Provably Fair</div>
      <div class="text-xs font-mono text-gray-300 space-y-1">
        <div>Server: {gameState.currentRound.provablyFair.serverSeed.substring(0, 16)}...</div>
        <div>Client: {gameState.currentRound.provablyFair.clientSeed}</div>
        <div>Nonce: {gameState.currentRound.provablyFair.nonce}</div>
      </div>
    </div>
  {/if}
</div>
