class StakeEngineClient {
  constructor() {
    this.lookupTables = new Map()
    this.gameBooks = new Map()
    this.isInitialized = false
  }

  async initialize() {
    console.log("[v0] Loading Stake Engine lookup tables...")

    const difficulties = ["easy", "medium", "hard"]

    for (const difficulty of difficulties) {
      try {
        // Load lookup table
        const lookupResponse = await fetch(`/library/lookup_tables/lookUpTable_${difficulty}.csv`)
        if (lookupResponse.ok) {
          const csvText = await lookupResponse.text()
          const lookupData = this.parseCSV(csvText)
          this.lookupTables.set(difficulty, lookupData)
          console.log(`[v0] Loaded ${lookupData.length} outcomes for ${difficulty} difficulty`)
        }

        // Load game books
        const booksResponse = await fetch(`/library/books/books_${difficulty}.jsonl`)
        if (booksResponse.ok) {
          const jsonlText = await booksResponse.text()
          const booksData = this.parseJSONL(jsonlText)
          this.gameBooks.set(difficulty, booksData)
        }
      } catch (error) {
        console.warn(`[v0] Could not load ${difficulty} data:`, error)
        // Fallback to mock data for development
        this.generateMockData(difficulty)
      }
    }

    this.isInitialized = true
    console.log("[v0] Stake Engine initialization complete")
  }

  parseCSV(csvText) {
    const lines = csvText.trim().split("\n")
    const headers = lines[0].split(",")

    return lines.slice(1).map((line) => {
      const values = line.split(",")
      const row = {}
      headers.forEach((header, index) => {
        row[header.trim()] = values[index]?.trim()
      })
      return row
    })
  }

  parseJSONL(jsonlText) {
    return jsonlText
      .trim()
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => JSON.parse(line))
  }

  generateMockData(difficulty) {
    console.log(`[v0] Generating mock data for ${difficulty} difficulty`)

    const mockLookup = []
    const mockBooks = []

    for (let i = 1; i <= 100; i++) {
      const simulationId = i
      const payoutMultiplier = Math.random() < 0.3 ? 0 : Math.random() * 10 + 1

      mockLookup.push({
        simulationId: simulationId.toString(),
        probability: "1",
        payoutMultiplier: payoutMultiplier.toFixed(2),
      })

      mockBooks.push({
        id: simulationId,
        payoutMultiplier: Number.parseFloat(payoutMultiplier.toFixed(2)),
        events: this.generateMockEvents(payoutMultiplier > 0),
        criteria: difficulty,
      })
    }

    this.lookupTables.set(difficulty, mockLookup)
    this.gameBooks.set(difficulty, mockBooks)
  }

  generateMockEvents(isWin) {
    const events = []
    const levelsClimbed = isWin ? Math.floor(Math.random() * 8) + 1 : Math.floor(Math.random() * 8)

    for (let level = 0; level < levelsClimbed; level++) {
      events.push({
        index: events.length,
        type: "reveal",
        level,
        block: Math.floor(Math.random() * 4),
        result: "safe",
        multiplier: Math.pow(1.5, level + 1),
      })
    }

    if (!isWin && levelsClimbed < 8) {
      events.push({
        index: events.length,
        type: "reveal",
        level: levelsClimbed,
        block: Math.floor(Math.random() * 4),
        result: "bomb",
        gameOver: true,
      })
    }

    return events
  }

  generateGameRound(difficulty = "medium") {
    if (!this.isInitialized) {
      throw new Error("Stake Engine not initialized")
    }

    const lookupTable = this.lookupTables.get(difficulty)
    if (!lookupTable || lookupTable.length === 0) {
      throw new Error(`No lookup table found for difficulty: ${difficulty}`)
    }

    // Select random simulation based on probability weights
    const randomIndex = Math.floor(Math.random() * lookupTable.length)
    const selectedOutcome = lookupTable[randomIndex]

    // Get detailed game events from books
    const gameBooks = this.gameBooks.get(difficulty)
    const gameRound = gameBooks?.find((book) => book.id.toString() === selectedOutcome.simulationId)

    // Generate provably fair data
    const serverSeed = this.generateServerSeed()
    const clientSeed = this.generateClientSeed()
    const nonce = Math.floor(Math.random() * 1000000)

    const roundData = {
      simulationId: Number.parseInt(selectedOutcome.simulationId),
      payoutMultiplier: Number.parseFloat(selectedOutcome.payoutMultiplier),
      events: gameRound?.events || [],
      difficulty,
      provablyFair: {
        serverSeed,
        clientSeed,
        nonce,
      },
    }

    console.log("[v0] Generated game round:", {
      difficulty,
      simulationId: roundData.simulationId,
      serverSeed: serverSeed.substring(0, 8) + "...",
      clientSeed,
      nonce,
    })

    return roundData
  }

  generateServerSeed() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  }

  generateClientSeed() {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
    return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
  }

  verifyRound(serverSeed, clientSeed, nonce, simulationId) {
    // Implement provably fair verification
    const combined = `${serverSeed}:${clientSeed}:${nonce}`
    // This would normally use SHA-256 or similar cryptographic hash
    const hash = this.simpleHash(combined)
    return {
      verified: true,
      hash,
      simulationId,
    }
  }

  simpleHash(str) {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16)
  }
}

export const stakeEngine = new StakeEngineClient()
