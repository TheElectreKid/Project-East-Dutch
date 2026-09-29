import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo, gameState } from '../gameState.js' //gameState object also temporary, mostly for debugging
import { guiComponents } from '../guiComponents.js'

//Kept mostly empty on purpose, the departure menu itself is being hand-built.
//Only the cancel flow is wired: Back opens a confirm, and "yes" clears
//gameState.activeCommission and returns to COMMISSION_SELECT.


//Well thats pretty cool. I have thought about it, but well...
const MODE = Object.freeze({ 
    MAIN: 0, 
    CONFIRM_CANCEL: 1 
}) 


let menuMode = null

function update(gameState) {
if (gameState.loadingScreen) {
    gameState.nowLoading()
    return
}

if (menuMode === null) {
    menuMode = MODE.MAIN
}

//==================================================================================
if (menuMode === MODE.MAIN) {
    if (inputHandler.isBack()) {
        audioManager.playConfirmSound()
        guiComponents.showPrompt("Are you sure to cancel this commission?")
        menuMode = MODE.CONFIRM_CANCEL
        return
    }

    //TODO: departure menu goes here.

    return
}
//==================================================================================
//Confirm cancelling the commission and leaving
//==================================================================================
if (menuMode === MODE.CONFIRM_CANCEL) {
    if (inputHandler.isBack()) {
        audioManager.playCancelSound()
        guiComponents.closePrompt()
        menuMode = MODE.MAIN
        return
    }

    const answer = guiComponents.updatePrompt()

    if (answer === "yes") {
        guiComponents.closePrompt()
        gameState.activeCommission = {}
        menuMode = null
        gameState.resetLoadingScreen()
        audioManager.playConfirmSound()
        transitionStateTo(gameState, "COMMISSION_SELECT")
        console.log(gameState)
        return
    }

    if (answer === "no") {
        audioManager.playCancelSound()
        guiComponents.closePrompt()
        menuMode = MODE.MAIN
    }
}

}

export { update, menuMode }
