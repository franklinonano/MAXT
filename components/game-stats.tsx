"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface GameStatsProps {
  balance: number
  currentMultiplier: number
  currentLevel: number
  isMaxTower: boolean
}

export function GameStats({ balance, currentMultiplier, currentLevel, isMaxTower }: GameStatsProps) {
  return (
    <Card className="p-4 border-border bg-card">
      <h3 className="text-lg font-bold mb-3 text-primary">Game Stats</h3>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Balance:</span>
          <span className="font-bold text-foreground">{balance.toFixed(2)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Level:</span>
          <span className="font-bold text-secondary">{currentLevel}/12</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Multiplier:</span>
          <span className="font-bold text-primary">{currentMultiplier.toFixed(2)}x</span>
        </div>

        {isMaxTower && (
          <div className="pt-2">
            <Badge className="w-full justify-center bg-accent text-accent-foreground animate-pulse">
              🚀 MAX TOWER MODE
            </Badge>
          </div>
        )}

        <div className="pt-2 text-xs text-muted-foreground">
          <div>Survival Rate:</div>
          <div className="text-foreground font-mono">
            {currentLevel > 0 ? `${((currentLevel / 12) * 100).toFixed(1)}%` : "0%"}
          </div>
        </div>
      </div>
    </Card>
  )
}
