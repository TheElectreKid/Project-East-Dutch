import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { playerCurrent } from '../player.js'
import { crewHiring } from '../crew.js'
import { resultData } from '../voyage.js'
import { debugOFF, DEBUG } from '../debug.js'
import { gameState as GS} from '../gameState.js'


//Collect the reward once, save, and head back to port
export function update(gameState) {
    if (DEBUG) {
        if (inputHandler.isConfirm()) {
            audioManager.playConfirmSound()
            transitionStateTo(gameState, "TITLE_SCREEN")
            playerCurrent.loadedPlayerData = null
            GS.activeCommission = {}
            GS.clearGlobalGameState()
            debugOFF()
            console.log("Exiting debug gameplay...")
            console.log(`DEBUG_FLAG: ${DEBUG}`)
        }
    } else {
        if (inputHandler.isConfirm() && DEBUG === fal) {
            audioManager.playConfirmSound()
            playerCurrent.loadedPlayerData.money += resultData.net ?? 0
            crewHiring?.refreshHiringPool?.()
            playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
            gameState.activeCommission = {}
            gameState.preparationStep = "PREP_MENU_SELECT"
            transitionStateTo(gameState, "PREPARATION")
        }
    }
}
