import { stakeEngine } from "../utils/stakeEngine.js"
import { $state } from "../utils/state.js" // Assuming $state is imported from a utils/state.js file

class GameStore {
  constructor() {
    this.balance = $state(1000.0)
    this.currentBet = $state(10.0)
    this.gameStatus = $state("idle") // idle, playing, finished
    this.difficulty = $state("medium")
    this.currentLevel = $state(0)
    this.currentMultiplier = $state(1.0)
    this.towerBlocks = $state([])
    this.gameEvents = $state([])
    this.currentRound = $state(null)
    this.autoSettings = $state({
      enabled: false,
      stopOnWin: false,
      stopOnLoss: false,
      maxWins: 0,
      maxLosses: 0,
    })
  }

  startGame(betAmount, difficulty, autoSettings) {
    if (this.balance < betAmount) {
      console.log("[v0] Insufficient balance")
      return false
    }

    console.log("[v0] Starting new tower game")

    // Deduct bet from balance
    this.balance -= betAmount
    this.currentBet = betAmount
    this.difficulty = difficulty
    this.autoSettings = autoSettings

    // Generate game round using Stake Engine
    this.currentRound = stakeEngine.generateGameRound(difficulty)

    // Initialize game state
    this.gameStatus = "playing"
    this.currentLevel = 0
    this.currentMultiplier = 1.0
    this.gameEvents = []

    // Initialize tower blocks (8 levels, 4 blocks each)
    this.towerBlocks = Array.from({ length: 8 }, (_, level) =>
      Array.from({ length: 4 }, (_, block) => ({
        level,
        block,
        revealed: false,
        isBomb: false,
        multiplier: 0,
      })),
    )

    console.log("[v0] Game started with simulation ID:", this.currentRound.simulationId)
    return true
  }

  revealBlock(level, blockIndex) {
    if (this.gameStatus !== "playing" || !this.currentRound) {
      return
    }

    console.log("[v0] Revealing block:", { level, blockIndex })

    // Find the corresponding event in the game round
    const revealEvent = this.currentRound.events.find((event) => event.type === "reveal" && event.level === level)

    if (!revealEvent) {
      console.log("[v0] No reveal event found for level:", level)
      return
    }

    // Update tower block
    const block = this.towerBlocks[level][blockIndex]
    block.revealed = true

    if (revealEvent.result === "bomb") {
      // Hit a bomb - game over
      block.isBomb = true
      this.gameStatus = "finished"
      this.gameEvents.push({
        type: "bomb",
        level,
        block: blockIndex,
        message: "Game Over! You hit a bomb.",
      })
      console.log("[v0] Game over - bomb hit at level:", level)
    } else {
      // Safe block - continue
      block.multiplier = revealEvent.multiplier || this.calculateMultiplier(level + 1)
      this.currentLevel = level + 1
      this.currentMultiplier = block.multiplier

      this.gameEvents.push({
        type: "safe",
        level,
        block: blockIndex,
        multiplier: block.multiplier,
        message: `Safe! Multiplier: ${block.multiplier.toFixed(2)}x`,
      })

      // Check if reached the top
      if (level === 7) {
        this.cashOut()
      }

      console.log("[v0] Safe block revealed, new multiplier:", block.multiplier)
    }
  }

  cashOut() {
    if (this.gameStatus !== "playing") {
      return
    }

    const winAmount = this.currentBet * this.currentMultiplier
    this.balance += winAmount
    this.gameStatus = "finished"

    this.gameEvents.push({
      type: "cashout",
      amount: winAmount,
      multiplier: this.currentMultiplier,
      message: `Cashed out! Won ${winAmount.toFixed(2)}`,
    })

    console.log("[v0] Player cashed out:", { winAmount, multiplier: this.currentMultiplier })
  }

  calculateMultiplier(level) {
    // Progressive multiplier based on difficulty and level
    const difficultyMultipliers = {
      easy: 1.2,
      medium: 1.5,
      hard: 2.0,
    }

    const base = difficultyMultipliers[this.difficulty] || 1.5
    return Math.pow(base, level)
  }

  resetGame() {
    this.gameStatus = "idle"
    this.currentLevel = 0
    this.currentMultiplier = 1.0
    this.towerBlocks = []
    this.gameEvents = []
    this.currentRound = null
    console.log("[v0] Game reset")
  }
}

export const gameStore = new GameStore()
