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
    preparationStep: null,
    // Used for the preperation screen's submenu's yet to be determined if this belongs here or not.
    // Valid substates:
    // NEW_PLAYER_NAME - Only active once after creation, when active. A pop-show up to enter new name
    // PREPARATION_MENU_SELECT - The default state aftew typing down a name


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

            if (this.loadingIndex == 8) {
                this.loadingScreen = false
            }
            if (this.loadSec >= 1) {
                this.loadingIndex++
                this.loadSec = 0
                console.log(`${this.loadingIndex}`)
            }
        }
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