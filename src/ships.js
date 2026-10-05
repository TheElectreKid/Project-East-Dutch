import fs from 'fs'
import { GAME_DATA } from './paths.js'
import { playerCurrent } from './player.js'

import r from 'raylib'
import { inputHandler } from './input/inputHandler.js'
import { audioManager } from './audio.js'
import { guiComponents } from './guiComponents.js'

const shipData = {}

const shipBuilder = {
    shipList: [],

    readShipList() {
        try {
            const shipListRead = fs.readFileSync(`${GAME_DATA}/shiplist.json`, 'utf-8')
            const shipList = JSON.parse(shipListRead)
            return shipList
        } catch (error) {
            console.log("ERROR! Unable to load ship list!")
        }
    },

    fillShipData() {
        const shipList = this.readShipList()

        for (const [key, value] of Object.entries(shipList)) {
            shipData[key] = value
        }
    },

    lookupShipID(ship) {
        const shipInfo = shipData[ship]

        if (!shipInfo) return undefined

        return shipInfo.id
    },

    fillShipList() {
        this.shipList = []
        this.fillShipData()

        for (const [key, value] of Object.entries(shipData)) {
            this.shipList.push({
                id: value.id,
                name: value.name,
                cargo: value.cargo,
                passengerSlots: value.passengerSlots,
                crewSlots: value.crewSlots,
                speed: value.speed,
                durability: value.durability,
                cost: value.cost
            })
        }

        return this.shipList
    },

    purchase(ship) {
        if (!ship) {
            return -3
        }

        const shipDataSelected = Object.values(shipData)
            .find(objShip => objShip.name === ship)

        if (!shipDataSelected) {
            return -2
        }

        const shipPurchasedCost = shipDataSelected.cost

        if (shipPurchasedCost > playerCurrent.loadedPlayerData.money) {
            return -1
        }

        playerCurrent.loadedPlayerData.money -= shipPurchasedCost

        if (Object.keys(playerCurrent.loadedPlayerData.currentShip).length > 0) {
            playerCurrent.loadedPlayerData.ships[shipDataSelected.id] = shipDataSelected
            console.log("currentShip is occupied! Moving to ships...")
            return 0
        }

        playerCurrent.loadedPlayerData.currentShip = shipDataSelected

        return 0
    },

    checkOwnership(ship) {
        if (playerCurrent.loadedPlayerData.ships.hasOwnProperty(String(ship))) {
            return true
        }
        if (playerCurrent.loadedPlayerData.currentShip.id === ship) {
            return true
        }
        return false
    },

    //Includes currentShip, not just the `ships` reserve: purchase() puts the
    //very first ship bought straight into currentShip and never into `ships`,
    //so a picker built only from `ships` would never be able to show (or switch
    //back to) that first ship at all. currentShip is listed first.
    getOwnedShips() {
        const reserve = Object.values(playerCurrent.loadedPlayerData?.ships ?? {})
        const current = playerCurrent.loadedPlayerData?.currentShip
        if (current && Object.keys(current).length > 0) {
            return [current, ...reserve]
        }
        return reserve
    }
}



const SHIP_MANAGE_MODE = Object.freeze({
    BROWSE: 0,
    ACTION_SELECT: 1,
    CONFIRM_CHANGE: 2,
    NOTICE: 3
})


//It still loads in the cure

