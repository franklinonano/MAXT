<script lang="ts">
  import { getContext } from '../game/context';
  import type { EmitterEventGameControls } from '../game/typesEmitterEvent';
  
  interface Props {
    onStartGame?: () => void;
    onCashout?: () => void;
    onBetChange?: (amount: number) => void;
  }
  
  let { onStartGame, onCashout, onBetChange }: Props = $props();
  
  const context = getContext();
  
  let enabled = $state(true);
  let betAmount = $state(10);
  let showCashout = $state(false);
  let cashoutAmount = $state(0);
  
  context.eventEmitter.subscribeOnMount({
    gameControlsEnable: () => {
      enabled = true;
    },
    gameControlsDisable: () => {
      enabled = false;
    },
    gameControlsUpdateBet: (event) => {
      betAmount = event.amount;
      if (onBetChange) {
        onBetChange(event.amount);
      }
    },
    gameControlsShowCashout: (event) => {
      showCashout = true;
      cashoutAmount = event.amount * betAmount;
    },
    gameControlsHideCashout: () => {
      showCashout = false;
      cashoutAmount = 0;
    }
  });
  
  function handleStartClick() {
    if (enabled && onStartGame) {
      onStartGame();
    }
  }
  
  function handleCashoutClick() {
    if (showCashout && onCashout) {
      onCashout();
    }
  }
  
  function handleInputChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const newAmount = parseFloat(target.value);
    if (!isNaN(newAmount) && newAmount > 0) {
      betAmount = newAmount;
      if (onBetChange) {
        onBetChange(newAmount);
      }
    }
  }
</script>

<div class="game-controls">
  <div class="bet-section">
    <label for="bet-amount">Bet Amount:</label>
    <input 
      id="bet-amount"
      type="number" 
      value={betAmount}
      oninput={handleInputChange}
      disabled={!enabled}
      min="1"
      step="1"
    />
  </div>
  
  <div class="action-buttons">
    <button 
      class="start-button"
      onclick={handleStartClick}
      disabled={!enabled}
    >
      Start Climbing
    </button>
    
    {#if showCashout}
      <button 
        class="cashout-button"
        onclick={handleCashoutClick}
      >
        Cash Out ${cashoutAmount.toFixed(2)}
      </button>
    {/if}
  </div>
  
  <div class="game-info">
    <div class="info-item">
      <span class="label">Difficulty:</span>
      <span class="value">Medium (1 bomb per level)</span>
    </div>
    <div class="info-item">
      <span class="label">Max Multiplier:</span>
      <span class="value">130.00x</span>
    </div>
  </div>
</div>

<style>
  .game-controls {
    background: linear-gradient(145deg, #2a2a2a, #1a1a1a);
    border: 2px solid #333;
    border-radius: 15px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 300px;
  }
  
  .bet-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .bet-section label {
    color: #ccc;
    font-size: 14px;
    font-weight: 500;
  }
  
  .bet-section input {
    background: #333;
    border: 2px solid #555;
    border-radius: 8px;
    padding: 12px;
    color: #fff;
    font-size: 16px;
    transition: border-color 0.3s ease;
  }
  
  .bet-section input:focus {
    outline: none;
    border-color: #00ffff;
    box-shadow: 0 0 5px rgba(0, 255, 255, 0.3);
  }
  
  .bet-section input:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  .action-buttons {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .start-button, .cashout-button {
    padding: 15px 20px;
    border: none;
    border-radius: 10px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s ease;
    text-transform: uppercase;
  }
  
  .start-button {
    background: linear-gradient(145deg, #00ffff, #0099cc);
    color: #000;
  }
  
  .start-button:hover:not(:disabled) {
    background: linear-gradient(145deg, #33ffff, #00ccff);
    box-shadow: 0 0 15px rgba(0, 255, 255, 0.4);
  }
  
  .start-button:disabled {
    background: #555;
    color: #999;
    cursor: not-allowed;
  }
  
  .cashout-button {
    background: linear-gradient(145deg, #39ff14, #2ecc11);
    color: #000;
    animation: pulse-green 2s infinite;
  }
  
  .cashout-button:hover {
    background: linear-gradient(145deg, #4dff28, #39ff14);
    box-shadow: 0 0 15px rgba(57, 255, 20, 0.4);
  }
  
  .game-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 15px;
    border-top: 1px solid #444;
  }
  
  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .info-item .label {
    color: #999;
    font-size: 13px;
  }
  
  .info-item .value {
    color: #fff;
    font-size: 13px;
    font-weight: 500;
  }
  
  @keyframes pulse-green {
    0%, 100% { box-shadow: 0 0 5px rgba(57, 255, 20, 0.3); }
    50% { box-shadow: 0 0 20px rgba(57, 255, 20, 0.6); }
  }
</style>
