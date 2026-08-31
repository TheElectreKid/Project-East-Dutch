import { playerCurrent } from './player.js'

//Note that this data might be moved somewhere when expanded.
const shipData = {
    //Stores the data about ships.
    sloop: {id: 0, cargo: 500, passengerSlots: 4, crewSlots: 5,  speed: 1.5, durability: 100, cost: 5000},
    schooner:  {id: 1, cargo: 1000, passengerSlots: 10, crewSlots: 10, speed: 1.3, durability: 180, cost: 10000},
    brig: {id: 2, cargo: 2000, passengerSlots: 16, crewSlots: 60, speed: 1.0, durability: 400, cost: 25000},
}


const shipBuilder = {
    purchaseShip(ship) {
        const shipCostWhenPurchase = shipData[ship].cost
        if (shipCostWhenPurchase > playerCurrent.loadedPlayerData.money) {
            return "Not enough money!"
        }
        playerCurrent.loadedPlayerData.money -= shipCostWhenPurchase
        playerCurrent.loadedPlayerData.ship = shipData[ship]

        return "Purchase successful!"
    }
}

export { shipData, shipBuilder }