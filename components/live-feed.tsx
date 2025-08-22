"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface FeedItem {
  id: string
  player: string
  action: "win" | "loss" | "max_tower"
  amount: number
  multiplier: number
  timestamp: Date
}

export function LiveFeed() {
  const [feedItems, setFeedItems] = useState<FeedItem[]>([])

  useEffect(() => {
    // Simulate live feed updates
    const generateFeedItem = (): FeedItem => {
      const players = ["Player1", "CryptoKing", "TowerMaster", "LuckyGamer", "HighRoller"]
      const actions: ("win" | "loss" | "max_tower")[] = ["win", "loss", "max_tower"]
      const action = actions[Math.floor(Math.random() * actions.length)]

      return {
        id: Math.random().toString(36).substr(2, 9),
        player: players[Math.floor(Math.random() * players.length)],
        action,
        amount: Math.floor(Math.random() * 1000) + 10,
        multiplier: action === "max_tower" ? Math.random() * 20 + 10 : Math.random() * 5 + 1,
        timestamp: new Date(),
      }
    }

    // Initial feed items
    const initialItems = Array.from({ length: 8 }, generateFeedItem)
    setFeedItems(initialItems)

    // Add new items periodically
    const interval = setInterval(() => {
      setFeedItems((prev) => [generateFeedItem(), ...prev.slice(0, 19)])
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const getActionBadge = (action: FeedItem["action"]) => {
    switch (action) {
      case "win":
        return <Badge className="bg-secondary text-secondary-foreground">WIN</Badge>
      case "loss":
        return <Badge className="bg-destructive text-destructive-foreground">LOSS</Badge>
      case "max_tower":
        return <Badge className="bg-accent text-accent-foreground animate-pulse">MAX TOWER</Badge>
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <Card className="p-4 border-border bg-card h-[600px] overflow-hidden">
      <h3 className="text-lg font-bold mb-3 text-primary">Live Feed</h3>

      <div className="space-y-2 h-full overflow-y-auto">
        {feedItems.map((item) => (
          <div key={item.id} className="p-3 bg-muted/20 rounded-lg border border-border">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-sm text-foreground">{item.player}</span>
              <span className="text-xs text-muted-foreground">{formatTime(item.timestamp)}</span>
            </div>

            <div className="flex items-center justify-between">
              {getActionBadge(item.action)}
              <div className="text-right">
                <div className="text-sm font-bold text-foreground">{item.amount.toFixed(0)} coins</div>
                <div className="text-xs text-muted-foreground">{item.multiplier.toFixed(2)}x</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
