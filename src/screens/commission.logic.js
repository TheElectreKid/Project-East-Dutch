import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo, gameState } from '../gameState.js' //gameState is temporary here for now
import { guiComponents } from '../guiComponents.js'
import { commissionSelection } from '../commissions.js'
import { playerCurrent } from '../player.js'

//Two list levels, so four lists on screen in total: the difficulty list, then the commissions
//of whichever difficulty was opened (Novice, Journeyman, Expert).
//  null              not entered yet, every visit rebuilds from the JSON
//  DIFFICULTY_SELECT the front list, first state on entering
//  COMMISSION_LIST   the commissions of activeDifficulty
//  LOAD_ERROR        commissionslist.json couldn't be read
//  CONFIRM_TAKE      "Take this commission?" prompt over the commission list
let listMode = null

let difficultyList = []
let difficultyListIndex = 0

let activeDifficulty = null
let commissionList = []
let commissionTitleList = []
let commissionListIndex = 0

//Everything the description box shows, already formatted. The form only draws these.
let infoTitle = ""
let infoStats = []
let infoDescription = ""

//=================================================================================
const capitalize = text => text ? text.charAt(0).toUpperCase() + text.slice(1) : "?"
const percent = value => typeof value === "number" ? `${Math.round(value * 100)}%` : "?"

function describeCommission(commission) {
    const route = commission.route ?? {}
    infoTitle = commission.title
    infoStats = [
        `Type: ${capitalize(commission.type)}`,
        `Cargo: ${commission.cargo}`,
        `Passengers: ${commission.passengers}`,
        `Risk: ${capitalize(commission.risk)}`,
        `Pay: ${commission.payout}C`,
        `Distance: ${route.distance ?? "?"}`,
        `Storms: ${percent(route.stormFrequency)}`,
        `Resupply: ${percent(route.supplyFrequency)}`,
        `Piracy: ${percent(route.piracyRisk)}`,
    ]
    infoDescription = commission.description ?? ""
}

function describeDifficulty(difficulty) {
    const commissions = commissionSelection.getCommissionsByDifficulty(difficulty)
    const payouts = commissions.map(commission => commission.payout)
    infoTitle = difficulty
    infoStats = [
        `Jobs: ${commissions.length}`,
        `Pay: ${Math.min(...payouts)}C-${Math.max(...payouts)}C`,
    ]
    infoDescription = ""
}

function clearInfo() {
    infoTitle = ""
    infoStats = []
    infoDescription = ""
}

function enterScreen() {
    difficultyListIndex = 0
    activeDifficulty = null
    commissionList = []
    commissionTitleList = []
    commissionListIndex = 0

    if (!commissionSelection.fillCommissionList()) {
        failToLoad()
        return
    }
    difficultyList = commissionSelection.getDifficulties()
    if (difficultyList.length === 0) {
        failToLoad()
        return
    }
    describeDifficulty(difficultyList[0])
    listMode = "DIFFICULTY_SELECT"
}

function failToLoad() {
    difficultyList = []
    clearInfo()
    audioManager.playCancelSound()
    guiComponents.showPopUp("Commissions could not be loaded!")
    listMode = "LOAD_ERROR"
}

function leaveScreen(gameState) {
    listMode = null
    guiComponents.closePopUp()
    gameState.resetLoadingScreen()
    audioManager.playConfirmSound()
    transitionStateTo(gameState, "PREPARATION")
}
//=================================================================================

function update(gameState) {
//=================================================================================
//Loading Screen
if (gameState.loadingScreen) {
    gameState.nowLoading()
    return
}
if (listMode === null) {
    enterScreen()
}
//==================================================================================
//Front list: pick a difficulty
//==================================================================================
if (listMode === "DIFFICULTY_SELECT") {
    if (inputHandler.isBack()) {
        leaveScreen(gameState)
        return
    }
    if (inputHandler.isUp()) {
        audioManager.playSelectSound()
        difficultyListIndex = Math.max(0, difficultyListIndex - 1)
        describeDifficulty(difficultyList[difficultyListIndex])
    }
    if (inputHandler.isDown()) {
        audioManager.playSelectSound()
        difficultyListIndex = Math.min(difficultyList.length - 1, difficultyListIndex + 1)
        describeDifficulty(difficultyList[difficultyListIndex])
    }
    if (inputHandler.isConfirm()) {
        const chosen = difficultyList[difficultyListIndex]
        const commissions = commissionSelection.getCommissionsByDifficulty(chosen)
        if (commissions.length === 0) {
            audioManager.playCancelSound()
            return
        }
        audioManager.playConfirmSound()
        activeDifficulty = chosen
        commissionList = commissions
        commissionTitleList = commissions.map(commission => commission.title)
        commissionListIndex = 0
        describeCommission(commissionList[0])
        listMode = "COMMISSION_LIST"
        return
    }
    return
}
//==================================================================================
//Commissions of the chosen difficulty
//==================================================================================
if (listMode === "COMMISSION_LIST") {
    if (inputHandler.isBack()) {
        audioManager.playCancelSound()
        activeDifficulty = null
        commissionList = []
        commissionTitleList = []
        commissionListIndex = 0
        describeDifficulty(difficultyList[difficultyListIndex])
        listMode = "DIFFICULTY_SELECT"
        return
    }
    if (inputHandler.isUp()) {
        audioManager.playSelectSound()
        commissionListIndex = Math.max(0, commissionListIndex - 1)
        describeCommission(commissionList[commissionListIndex])
    }
    if (inputHandler.isDown()) {
        audioManager.playSelectSound()
        commissionListIndex = Math.min(commissionList.length - 1, commissionListIndex + 1)
        describeCommission(commissionList[commissionListIndex])
    }
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        guiComponents.showPrompt("Take this commission?")
        listMode = "CONFIRM_TAKE"
        return
    }
    return
}
//==================================================================================
//Confirm taking the highlighted commission
//==================================================================================
if (listMode === "CONFIRM_TAKE") {
    if (inputHandler.isBack()) {
        audioManager.playCancelSound()
        //guiComponents.closePrompt()  Really weird misunderstanding on how this method works bruh
        listMode = "COMMISSION_LIST"
        return
    }

    const answer = guiComponents.updatePrompt()

    if (answer === "yes") {
        //Deep-copy so the voyage can mutate route/progress without touching
        //commissionSelection's cached list (the same array COMMISSION_LIST reads from).
        const picked = commissionList[commissionListIndex]
        gameState.activeCommission = { ...picked, route: { ...picked.route } }

        guiComponents.closePrompt()
        listMode = null
        gameState.resetLoadingScreen()
        audioManager.playConfirmSound()
        transitionStateTo(gameState, "DEPARTURE")
        return
    }

    if (answer === "no") {
        audioManager.playCancelSound()
        guiComponents.closePrompt()
        listMode = "COMMISSION_LIST"
    }
    return
}
//==================================================================================
if (listMode === "LOAD_ERROR") {
    if (inputHandler.isConfirm() || inputHandler.isBack()) {
        leaveScreen(gameState)
    }
}

}

export {
    update,
    listMode,
    difficultyList,
    difficultyListIndex,
    activeDifficulty,
    commissionTitleList,
    commissionListIndex,
    infoTitle,
    infoStats,
    infoDescription
}