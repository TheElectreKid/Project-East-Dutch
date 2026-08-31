import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { guiComponents } from '../guiComponents.js'
import { playerCurrent } from '../player.js'
import { gameState } from '../gameState.js'

function update(gameState) {
    
if (gameState.loadingScreen) {
    gameState.nowLoading()
} 

if (inputHandler.isBack()) {
    gameState.resetLoadingScreen()
    audioManager.playConfirmSound()
    transitionStateTo(gameState, "PREPARATION")
}

}

export { update }