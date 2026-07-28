import r from 'raylib'
import { update as updateTitleScreen } from './screens/titleScreen.logic.js'
import { update as updateSaveSelect } from './screens/saveSelect.logic.js'
import { update as updatePreparation } from './screens/preparation.logic.js'
import { update as updateVoyage } from './screens/voyage.logic.js'

const gameState = {
    current: "TITLE_SCREEN",
    previous: null,
    // Valid game states:
    // TITLE_SCREEN — the opening screen
    // SAVE_SELECT  — slot picker, new or continue
    // PREPARATION  — buy ship, supplies, hire crew, pick commission
    // VOYAGE       — the journey loop, ticks and events
    // EVENT        — interrupts the voyage loop, previous saves return state
    // PORT         — mid-voyage stop, limited resupply
    // GAME_OVER    — loss condition reached

    preparationStep: "PREP_MENU_SELECT",
    // Used for the preperation screen's menu
    // Valid substates:
    // PREP_MENU_SELECT - The default state aftew typing down a 
    // COMMISSION_SELECT



    selectedSaveSlot: null,
    activeCommission: null,
    voyageProgress: 0,
    tickCount: 0,
    activeEvent: null,

    loadingScreen: true,
    loadingIndex: 0,
    loadSec: 0,

    nowLoading() {
        if (this.loadingScreen) {
    
            this.loadSec += r.GetFrameTime()

            //Default loading time is 8, set to 1 if needed when debugging
            if (this.loadingIndex == 1) {
                this.loadingScreen = false
            }
            if (this.loadSec >= 1) {
                this.loadingIndex++
                this.loadSec = 0
                console.log(`${this.loadingIndex}`)
            }
        }
    },

    clearGlobalGameState() {
        this.preparationStep = "PREP_MENU_SELECT"
        this.selectedSaveSlot = null
        this.activeCommission = null
        this.voyageProgress = 0
        this.tickCount = 0
        this.activeEvent = null
        this.loadingScreen = true
        this.loadingIndex = 0
        this.loadSec = 0
    }
}


function gameStateHandler(gameState) {
    switch (gameState.current) {
        case "TITLE_SCREEN":  updateTitleScreen(gameState); break
        case "SAVE_SELECT":   updateSaveSelect(gameState);  break
        case "PREPARATION":   updatePreparation(gameState); break
        case "VOYAGE":        updateVoyage(gameState);      break
    }
}

function transitionStateTo(gameState, newState) {
    r.ClearBackground(r.BLACK)
    gameState.previous = gameState.current
    gameState.current = newState
}

export { gameState, gameStateHandler, transitionStateTo }