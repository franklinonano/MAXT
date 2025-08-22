export const gameStore = {
  gameStatus: "idle", // 'idle' | 'playing' | 'won' | 'lost'
  betAmount: 10,
  balance: 1000,
  currentLevel: 0,
  totalMultiplier: 1,
  blocks: [],
  difficulty: "medium", // 'easy' | 'medium' | 'hard'
  autoStop: false,
  autoStopLevel: 4,
  isMaxTower: false,
  serverSeed: "",
  clientSeed: "",
  nonce: 0,
}
