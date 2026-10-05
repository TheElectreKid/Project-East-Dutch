import fs from 'fs'
import { CREWNAME_FILE } from './paths.js'
import { playerCurrent } from './player.js'
import { randomIntwithRange } from './utils.js'

import r from 'raylib'
import { gameState } from './gameState.js' //DO NOT REFERENCE OUTSIDE FUNCTIONS!! YOU HAD BEEN WARNED!!
import { inputHandler } from './input/inputHandler.js'
import { audioManager } from './audio.js'
import { guiComponents } from './guiComponents.js'

//============================================================================================
//Crew Hiring
//============================================================================================
// Data flow, same idea as ships.js:
//   crewnamelist.json  ->  names only
//   generateHiringPool ->  random candidates { id, name, wage, health, morale }
//   hiringPool         ->  lives in the SAVE (playerCurrent.loadedPlayerData.hiringPool), so
//                          quitting and reloading can't be used to reroll the tavern
//   crewMates          ->  hired crew, an object keyed by id, exactly like `ships`
//
// The pool is limited (HIRING_POOL_SIZE) and only refreshes when refreshHiringPool() is called.
// Call that when a journey finishes, then write the save.
//
// Wage is stored here, but nothing charges it yet. That belongs to the voyage loop.
//============================================================================================

const HIRING_POOL_SIZE = 8

//"Reasonable ranges", nothing like 10 Health and 100 Morale
const CREW_STAT_RANGES = Object.freeze({
    wage:   { min: 3,  max: 8 },
    health: { min: 70, max: 100 },
    morale: { min: 60, max: 100 },
})

const HIRE_RESULT = Object.freeze({
    OK: 0,
    NO_SAVE: -1,
    NOT_IN_POOL: -2,
    NO_SHIP: -3,
    CREW_FULL: -4,
})

//Junk function, change this later. I definitely did not write this, it was the A.I 
//Functions like these are redundant!
function saveData() {
    return playerCurrent.loadedPlayerData
}

function rollStat(range) {
    return randomIntwithRange(range.min, range.max)
}

const crewHiring = {
    crewNames: [],

    //Synchronous on purpose. update() can't await, and the old async version was never awaited,
    //so crewNames was still empty when the first list got generated.
    receiveCrewNames() {
        if (this.crewNames.length > 0) return true
        try {
            const names = JSON.parse(fs.readFileSync(CREWNAME_FILE, 'utf-8'))
            if (!Array.isArray(names) || names.length === 0) {
                console.error("Crewname list is empty or malformed!")
                return false
            }
            this.crewNames = names
            return true
        }
        catch (error) {
            console.error("Crewname list could not be found!", error)
            return false
        }
    },

    //Ids only ever grow, so a hired crewmate can never share an id with a candidate.
    nextCrewId() {
        const data = saveData()
        const ids = [
            ...Object.keys(data.crewMates ?? {}).map(Number),
            ...(data.hiringPool ?? []).map(candidate => candidate.id),
        ]
        return ids.length > 0 ? Math.max(...ids) + 1 : 1
    },

    generateHiringPool(size = HIRING_POOL_SIZE) {
        if (!this.receiveCrewNames()) return []

        const names = [...this.crewNames]
        const count = Math.min(size, names.length)
        const startId = this.nextCrewId()

        //Partial shuffle, so no two candidates in the same pool share a name
        for (let i = 0; i < count; i++) {
            const j = randomIntwithRange(i, names.length - 1)
            ;[names[i], names[j]] = [names[j], names[i]]
        }

        return names.slice(0, count).map((name, i) => ({
            id: startId + i,
            name,
            wage: rollStat(CREW_STAT_RANGES.wage),
            health: rollStat(CREW_STAT_RANGES.health),
            morale: rollStat(CREW_STAT_RANGES.morale),
        }))
    },

    //Fills the pool if the save has none (new save, or a save from before this existed).
    //An EMPTY pool is not "no pool": if you hired everyone, the tavern stays empty until the next journey.
    //Returns true if it generated one, so the caller knows to write the save.
    ensureHiringPool() {
        const data = saveData()
        if (!data || Array.isArray(data.hiringPool)) return false

        const pool = this.generateHiringPool()
        if (pool.length === 0) return false //names failed to load, try again next visit

        data.hiringPool = pool
        return true
    },

    //Call when a journey finishes, then writePlayerSave.
    refreshHiringPool() {
        const data = saveData()
        if (!data) return false

        const pool = this.generateHiringPool()
        if (pool.length === 0) return false

        data.hiringPool = pool
        return true
    },

    getCrewCount() {
        const data = saveData()
        return Object.keys(data?.crewMates ?? {}).length
    },

    //Crew room is whichever ship is currently active. gameState is imported directly
    //(see the circular-import note on crewManage.removeCrewMate below) rather than
    //threaded as a parameter, now that the import is already established here.
    getCrewCapacity() {
        return playerCurrent?.loadedPlayerData?.currentShip?.crewSlots ?? 0
    },

    hireCrew(candidateId) {
        const data = saveData()
        if (!data) return HIRE_RESULT.NO_SAVE

        const poolIndex = (data.hiringPool ?? []).findIndex(candidate => candidate.id === candidateId)
        if (poolIndex === -1) return HIRE_RESULT.NOT_IN_POOL

        const capacity = this.getCrewCapacity()
        if (capacity === 0) return HIRE_RESULT.NO_SHIP
        if (this.getCrewCount() >= capacity) return HIRE_RESULT.CREW_FULL

        const [candidate] = data.hiringPool.splice(poolIndex, 1)
        data.crewMates ??= {}
        data.crewMates[candidate.id] = { ...candidate }

        return HIRE_RESULT.OK
    },
}
//============================================================================================================================================
//Sub-states once the overlay is open. BROWSE is the left/right panel view;
//ACTION_SELECT is the small "what do you want to do with this crewman" menu
//that Enter opens (just "Remove" for now, built to take more actions later);
//CONFIRM_REMOVE is the yes/no prompt for the Remove action specifically.
const CREW_MANAGE_MODE = Object.freeze({ BROWSE: 0, ACTION_SELECT: 1, CONFIRM_REMOVE: 2 })

