<script>
  let { gameState } = $props();
</script>

<div class="game-stats bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 space-y-6">
  <h3 class="text-xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
    Game Stats
  </h3>

  <!-- Current Game Info -->
  <div class="current-game space-y-3">
    <div class="stat-row flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
      <span class="text-gray-300">Status</span>
      <span class="font-bold text-cyan-400 capitalize">{gameState.gameStatus}</span>
    </div>
    
    <div class="stat-row flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
      <span class="text-gray-300">Current Level</span>
      <span class="font-bold text-purple-400">{gameState.currentLevel}/8</span>
    </div>
    
    <div class="stat-row flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
      <span class="text-gray-300">Multiplier</span>
      <span class="font-bold text-green-400">{gameState.currentMultiplier.toFixed(2)}x</span>
    </div>
    
    <div class="stat-row flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
      <span class="text-gray-300">Difficulty</span>
      <span class="font-bold text-orange-400 capitalize">{gameState.difficulty}</span>
    </div>
  </div>

  <!-- Game Events -->
  {#if gameState.gameEvents.length > 0}
    <div class="game-events">
      <h4 class="text-lg font-semibold text-gray-200 mb-3">Recent Events</h4>
      <div class="events-list space-y-2 max-h-48 overflow-y-auto">
        {#each gameState.gameEvents.slice(-5).reverse() as event}
          <div class="event-item p-2 bg-gray-800/20 rounded border-l-4 {
            event.type === 'bomb' ? 'border-red-500' :
            event.type === 'safe' ? 'border-green-500' :
            event.type === 'cashout' ? 'border-blue-500' : 'border-gray-500'
          }">
            <div class="text-sm text-gray-300">{event.message}</div>
            {#if event.multiplier}
              <div class="text-xs text-gray-400">Multiplier: {event.multiplier.toFixed(2)}x</div>
            {/if}
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Simulation Info -->
  {#if gameState.currentRound}
    <div class="simulation-info bg-gray-800/20 rounded-lg p-3 border border-gray-700">
      <div class="text-xs text-gray-400 mb-2">Current Round</div>
      <div class="text-sm font-mono text-gray-300">
        Simulation ID: {gameState.currentRound.simulationId}
      </div>
      <div class="text-sm font-mono text-gray-300">
        Max Payout: {gameState.currentRound.payoutMultiplier.toFixed(2)}x
      </div>
    </div>
  {/if}
</div>
