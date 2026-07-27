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
    


}




export { update }