import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { DEV_MODE, devJumpToVoyage } from '../debug.js'

function update(gameState) {
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        transitionStateTo(gameState, "SAVE_SELECT")
    }

    audioManager.playPirate4()
    audioManager.playSeaCalm()

    if (DEV_MODE && inputHandler.isF2()) {
        devJumpToVoyage()
        return
    }
}

export { update }