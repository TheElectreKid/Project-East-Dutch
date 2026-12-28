import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { playerCurrent } from '../player.js'
import { crewHiring } from '../crew.js'
import { resultData } from '../voyage.js'

//Collect the reward once, save, and head back to port
export function update(gameState) {
    if (!inputHandler.isConfirm()) return
    audioManager.playConfirmSound()
    playerCurrent.loadedPlayerData.money += resultData.net ?? 0
    crewHiring?.refreshHiringPool?.()
    playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
    gameState.activeCommission = {}
    gameState.preparationStep = "PREP_MENU_SELECT"
    transitionStateTo(gameState, "PREPARATION")
}