const crewManage = {
    active: false,
    mode: CREW_MANAGE_MODE.BROWSE,
    menuSelectIndex: 0,
    actions: ["Dismiss"],
    actionIndex: 0,
    crewNameList: [],
    crewList: [],
    crewCurrent: {},

    checkCrewExist() {
        return Object.keys(playerCurrent.loadedPlayerData?.crewMates ?? {}).length > 0
    },

    loadCurrentCrew() {
        if (!this.checkCrewExist()) {
            return 1
        }

        this.crewCurrent = playerCurrent.loadedPlayerData.crewMates
        this.crewList = Object.values(this.crewCurrent).map(value => ({
            id: value.id,
            name: value.name,
            wage: value.wage,
            health: value.health,
            morale: value.morale
        }))
        this.crewNameList = this.crewList.map(crew => crew.name)

        //A removal shrinks the list, keep the cursor on a real row
        this.menuSelectIndex = Math.max(0, Math.min(this.menuSelectIndex, this.crewList.length - 1))

        return 0
    },

    selectedCrew() {
        return this.crewList[this.menuSelectIndex] ?? null
    },

    //Call this instead of flipping `active` by hand: it loads the crew first and
    //tells the caller (via the return value) whether there was anyone to manage.
    //Returns 0 on success, 1 if the player has no crew (caller should show a notice).
    open() {
        const result = this.loadCurrentCrew()
        if (result === 1) return 1
        this.active = true
        this.mode = CREW_MANAGE_MODE.BROWSE
        this.menuSelectIndex = 0
        return 0
    },

    close() {
        this.active = false
        this.mode = CREW_MANAGE_MODE.BROWSE
        guiComponents.closePrompt()
    },

    removeCrewMate(crewMateKey) {
        if(!this.crewCurrent[crewMateKey]) {
            console.log(`Crewmate with key ${crewMateKey} not found`)
            return
        }
        delete this.crewCurrent[crewMateKey]
        this.loadCurrentCrew()
        playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
        return
    },

    //Owns its own Back handling (unlike the old version): a screen that opens this
    //overlay just calls update() every frame while `active` is true, and checks
    //`active` afterward to know when to fall back to its own menu.
    update() {
    //==================================================================================
    if (this.mode === CREW_MANAGE_MODE.BROWSE) {
        if (inputHandler.isBack()) {
            audioManager.playCancelSound()
            this.close()
            return
        }
        if (inputHandler.isUp()) {
            audioManager.playSelectSound()
            this.menuSelectIndex = Math.max(0, this.menuSelectIndex - 1)
        }
        if (inputHandler.isDown()) {
            audioManager.playSelectSound()
            this.menuSelectIndex = Math.min(this.crewList.length - 1, this.menuSelectIndex + 1)
        }
        if (inputHandler.isConfirm()) {
            if (!this.selectedCrew()) {
                audioManager.playCancelSound()
                return
            }
            audioManager.playConfirmSound()
            this.actionIndex = 0
            this.mode = CREW_MANAGE_MODE.ACTION_SELECT
        }
        return
    }
    //==================================================================================
    //Action selector: what to do with the highlighted crewman
    //==================================================================================
    if (this.mode === CREW_MANAGE_MODE.ACTION_SELECT) {
        if (inputHandler.isBack()) {
            audioManager.playCancelSound()
            this.mode = CREW_MANAGE_MODE.BROWSE
            return
        }
        if (inputHandler.isUp()) {
            audioManager.playSelectSound()
            this.actionIndex = Math.max(0, this.actionIndex - 1)
        }
        if (inputHandler.isDown()) {
            audioManager.playSelectSound()
            this.actionIndex = Math.min(this.actions.length - 1, this.actionIndex + 1)
        }
        if (inputHandler.isConfirm()) {
            const action = this.actions[this.actionIndex]
            if (action === "Dismiss") {
                audioManager.playConfirmSound()
                guiComponents.showPrompt(`Dismiss ${this.selectedCrew().name} from the crew?`)
                this.mode = CREW_MANAGE_MODE.CONFIRM_REMOVE
            }
        }
        return
    }
    //==================================================================================
    //Confirm removing the highlighted crewman
    //==================================================================================
    if (this.mode === CREW_MANAGE_MODE.CONFIRM_REMOVE) {
        if (inputHandler.isBack()) {
            audioManager.playCancelSound()
            guiComponents.closePrompt()
            this.mode = CREW_MANAGE_MODE.ACTION_SELECT
            return
        }

        const answer = guiComponents.updatePrompt()

        if (answer === "yes") {
            const target = this.selectedCrew()
            guiComponents.closePrompt()
            this.removeCrewMate(target.id)
            audioManager.playConfirmSound()
            this.mode = CREW_MANAGE_MODE.BROWSE
            return
        }

        if (answer === "no") {
            audioManager.playCancelSound()
            guiComponents.closePrompt()
            this.mode = CREW_MANAGE_MODE.ACTION_SELECT
        }
    }
    },

    //Dedicated renderer: left panel is the crew list, right panel is the selected
    //crewman's stats. A screen can call this and be done, or skip it entirely and
    //draw crewList/crewNameList/selectedCrew() itself for a custom look.
    draw(font) {
        if (!this.active) return

        //Dim backdrop so the overlay reads as being on top of the whole screen
        guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
            borderEnabled: false,
            fillColor: r.BLACK,
            opacity: 0.45,
        })

        const leftX = 60, leftY = 60, leftW = 260, leftH = 300
        const rightX = 340, rightY = 60, rightW = 240, rightH = 300

        //Left panel: crew list
        guiComponents.drawPanel(leftX, leftY, leftW, leftH)
        r.DrawTextEx(font, "Crew", { x: leftX + 20, y: leftY + 16 }, 13, 2, r.RAYWHITE)
        guiComponents.drawMenuList(this.crewNameList, this.menuSelectIndex, leftX + 20, leftY + 44, 20, font, {
            fontSize: 12,
            selectedColor: r.YELLOW,
            selector: ">"
        })

        //Right panel: stats of whoever is highlighted
        guiComponents.drawPanel(rightX, rightY, rightW, rightH)
        r.DrawTextEx(font, "Stats", { x: rightX + 20, y: rightY + 16 }, 13, 2, r.RAYWHITE)
        const sel = this.selectedCrew()
        if (sel) {
            r.DrawTextEx(font, `Name: ${sel.name}`,     { x: rightX + 20, y: rightY + 48 },  12, 2, r.WHITE)
            r.DrawTextEx(font, `Wage: ${sel.wage}C`,    { x: rightX + 20, y: rightY + 70 },  12, 2, r.WHITE)
            r.DrawTextEx(font, `Health: ${sel.health}`, { x: rightX + 20, y: rightY + 92 },  12, 2, r.WHITE)
            r.DrawTextEx(font, `Morale: ${sel.morale}`, { x: rightX + 20, y: rightY + 114 }, 12, 2, r.WHITE)
        }

        //Action selector overlay
        if (this.mode === CREW_MANAGE_MODE.ACTION_SELECT) {
            const aw = 200, ah = 90
            const ax = (guiComponents.screenWidth - aw) / 2
            const ay = (guiComponents.screenHeight - ah) / 2
            guiComponents.drawPanel(ax, ay, aw, ah, { borderThickness: 3 })
            guiComponents.drawMenuList(this.actions, this.actionIndex, ax + 20, ay + 24, 20, font, {
                fontSize: 12,
                selectedColor: r.YELLOW,
                selector: ">"
            })
        }

        if (guiComponents.isPromptActive()) {
            guiComponents.drawPromptEx(font, 460, 100)
        }

        r.DrawTextEx(font, "Select: Enter   Back: Esc", { x: leftX, y: leftY + leftH + 12 }, 10, 2, r.RAYWHITE)
    }
}

export { crewHiring, crewManage, HIRE_RESULT, HIRING_POOL_SIZE }