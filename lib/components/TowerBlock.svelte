<script>
  let { block, index, isActive, isClickable, onclick } = $props()

  const getBlockColor = () => {
    if (!block.revealed) {
      return isActive ? 'bg-cyan-500/50 border-cyan-400' : 'bg-gray-700 border-gray-600'
    }
    return block.type === 'bomb' ? 'bg-red-500 border-red-400' : 'bg-green-500 border-green-400'
  }

  const getBlockContent = () => {
    if (!block.revealed) {
      return isActive ? '?' : ''
    }
    return block.type === 'bomb' ? '💥' : `${block.multiplier.toFixed(2)}x`
  }
</script>

<button
  onclick={onclick}
  disabled={!isClickable}
  class="h-12 w-full border-2 rounded-lg font-bold text-white transition-all duration-200 hover:scale-105 disabled:cursor-default {getBlockColor()}"
  class:animate-pulse={isActive && !block.revealed}
  class:cursor-pointer={isClickable}
>
  <div class="flex items-center justify-center h-full">
    <span class="text-sm">Level {index + 1}</span>
    {#if getBlockContent()}
      <span class="ml-2 text-lg">{getBlockContent()}</span>
    {/if}
  </div>
</button>
