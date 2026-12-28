import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'

//Nothing is saved on a loss: continue from the last save on the title screen
export function update(gameState) {
    if (!inputHandler.isConfirm()) return
    audioManager.playConfirmSound()
    gameState.clearGlobalGameState()
    transitionStateTo(gameState, "TITLE_SCREEN")
}
