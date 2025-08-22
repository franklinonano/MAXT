<script>
  let { gameState } = $props()
</script>

<div class="bg-gray-800 border border-cyan-500/30 rounded-lg p-6">
  <h3 class="text-lg font-bold mb-4 text-cyan-400">Game Stats</h3>
  
  <div class="space-y-3">
    <div class="flex justify-between">
      <span class="text-gray-300">Balance:</span>
      <span class="text-white font-bold">{gameState.balance.toFixed(2)}</span>
    </div>
    
    <div class="flex justify-between">
      <span class="text-gray-300">Current Level:</span>
      <span class="text-white font-bold">{gameState.currentLevel}</span>
    </div>
    
    <div class="flex justify-between">
      <span class="text-gray-300">Multiplier:</span>
      <span class="text-green-400 font-bold">{gameState.totalMultiplier.toFixed(2)}x</span>
    </div>
    
    <div class="flex justify-between">
      <span class="text-gray-300">Potential Win:</span>
      <span class="text-cyan-400 font-bold">
        {(gameState.betAmount * gameState.totalMultiplier).toFixed(2)}
      </span>
    </div>
  </div>

  {#if gameState.serverSeed}
    <div class="mt-4 pt-4 border-t border-gray-700">
      <h4 class="text-sm font-bold mb-2 text-cyan-400">Provably Fair</h4>
      <div class="text-xs text-gray-400 space-y-1">
        <div>Server: {gameState.serverSeed.slice(0, 8)}...</div>
        <div>Client: {gameState.clientSeed}</div>
        <div>Nonce: {gameState.nonce}</div>
      </div>
    </div>
  {/if}
</div>
