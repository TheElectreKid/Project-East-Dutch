import { inputHandler } from "../input/inputHandler.js"
import { playerCurrent } from "../player.js"
import { gameState } from "../gameState.js"
import { guiComponents } from "../guiComponents.js"
import { audioManager } from "../audio.js"
import { randomIntwithRange } from "../utils.js"

let journeyProgress = 0.00
let currJourneyState = 0

//TEMP VALUES, replace with values retrieved from save data
let shipSpeed = 1.50
let shipDurability = 100

const journeyStates = Object.freeze({
    TRAVELING: 0,
    DOCK: 1,
    PIRATE_RAID: 2,
    DISEASE_EVENT: 3,
    WEATHER_EVENT: 4,
})


//=================================================================================
//=================================================================================
function update(gameState) {
    



if (currJourneyState === journeyStates.TRAVELING) {
    




}

}

export { update }