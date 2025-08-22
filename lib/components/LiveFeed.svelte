<script>
  let feeds = $state([
    { player: 'Player1', level: 8, multiplier: 5.15, won: true },
    { player: 'Player2', level: 3, multiplier: 1.73, won: false },
    { player: 'Player3', level: 12, multiplier: 23.31, won: true },
    { player: 'Player4', level: 6, multiplier: 2.98, won: false },
    { player: 'Player5', level: 10, multiplier: 13.79, won: true },
  ])
</script>

<div class="bg-gray-800 border border-cyan-500/30 rounded-lg p-6">
  <h3 class="text-lg font-bold mb-4 text-cyan-400">Live Feed</h3>
  
  <div class="space-y-2 max-h-96 overflow-y-auto">
    {#each feeds as feed}
      <div class="bg-gray-700 rounded p-3 text-sm">
        <div class="flex justify-between items-center">
          <span class="text-white font-medium">{feed.player}</span>
          <span class="text-xs text-gray-400">Level {feed.level}</span>
        </div>
        <div class="flex justify-between items-center mt-1">
          <span class="text-gray-300">{feed.multiplier.toFixed(2)}x</span>
          <span class="text-xs {feed.won ? 'text-green-400' : 'text-red-400'}">
            {feed.won ? 'WIN' : 'BOMB'}
          </span>
        </div>
      </div>
    {/each}
  </div>
</div>
