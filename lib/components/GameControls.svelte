<script>
  let { gameState, startGame, cashOut, resetGame } = $props()

  function updateBetAmount(event) {
    gameState.betAmount = Number(event.target.value)
  }

  function updateDifficulty(event) {
    gameState.difficulty = event.target.value
  }

  function toggleAutoStop() {
    gameState.autoStop = !gameState.autoStop
  }

  function updateAutoStopLevel(event) {
    gameState.autoStopLevel = Number(event.target.value)
  }
</script>

<div class="bg-gray-800 border border-cyan-500/30 rounded-lg p-6 mb-4">
  <h2 class="text-xl font-bold mb-4 text-cyan-400">MAX TOWER</h2>

  <div class="space-y-4">
    <div>
      <label for="bet-amount" class="block text-sm font-medium text-gray-300 mb-1">
        Bet Amount
      </label>
      <input
        id="bet-amount"
        type="number"
        value={gameState.betAmount}
        oninput={updateBetAmount}
        disabled={gameState.gameStatus === 'playing'}
        class="w-full p-2 rounded bg-gray-700 border border-gray-600 text-white focus:border-cyan-400 focus:outline-none"
      />
    </div>

    <div>
      <label for="difficulty" class="block text-sm font-medium text-gray-300 mb-1">
        Difficulty
      </label>
      <select
        id="difficulty"
        value={gameState.difficulty}
        onchange={updateDifficulty}
        disabled={gameState.gameStatus === 'playing'}
        class="w-full p-2 rounded bg-gray-700 border border-gray-600 text-white focus:border-cyan-400 focus:outline-none"
      >
        <option value="easy">Easy (3 bombs)</option>
        <option value="medium">Medium (4 bombs)</option>
        <option value="hard">Hard (5 bombs)</option>
      </select>
    </div>

    <div class="flex items-center space-x-2">
      <input
        id="auto-stop"
        type="checkbox"
        checked={gameState.autoStop}
        onchange={toggleAutoStop}
        disabled={gameState.gameStatus === 'playing'}
        class="w-4 h-4 text-cyan-400 bg-gray-700 border-gray-600 rounded focus:ring-cyan-400"
      />
      <label for="auto-stop" class="text-sm font-medium text-gray-300">
        Auto Stop
      </label>
    </div>

    {#if gameState.autoStop}
      <div>
        <label for="auto-stop-level" class="block text-sm font-medium text-gray-300 mb-1">
          Stop at Level
        </label>
        <input
          id="auto-stop-level"
          type="number"
          min="1"
          max="12"
          value={gameState.autoStopLevel}
          oninput={updateAutoStopLevel}
          disabled={gameState.gameStatus === 'playing'}
          class="w-full p-2 rounded bg-gray-700 border border-gray-600 text-white focus:border-cyan-400 focus:outline-none"
        />
      </div>
    {/if}

    <div class="pt-4 space-y-2">
      {#if gameState.gameStatus === 'idle'}
        <button
          onclick={startGame}
          disabled={gameState.betAmount > gameState.balance}
          class="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded transition-colors"
        >
          Start Game
        </button>
      {/if}

      {#if gameState.gameStatus === 'playing'}
        <button
          onclick={cashOut}
          class="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          Cash Out ({(gameState.betAmount * gameState.totalMultiplier).toFixed(2)})
        </button>
      {/if}

      {#if gameState.gameStatus === 'won' || gameState.gameStatus === 'lost'}
        <button
          onclick={resetGame}
          class="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          New Game
        </button>
      {/if}
    </div>
  </div>
</div>
