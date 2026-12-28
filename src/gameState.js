import r from 'raylib'
import { inputHandler } from './input/inputHandler.js'
import { voyage } from './screens/voyage.logic.js'
import { playerCurrent } from './player.js'
import { update as updateTitleScreen } from './screens/titleScreen.logic.js'
import { update as updateSaveSelect } from './screens/saveSelect.logic.js'
import { update as updatePreparation } from './screens/preparation.logic.js'
import { update as updateVoyage } from './screens/voyage.logic.js'
import { update as updateSupplyShop} from './screens/shop.logic.js'
import { update as updateShipBuilder} from './screens/shipBuilder.logic.js'
import { update as updateTavern } from './screens/tavern.logic.js'
import { update as updateCommissionSelect } from './screens/commission.logic.js'
import { update as updateDeparture } from './screens/departure.logic.js'
import { update as updateResult } from './screens/results.logic.js'
import { update as updateGameOver } from './screens/gameover.logic.js'

const gameState = {
    current: "TITLE_SCREEN",
    previous: null,
    // Valid game states:
    // TITLE_SCREEN      — the opening screen
    // SAVE_SELECT       — slot picker, new or continue
    // PREPARATION       — menu to open the following
    // COMMISSION_SELECT — pick commission
    // SUPPLY_SHOP       — buy supplies
    // TAVERN            — hire crewmen
    // SHIP_BUILDER      — commission a ship to be built
    // DEPARTURE         — final prep before a taken commission's voyage
    // VOYAGE            — the journey loop, ticks and events
    // GAME_OVER         — loss condition reached


    selectedSaveSlot: null,

    activeCommission: {},

    loadingScreen: true,
    loadingIndex: 0,
    loadSec: 0,

    resetLoadingScreen() {
        this.loadingScreen = true
        this.loadingIndex = 0
        this.loadSec = 0
    },

    nowLoading() {
        if (this.loadingScreen) {
    
            this.loadSec += r.GetFrameTime()

            //Default loading time is 4, set to 1 if needed when debugging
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
        this.activeCommission = {}
        this.loadingScreen = true
        this.loadingIndex = 0
        this.loadSec = 0
        playerCurrent.clearPlayerCurrent()
        voyage.clearVoyageStates()
        inputHandler.clearTextBuffer()
    }
}


function gameStateHandler(gameState) {
    switch (gameState.current) {
        case "TITLE_SCREEN":  updateTitleScreen(gameState); break
        case "SAVE_SELECT":   updateSaveSelect(gameState);  break
        case "PREPARATION":   updatePreparation(gameState); break
        case "VOYAGE":        updateVoyage(gameState);      break
        case "SUPPLY_SHOP":   updateSupplyShop(gameState);  break
        case "SHIP_BUILDER":  updateShipBuilder(gameState); break
        case "TAVERN":        updateTavern(gameState);      break 
        case "COMMISSION_SELECT": updateCommissionSelect(gameState); break
        case "DEPARTURE":     updateDeparture(gameState);   break
        case "RESULT":        updateResult(gameState);      break
        case "GAME_OVER":     updateGameOver(gameState);    break
    }
}

function transitionStateTo(gameState, newState) {
    r.ClearBackground(r.BLACK)
    gameState.previous = gameState.current
    gameState.current = newState
}

export { gameState, gameStateHandler, transitionStateTo }