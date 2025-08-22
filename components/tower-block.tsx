"use client"

import { cn } from "@/lib/utils"

interface Block {
  id: number
  type: "hidden" | "multiplier" | "bomb"
  multiplier: number
  revealed: boolean
}

interface TowerBlockProps {
  block: Block
  index: number
  isActive: boolean
  isClickable: boolean
  onClick: () => void
}

export function TowerBlock({ block, index, isActive, isClickable, onClick }: TowerBlockProps) {
  const getBlockContent = () => {
    if (!block.revealed && !isActive) {
      return (
        <div className="w-full h-16 bg-muted border border-border rounded-lg flex items-center justify-center">
          <span className="text-muted-foreground font-mono">#{index + 1}</span>
        </div>
      )
    }

    if (isActive && !block.revealed) {
      return (
        <button
          onClick={onClick}
          disabled={!isClickable}
          className={cn(
            "w-full h-16 border-2 rounded-lg flex items-center justify-center transition-all duration-200",
            "bg-primary/20 border-primary text-primary hover:bg-primary/30",
            "animate-pulse shadow-lg shadow-primary/20",
            !isClickable && "cursor-not-allowed opacity-50",
          )}
        >
          <span className="font-bold">CLICK</span>
        </button>
      )
    }

    if (block.revealed && block.type === "bomb") {
      return (
        <div className="w-full h-16 bg-destructive border-2 border-destructive rounded-lg flex items-center justify-center animate-pulse">
          <span className="text-2xl">💣</span>
        </div>
      )
    }

    if (block.revealed && block.type === "multiplier") {
      return (
        <div className="w-full h-16 bg-secondary/20 border-2 border-secondary rounded-lg flex items-center justify-center">
          <span className="font-bold text-secondary">{block.multiplier.toFixed(2)}x</span>
        </div>
      )
    }

    return null
  }

  return (
    <div className="relative">
      {getBlockContent()}
      {index >= 8 && block.revealed && block.type === "multiplier" && (
        <div className="absolute -top-2 -right-2">
          <div className="bg-accent text-accent-foreground text-xs px-2 py-1 rounded-full animate-bounce">MAX!</div>
        </div>
      )}
    </div>
  )
}
