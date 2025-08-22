<script lang="ts">
  import { getContext } from '../game/context';
  import type { EmitterEventTowerBlock } from '../game/typesEmitterEvent';
  
  interface Props {
    position: number;
    level: number;
    onClick?: (position: number) => void;
  }
  
  let { position, level, onClick }: Props = $props();
  
  const context = getContext();
  
  let revealed = $state(false);
  let isBomb = $state(false);
  let multiplier = $state(1);
  let exploding = $state(false);
  let highlighted = $state(false);
  
  // Subscribe to emitter events
  context.eventEmitter.subscribeOnMount({
    towerBlockReveal: (event) => {
      if (event.position === position) {
        revealed = true;
        isBomb = event.isBomb;
        multiplier = event.multiplier;
      }
    },
    
    towerBlockExplode: async (event) => {
      if (event.position === position) {
        exploding = true;
        // Wait for explosion animation
        await new Promise(resolve => setTimeout(resolve, 1000));
        exploding = false;
      }
    },
    
    towerBlockHighlight: (event) => {
      highlighted = event.position === position;
    },
    
    towerBlockReset: () => {
      revealed = false;
      isBomb = false;
      multiplier = 1;
      exploding = false;
      highlighted = false;
    }
  });
  
  const handleClick = () => {
    if (!revealed && onClick) {
      onClick(position);
    }
  };
  
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleClick();
    }
  };
</script>

<div 
  class="tower-block level-{level}"
  class:revealed
  class:bomb={isBomb}
  class:exploding
  class:highlighted
  onclick={handleClick}
  onkeydown={handleKeyDown}
  role="button"
  tabindex="0"
>
  {#if revealed}
    {#if isBomb}
      <div class="bomb-icon">💣</div>
    {:else}
      <div class="multiplier">{multiplier.toFixed(2)}x</div>
    {/if}
  {:else}
    <div class="block-face"></div>
  {/if}
</div>

<style>
  .tower-block {
    width: 80px;
    height: 60px;
    margin: 2px;
    background: linear-gradient(145deg, #2a2a2a, #1a1a1a);
    border: 2px solid #333;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  
  .tower-block:hover {
    border-color: #00ffff;
    box-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
  }
  
  .tower-block.highlighted {
    border-color: #39ff14;
    box-shadow: 0 0 15px rgba(57, 255, 20, 0.5);
  }
  
  .tower-block.revealed {
    background: linear-gradient(145deg, #333, #222);
    cursor: default;
  }
  
  .tower-block.bomb {
    background: linear-gradient(145deg, #ff4444, #cc0000);
    animation: pulse 0.5s infinite alternate;
  }
  
  .tower-block.exploding {
    animation: explode 1s ease-out forwards;
  }
  
  .block-face {
    width: 100%;
    height: 100%;
    background: linear-gradient(145deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05));
    border-radius: 6px;
  }
  
  .bomb-icon {
    font-size: 24px;
    animation: bounce 0.5s infinite alternate;
  }
  
  .multiplier {
    color: #00ffff;
    font-weight: bold;
    font-size: 14px;
    text-shadow: 0 0 5px rgba(0, 255, 255, 0.5);
  }
  
  @keyframes pulse {
    from { box-shadow: 0 0 5px rgba(255, 68, 68, 0.5); }
    to { box-shadow: 0 0 20px rgba(255, 68, 68, 0.8); }
  }
  
  @keyframes explode {
    0% { transform: scale(1); }
    50% { transform: scale(1.5); background: #ff0000; }
    100% { transform: scale(0); opacity: 0; }
  }
  
  @keyframes bounce {
    from { transform: translateY(0); }
    to { transform: translateY(-5px); }
  }
</style>
