"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { TowerBlock } from "@/components/tower-block"
import { LiveFeed } from "@/components/live-feed"
import { GameStats } from "@/components/game-stats"

type GameState = "idle" | "playing" | "won" | "lost"
type BlockType = "hidden" | "multiplier" | "bomb"

interface Block {
  id: number
  type: BlockType
  multiplier: number
  revealed: boolean
}

const MULTIPLIERS = {
  easy: [1.1, 1.23, 1.37, 1.52, 1.68, 1.85, 2.04, 2.24, 2.46, 2.71, 2.98, 3.28],
  medium: [1.2, 1.44, 1.73, 2.07, 2.48, 2.98, 3.58, 4.29, 5.15, 6.18, 7.42, 8.9],
  hard: [1.3, 1.69, 2.2, 2.86, 3.71, 4.83, 6.28, 8.16, 10.61, 13.79, 17.93, 23.31],
}

export default function MaxTowerGame() {
  const [gameState, setGameState] = useState<GameState>("idle")
  const [betAmount, setBetAmount] = useState(10)
  const [balance, setBalance] = useState(1000)
  const [currentLevel, setCurrentLevel] = useState(0)
  const [totalMultiplier, setTotalMultiplier] = useState(1)
  const [blocks, setBlocks] = useState<Block[]>([])
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium")
  const [autoStop, setAutoStop] = useState(false)
  const [autoStopLevel, setAutoStopLevel] = useState(4)
  const [isMaxTower, setIsMaxTower] = useState(false)

  const initializeGame = () => {
    const totalBlocks = 12
    const bombCount = difficulty === "easy" ? 3 : difficulty === "medium" ? 4 : 5

    // Generate bomb positions
    const bombPositions = new Set<number>()
    while (bombPositions.size < bombCount) {
      bombPositions.add(Math.floor(Math.random() * totalBlocks))
    }

    const newBlocks: Block[] = Array.from({ length: totalBlocks }, (_, i) => ({
      id: i,
      type: bombPositions.has(i) ? "bomb" : "multiplier",
      multiplier: MULTIPLIERS[difficulty][i] || 1,
      revealed: false,
    }))

    setBlocks(newBlocks)
    setCurrentLevel(0)
    setTotalMultiplier(1)
    setIsMaxTower(false)
  }

  const startGame = () => {
    if (betAmount > balance) return
    setBalance((prev) => prev - betAmount)
    setGameState("playing")
    initializeGame()
  }

  const revealBlock = (blockIndex: number) => {
    if (gameState !== "playing" || blockIndex !== currentLevel) return

    const newBlocks = [...blocks]
    newBlocks[blockIndex].revealed = true
    setBlocks(newBlocks)

    if (newBlocks[blockIndex].type === "bomb") {
      setGameState("lost")
      return
    }

    const newMultiplier = totalMultiplier * newBlocks[blockIndex].multiplier
    setTotalMultiplier(newMultiplier)
    setCurrentLevel((prev) => prev + 1)

    // Check for MAX TOWER mode (8+ consecutive blocks)
    if (blockIndex >= 7) {
      setIsMaxTower(true)
    }

    // Auto-stop logic
    if (autoStop && blockIndex + 1 >= autoStopLevel) {
      cashOut()
      return
    }

    // Check if reached the top
    if (blockIndex === blocks.length - 1) {
      setGameState("won")
      setBalance((prev) => prev + betAmount * newMultiplier)
    }
  }

  const cashOut = () => {
    if (gameState === "playing") {
      setGameState("won")
      setBalance((prev) => prev + betAmount * totalMultiplier)
    }
  }

  const resetGame = () => {
    setGameState("idle")
    setCurrentLevel(0)
    setTotalMultiplier(1)
    setBlocks([])
    setIsMaxTower(false)
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Game Controls */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="p-6 border-border bg-card">
            <h2 className="text-xl font-bold mb-4 text-primary">MAX TOWER</h2>

            <div className="space-y-4">
              <div>
                <Label htmlFor="bet-amount">Bet Amount</Label>
                <Input
                  id="bet-amount"
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  disabled={gameState === "playing"}
                  className="bg-input border-border"
                />
              </div>

              <div>
                <Label htmlFor="difficulty">Difficulty</Label>
                <select
                  id="difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  disabled={gameState === "playing"}
                  className="w-full p-2 rounded bg-input border border-border text-foreground"
                >
                  <option value="easy">Easy (3 bombs)</option>
                  <option value="medium">Medium (4 bombs)</option>
                  <option value="hard">Hard (5 bombs)</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="auto-stop"
                  checked={autoStop}
                  onCheckedChange={setAutoStop}
                  disabled={gameState === "playing"}
                />
                <Label htmlFor="auto-stop">Auto Stop</Label>
              </div>

              {autoStop && (
                <div>
                  <Label htmlFor="auto-stop-level">Stop at Level</Label>
                  <Input
                    id="auto-stop-level"
                    type="number"
                    min="1"
                    max="12"
                    value={autoStopLevel}
                    onChange={(e) => setAutoStopLevel(Number(e.target.value))}
                    disabled={gameState === "playing"}
                    className="bg-input border-border"
                  />
                </div>
              )}

              <div className="pt-4 space-y-2">
                {gameState === "idle" && (
                  <Button
                    onClick={startGame}
                    className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                    disabled={betAmount > balance}
                  >
                    Start Game
                  </Button>
                )}

                {gameState === "playing" && (
                  <Button onClick={cashOut} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                    Cash Out ({(betAmount * totalMultiplier).toFixed(2)})
                  </Button>
                )}

                {(gameState === "won" || gameState === "lost") && (
                  <Button
                    onClick={resetGame}
                    className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  >
                    New Game
                  </Button>
                )}
              </div>
            </div>
          </Card>

          <GameStats
            balance={balance}
            currentMultiplier={totalMultiplier}
            currentLevel={currentLevel}
            isMaxTower={isMaxTower}
          />
        </div>

        {/* Tower Display */}
        <div className="lg:col-span-2">
          <Card className="p-6 border-border bg-card min-h-[600px]">
            <div className="flex flex-col items-center space-y-2">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-2xl font-bold text-primary">TOWER</h3>
                {isMaxTower && <Badge className="bg-accent text-accent-foreground animate-pulse">MAX TOWER!</Badge>}
              </div>

              <div className="grid grid-cols-1 gap-2 w-full max-w-md">
                {blocks
                  .slice()
                  .reverse()
                  .map((block, index) => {
                    const actualIndex = blocks.length - 1 - index
                    return (
                      <TowerBlock
                        key={block.id}
                        block={block}
                        index={actualIndex}
                        isActive={actualIndex === currentLevel}
                        isClickable={gameState === "playing" && actualIndex === currentLevel}
                        onClick={() => revealBlock(actualIndex)}
                      />
                    )
                  })}
              </div>

              {gameState === "lost" && (
                <div className="text-center mt-4">
                  <div className="text-2xl font-bold text-destructive animate-pulse">💥 BOMB HIT!</div>
                  <div className="text-muted-foreground">You lost {betAmount} coins</div>
                </div>
              )}

              {gameState === "won" && (
                <div className="text-center mt-4">
                  <div className="text-2xl font-bold text-secondary animate-pulse">🎉 WIN!</div>
                  <div className="text-foreground">You won {(betAmount * totalMultiplier).toFixed(2)} coins</div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Live Feed */}
        <div className="lg:col-span-1">
          <LiveFeed />
        </div>
      </div>
    </div>
  )
}
