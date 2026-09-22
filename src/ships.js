import fs from 'fs'
import { GAME_DATA } from './paths.js'
import { playerCurrent } from './player.js'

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

        playerCurrent.loadedPlayerData.ships[shipDataSelected.id] = shipDataSelected
        

        return 0
    },

    checkOwnership(ship) {
        if (playerCurrent.loadedPlayerData.ships.hasOwnProperty(String(ship))) {
            return true
        }
        return false
    }
}

export { shipData, shipBuilder }