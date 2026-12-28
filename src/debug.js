import { gameState, transitionStateTo } from "./gameState.js"
import { playerCurrent } from "./player.js"
import { voyage } from "./voyage.js"

//A small AI generated script so the development won't ruin my sanity.

// Toggle this to false when you are ready to build a release package
export const DEV_MODE = true
export let DEBUG = false

export function debugOFF() {
    DEBUG = false
}

export function devJumpToVoyage() {
    if (!DEV_MODE) return
    DEBUG = true
    gameState.clearGlobalGameState()
    console.log("[DEV MODE] Bypassing setup... Launching instant voyage test.")
    // 1. Set up a dummy active commission
    gameState.activeCommission = {
        title: "Test Run to Port Caldera",
        type: "cargo",
        difficulty: "Novice",
        payout: 800,
        risk: "low",
        description: "A quick test route for debugging engine features.",
        cargo: 100,
        passengers: 0,
        route: {
            distance: 50,
            stormFrequency: 0.10,
            supplyFrequency: 0.20,
            piracyRisk: 0.05
        }
    }

    // 2. Ensure player data has a default ship and crew if loadedPlayerData is empty
    if (!playerCurrent.loadedPlayerData || Object.keys(playerCurrent.loadedPlayerData.currentShip || {}).length === 0) {
        playerCurrent.loadedPlayerData = {
            name: "DevTester",
            money: 10000,
            inventory: { "0": 50, "1": 100, "3": 30, "20": 30}, // Food and Water IDs
            currentShip: {
                id: 0,
                name: "Sloop",
                cargo: 500,
                passengerSlots: 4,
                crewSlots: 5,
                speed: 1.5,
                durability: 100,
                cost: 5000
            },
            crewMates: {
                "1": { id: 1, name: "Testmate", wage: 5, health: 100, morale: 100 }
            }
        }
    }

    // 3. Initialize the voyage mechanics
    voyage.initVoyage()

    // 3.2 Modifiers
    voyage.shipDurability = 90

    // 4. Clear loading screen and jump straight to the voyage state/screen
    gameState.loadingScreen = false
    transitionStateTo(gameState, "VOYAGE")
}