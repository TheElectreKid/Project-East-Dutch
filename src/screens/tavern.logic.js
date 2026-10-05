import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { playerCurrent } from '../player.js'
import { crewHiring, crewManage, HIRE_RESULT,} from '../crew.js'
import { guiComponents } from '../guiComponents.js'

//Same skeleton as shipBuilder.logic.js: browse -> yes/no prompt -> result (pop-up if it failed)
const MODE = Object.freeze({ BROWSE: 0, CONFIRM: 1, NOTICE: 2, MANAGE_CREW: 3 })

let menuMode = null //null means "not entered yet", so every visit rebuilds from the current save

let hireList = []
let hireNameList = []
let hireWageList = []
let hireHealthList = []
let hireMoraleList = []
let hireListIndex = 0
let selectedCandidate = null

let crewCount = 0
let crewCapacity = 0

const HIRE_FAIL_MESSAGES = {
    [HIRE_RESULT.NO_SAVE]: "No save is loaded!",
    [HIRE_RESULT.NOT_IN_POOL]: "That sailor already left!",
    [HIRE_RESULT.NO_SHIP]: "You need a ship before you can hire crew!",
    [HIRE_RESULT.CREW_FULL]: "Your ship has no room for more crew!",
}

//=================================================================================
function refreshLists() {
    hireList = playerCurrent.loadedPlayerData.hiringPool ?? []

    hireNameList = hireList.map(candidate => candidate.name)
    hireWageList = hireList.map(candidate => `${candidate.wage}C`)
    hireHealthList = hireList.map(candidate => String(candidate.health))
    hireMoraleList = hireList.map(candidate => String(candidate.morale))

    //A hire shrinks the list, so keep the cursor on a real row
    hireListIndex = Math.max(0, Math.min(hireListIndex, hireList.length - 1))
    selectedCandidate = hireList[hireListIndex] ?? null

    crewCount = crewHiring.getCrewCount()
    crewCapacity = crewHiring.getCrewCapacity()
}

function leaveTavern(gameState) {
    menuMode = null
    guiComponents.closePrompt()
    guiComponents.closePopUp()
    gameState.resetLoadingScreen()
    audioManager.playConfirmSound()
    transitionStateTo(gameState, "PREPARATION")
}

function showNotice(message) {
    audioManager.playCancelSound()
    guiComponents.showPopUp(message)
    menuMode = MODE.NOTICE
}

//=================================================================================

function update(gameState) {
if (gameState.loadingScreen) {
    gameState.nowLoading()
    return
}

if (menuMode === null) {
    //Save right away if a pool was just generated, otherwise reloading would reroll the tavern
    if (crewHiring.ensureHiringPool()) {
        playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
    }
    hireListIndex = 0
    refreshLists()
    menuMode = MODE.BROWSE
    return
}

//==================================================================================
if (menuMode === MODE.BROWSE) {
    if (inputHandler.isBack()) {
        leaveTavern(gameState)
        return
    }

    if (inputHandler.isUp()) {
        audioManager.playSelectSound()
        hireListIndex = Math.max(0, hireListIndex - 1)
        selectedCandidate = hireList[hireListIndex] ?? null
    }

    if (inputHandler.isDown()) {
        audioManager.playSelectSound()
        hireListIndex = Math.max(0, Math.min(hireList.length - 1, hireListIndex + 1))
        selectedCandidate = hireList[hireListIndex] ?? null
    }

    if (inputHandler.isConfirm()) {
        if (!selectedCandidate) {
            audioManager.playCancelSound()
            return
        }
        //Check room before asking, so nobody is asked "are you sure?" about something that can't happen
        if (crewCapacity === 0) {
            showNotice(HIRE_FAIL_MESSAGES[HIRE_RESULT.NO_SHIP])
            return
        }
        if (crewCount >= crewCapacity) {
            showNotice(HIRE_FAIL_MESSAGES[HIRE_RESULT.CREW_FULL])
            return
        }
        audioManager.playConfirmSound()
        guiComponents.showPrompt(`Hire ${selectedCandidate.name}?`)
        menuMode = MODE.CONFIRM
        return
    }

    //Manage Crew
    if (inputHandler.isTab()) {
        const response = crewManage.open()
        if (response === 1) {
            audioManager.playCancelSound()
            guiComponents.showPopUp("You do not have a crew!")
            menuMode = MODE.NOTICE
        } else {
            audioManager.playConfirmSound()
            menuMode = MODE.MANAGE_CREW
        }
        return
    }

    return
}
//==================================================================================
//Prompt handling for hiring
if (menuMode === MODE.CONFIRM) {
    if (inputHandler.isBack()) {
        audioManager.playCancelSound()
        guiComponents.closePrompt()
        menuMode = MODE.BROWSE
        return
    }

    const answer = guiComponents.updatePrompt()

    if (answer === "yes") {
        const result = crewHiring.hireCrew(selectedCandidate.id)
        guiComponents.closePrompt()

        if (result === HIRE_RESULT.OK) {
            playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
            audioManager.playConfirmSound()
            refreshLists()
            menuMode = MODE.BROWSE
        } else {
            refreshLists()
            showNotice(HIRE_FAIL_MESSAGES[result] ?? "Could not hire that sailor!")
        }
        return
    }

    if (answer === "no") {
        audioManager.playCancelSound()
        guiComponents.closePrompt()
        menuMode = MODE.BROWSE
    }
    return
}
//==================================================================================
if (menuMode === MODE.NOTICE) {
    if (inputHandler.isConfirm() || inputHandler.isBack()) {
        audioManager.playConfirmSound()
        guiComponents.closePopUp()
        menuMode = MODE.BROWSE
    }
}

if (menuMode === MODE.MANAGE_CREW) {
    //crewManage owns its own Back handling now (closes itself on Back from its
    //BROWSE sub-state); we just watch `active` to know when it's done.
    crewManage.update()
    if (!crewManage.active) {
        menuMode = MODE.BROWSE
        crewCount = crewHiring.getCrewCount() //may have changed while the overlay was open
    }
}

}

export {
    update,
    hireList,
    hireNameList,
    hireWageList,
    hireHealthList,
    hireMoraleList,
    hireListIndex,
    selectedCandidate,
    crewCount,
    crewCapacity,
    menuMode,
    crewManage,
    MODE
}