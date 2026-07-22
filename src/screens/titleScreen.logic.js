import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'

function update(gameState) {
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        transitionStateTo(gameState, "SAVE_SELECT")

    }
}

export { update }