const shipManage = {
    active: false,
    mode: SHIP_MANAGE_MODE.BROWSE,
    actions: ["Use as current"],
    actionIndex: 0,
    menuSelectIndex: 0,
    ownedShipsList: [],
    ownedShipsNameList: [],

    //Mirrors crewManage.loadCurrentCrew(): called fresh on open(), never cached
    //at module-load time (the save isn't even loaded yet when this file first runs).
    loadOwnedShips() {
        this.ownedShipsList = shipBuilder.getOwnedShips()
        this.ownedShipsNameList = this.ownedShipsList.map(ship => ship.name)
        this.menuSelectIndex = Math.max(0, Math.min(this.menuSelectIndex, this.ownedShipsList.length - 1))
        return this.ownedShipsList.length > 0 ? 0 : 1
    },

    selectedShip() {
        return this.ownedShipsList[this.menuSelectIndex] ?? null
    },

    //Same contract as crewManage.open(): 0 on success, 1 if there's nothing to show.
    open() {
        const result = this.loadOwnedShips()
        if (result === 1) return 1
        this.active = true
        this.mode = SHIP_MANAGE_MODE.BROWSE
        this.menuSelectIndex = 0
        return 0
    },

    close() {
        this.active = false
        this.mode = SHIP_MANAGE_MODE.BROWSE
        guiComponents.closePrompt()
    },

    changeCurrentShip(ship) {
        if (!shipBuilder.checkOwnership(ship)) {
            console.log("You don't own this ship!")
            return -2
        }

        const currentShip = playerCurrent.loadedPlayerData.currentShip
        if (currentShip?.id === ship) {
            return -3 //already the current ship, nothing to do
        }

        const newCurrentShip = playerCurrent.loadedPlayerData.ships[String(ship)]
        if (newCurrentShip === undefined) {
            console.log("Could not find ship in ships!")
            return -1
        }

        //For some reason switching to a smaller ship still works, lets you switch. It should send a popup to prevent usage!
        const currentCrewCount = Object.keys(playerCurrent.loadedPlayerData.crewMates ?? {}).length
        if (currentCrewCount > newCurrentShip.crewSlots) {
            console.log(`Crew size exceeds ship capacity!`)
            return -4
        }

        if (Object.keys(currentShip ?? {}).length > 0) {
            //Copy the currentShip back to the ships reserve if its occupied
            playerCurrent.loadedPlayerData.ships[currentShip.id] = currentShip
        }
        playerCurrent.loadedPlayerData.currentShip = newCurrentShip
        delete playerCurrent.loadedPlayerData.ships[String(ship)]
        return 0
    },

    //Same shape as crewManage.update(): owns its own Back handling, a host screen
    //just calls this every frame while `active` is true and watches `active` after.
    update() {
    //==================================================================================
    if (this.mode === SHIP_MANAGE_MODE.BROWSE) {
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
            this.menuSelectIndex = Math.min(this.ownedShipsList.length - 1, this.menuSelectIndex + 1)
        }
        if (inputHandler.isConfirm()) {
            if (!this.selectedShip()) {
                audioManager.playCancelSound()
                return
            }
            audioManager.playConfirmSound()
            this.actionIndex = 0
            this.mode = SHIP_MANAGE_MODE.ACTION_SELECT
        }
        return
    }
    //==================================================================================
    //Action selector: what to do with the highlighted ship
    //==================================================================================
    if (this.mode === SHIP_MANAGE_MODE.ACTION_SELECT) {
        if (inputHandler.isBack()) {
            audioManager.playCancelSound()
            this.mode = SHIP_MANAGE_MODE.BROWSE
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
            if (action === "Use as current") {
                const target = this.selectedShip()
                if (target?.id === playerCurrent.loadedPlayerData.currentShip?.id) {
                    audioManager.playCancelSound()
                    guiComponents.showPopUp("Already your current ship!")
                    this.mode = SHIP_MANAGE_MODE.NOTICE
                    return
                }
                audioManager.playConfirmSound()
                guiComponents.showPrompt(`Use as the current ship?`)
                this.mode = SHIP_MANAGE_MODE.CONFIRM_CHANGE
            }
        }
        return
    }
    //==================================================================================
    //Confirm switching to the highlighted ship
    //==================================================================================
    if (this.mode === SHIP_MANAGE_MODE.CONFIRM_CHANGE) {
        if (inputHandler.isBack()) {
            audioManager.playCancelSound()
            guiComponents.closePrompt()
            this.mode = SHIP_MANAGE_MODE.ACTION_SELECT
            return
        }

        const answer = guiComponents.updatePrompt()

        if (answer === "yes") {
            const target = this.selectedShip()
            guiComponents.closePrompt()
            const result = this.changeCurrentShip(target.id)

            if (result === -4) {
                audioManager.playCancelSound()
                guiComponents.showPopUp("Crew exceeds ship capacity")
                this.mode = SHIP_MANAGE_MODE.NOTICE
                return

            }

            audioManager.playConfirmSound()
            this.loadOwnedShips()
            this.mode = SHIP_MANAGE_MODE.BROWSE
            return
        }

        if (answer === "no") {
            audioManager.playCancelSound()
            guiComponents.closePrompt()
            this.mode = SHIP_MANAGE_MODE.ACTION_SELECT
        }
    }
    if (this.mode === SHIP_MANAGE_MODE.NOTICE) {
        if (inputHandler.isConfirm() || inputHandler.isBack()) {
            guiComponents.closePopUp()
            this.mode = SHIP_MANAGE_MODE.BROWSE
        }
    }
    },

    //Dedicated renderer: left panel is the ship list, right panel is the selected
    //ship's stats. Same escape hatch as crewManage.draw(): skip this and read
    //ownedShipsList/ownedShipsNameList/selectedShip() yourself for a custom look.
    draw(font) {
        if (!this.active) return

        guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
            borderEnabled: false,
            fillColor: r.BLACK,
            opacity: 0.45,
        })

        const leftX = 60, leftY = 60, leftW = 260, leftH = 300
        const rightX = 340, rightY = 60, rightW = 240, rightH = 300

        guiComponents.drawPanel(leftX, leftY, leftW, leftH)
        r.DrawTextEx(font, "Ships", { x: leftX + 20, y: leftY + 16 }, 13, 2, r.RAYWHITE)
        guiComponents.drawMenuList(this.ownedShipsNameList, this.menuSelectIndex, leftX + 20, leftY + 44, 20, font, {
            fontSize: 12,
            selectedColor: r.YELLOW,
            selector: ">"
        })

        guiComponents.drawPanel(rightX, rightY, rightW, rightH)
        r.DrawTextEx(font, "Stats", { x: rightX + 20, y: rightY + 16 }, 13, 2, r.RAYWHITE)
        const sel = this.selectedShip()
        if (sel) {
            const isCurrent = sel.id === playerCurrent.loadedPlayerData.currentShip?.id
            r.DrawTextEx(font, `Name: ${sel.name}${isCurrent ? " *" : ""}`, { x: rightX + 20, y: rightY + 48 },  12, 2, r.WHITE)
            r.DrawTextEx(font, `Cargo: ${sel.cargo}`,               { x: rightX + 20, y: rightY + 70 },  12, 2, r.WHITE)
            r.DrawTextEx(font, `Passengers: ${sel.passengerSlots}`, { x: rightX + 20, y: rightY + 92 },  12, 2, r.WHITE)
            r.DrawTextEx(font, `Crew: ${sel.crewSlots}`,            { x: rightX + 20, y: rightY + 114 }, 12, 2, r.WHITE)
            r.DrawTextEx(font, `Speed: ${sel.speed}`,               { x: rightX + 20, y: rightY + 136 }, 12, 2, r.WHITE)
            r.DrawTextEx(font, `Durability: ${sel.durability}`,     { x: rightX + 20, y: rightY + 158 }, 12, 2, r.WHITE)
        }

        if (this.mode === SHIP_MANAGE_MODE.ACTION_SELECT) {
            //Kept within the left panel's own width (leftX to leftX+leftW), so it
            //can never overlap the right stats panel regardless of how many stat
            //lines that panel is showing.
            const aw = 270, ah = 90
            const ax = leftX + (leftW - aw) / 2
            const ay = (guiComponents.screenHeight - ah) / 2
            guiComponents.drawPanel(ax, ay, aw, ah, { borderThickness: 3 })
            guiComponents.drawMenuList(this.actions, this.actionIndex, ax + 20, ay + 24, 20, font, {
                fontSize: 12,
                selectedColor: r.YELLOW,
                selector: ">"
            })
        }

        if (guiComponents.isPopUpActive()) {
            guiComponents.drawPopUp(font)
        }
        if (guiComponents.isPromptActive()) {
            guiComponents.drawPromptEx(font, 420, 100)
        }

        r.DrawTextEx(font, "* = current ship", { x: rightX, y: rightY + leftH + 2 }, 10, 2, r.RAYWHITE)
        r.DrawTextEx(font, "Select: Enter   Back: Esc", { x: leftX, y: leftY + leftH + 18 }, 10, 2, r.RAYWHITE)
    }
}

export { shipData, shipBuilder, shipManage }