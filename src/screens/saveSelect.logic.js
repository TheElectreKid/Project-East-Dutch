import { inputHandler } from '../input/inputHandler.js'
import { transitionStateTo } from '../gameState.js'
import { playerCurrent, playerNew } from '../player.js'
import { guiComponents } from '../guiComponents.js'
import { audioManager } from '../audio.js'
import { startGame } from '../main.js'

let newNameTyping = false 
let promptState = null
let saveSelectIndex = 0

// null, "confirm", "loading", "empty", "corrupted"

function update(gameState) {
    if (promptState) {
        handlePromptInput(gameState)
        return
    }

    if (inputHandler.isUp()) {
        saveSelectIndex = Math.max(0, saveSelectIndex - 1)
        audioManager.playSelectSound()
        console.log(`Selected slot: ${saveSelectIndex}`)
    }

    if (inputHandler.isDown()) {
        saveSelectIndex = Math.min(2, saveSelectIndex + 1)
        audioManager.playSelectSound()
        console.log(`Selected slot: ${saveSelectIndex}`)
    }

    if (inputHandler.isConfirm()) {
        promptState = "confirm"
        guiComponents.showPrompt(`SET SAIL FROM SLOT ${saveSelectIndex}?`)
        audioManager.playConfirmSound()
        console.log(`Prompt opened for slot ${saveSelectIndex}`)
    }

    if (inputHandler.isBack()) {
        audioManager.playCancelSound()
        console.log("Returning to title screen")
        transitionStateTo(gameState, "TITLE_SCREEN")
    }
}

function handlePromptInput(gameState) {
    if (promptState === "loading") return
    const answer = guiComponents.updatePrompt()


    if (promptState === "confirm") {
        if (answer === "yes") {
            //Primary save loader
            audioManager.playConfirmSound()
            console.log(`Loading slot ${saveSelectIndex}...`)
            gameState.selectedSaveSlot = saveSelectIndex
            guiComponents.closePrompt()
            promptState = "loading"
            gameState.saveIsLoading = true
            const loadedSave = playerCurrent.readPlayerSave(gameState.selectedSaveSlot)
            gameState.saveIsLoading = false
            console.log(`Load result: ${loadedSave.status}`)

            switch (loadedSave.status) {
                case "ok":
                    audioManager.stopSound("confirmSound")
                    audioManager.playChimeSound()
                    console.log("Save loaded, proceeding to preparation")
                    promptState = null
                    transitionStateTo(gameState, "PREPARATION")
                    break
                case "empty":
                    audioManager.playConfirmSound()
                    console.log("Slot is empty")
                    promptState = "empty"
                    guiComponents.showPrompt("SLOT IS EMPTY. CREATE NEW SAVE?")
                    break
                case "corrupted":
                    audioManager.stopSound("confirmSound")
                    audioManager.playCancelSound()
                    console.log("Save is corrupted")
                    promptState = "corrupted"
                    guiComponents.showPrompt("SAVE FILE CORRUPTED. OVERWRITE?")
                    break
            }
        }

        if (answer === "no") {
            console.log("Prompt dismissed")
            audioManager.playCancelSound()
            guiComponents.closePrompt()
            promptState = null
        }
    }

    //Prompt Handler to check if to create a new save or not.
    else if (promptState === "empty" || promptState === "corrupted") {
        if (answer === "yes") {
            guiComponents.closePrompt() 
            promptState = "naming"

        }

        if (answer === "no") {
            console.log("Prompt dismissed")
            audioManager.playCancelSound()
            guiComponents.closePrompt()
            promptState = null
        }
    }
    
    else if (promptState === "naming") {    
        handleNewName(gameState, answer)
    }
    
}

//Must return a bool for a guard statement for 
function handleNewName(gameState, answer) {
    //Pop up the box for name prompt first
    newNameTyping = true;
    inputHandler.getWrittenChar()
    
    if (inputHandler.isBackspace()) {
        inputHandler.textBuffer = inputHandler.textBuffer.slice(0, -1)
    }


    if (guiComponents.isPromptActive()) {
        if (answer === 'yes') {
            guiComponents.closePrompt()
            console.log(`Creating new save for slot ${gameState.selectedSaveSlot}...`)
            playerNew.newPlayerSave(gameState.selectedSaveSlot)
            console.log("New save created.")
            playerCurrent.readPlayerSave(gameState.selectedSaveSlot)
            playerCurrent.loadedPlayerData.name = inputHandler.textBuffer
            playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
            console.log("Proceeding to preparation...")
            promptState = null
            audioManager.playChimeSound()
            transitionStateTo(gameState, "PREPARATION")
            return true
        }

        if (answer === 'no') {
            inputHandler.clearTextBuffer()
            console.log("Naming prompt dismissed")
            audioManager.playCancelSound()
            guiComponents.closePrompt()
            promptState = null
            newNameTyping = false
            return false
        }
    }


    if (inputHandler.isConfirm()) {
        //Open prompt here
        audioManager.playConfirmSound()
        guiComponents.showPrompt(`"Are you sure of: ${inputHandler.textBuffer}?`)
        return
    }

    if (inputHandler.isBack()) {
        //Close name prompt
        promptState = null
        newNameTyping = false
        audioManager.playCancelSound()
        inputHandler.clearTextBuffer()
        console.log("Prompt dismissed")

    }


}


export { update, saveSelectIndex, newNameTyping }