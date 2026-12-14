import { randomIntwithRange } from "./utils.js";
import { voyage, voyageStates, weatherStates } from "./voyage.js"
import { supplyShop } from "./supply.js"


//#region Event Architecture Notes

// New structure:
// When voyage.js calls eventRoll it simply selects what events randomly and returns a currEvent state
// When the event runs through its dedicated function, it must do a second roll and factor in a dedicated
// risk factor retrieved from the commission's own data.
// Refer to the original voyage.js and current voyage.js structure for reference.

//#endregion

//========================================================================================
//#region Event IDs & Manager
export const eventID = Object.freeze({
    NONE: 0,
    PIRATE_EVENT: 1,
    WEATHER_EVENT: 2,
    DISEASE_EVENT: 3
})

export const eventManager = {
    currEvent: eventID.NONE,

    //Event Roll ===============================================================================================================
    eventRoll() {
        //Roll from 0 to the no. of events currently available
        const numOfEvnts = Object.keys(eventID).length - 1
        const eventIdx = randomIntwithRange(0, numOfEvnts)

        if (eventIdx === 0) {
            this.currEvent = eventID.NONE //For insurance
            return eventID.NONE
        } 
        else if (Object.values(eventID).includes(eventIdx)) {
            this.currEvent = eventIdx;
            const eventName = Object.keys(eventID).find((key) => eventID[key] === eventIdx);
            console.log(`Rolled event: ${eventName} (${eventIdx})`);
            return eventIdx
        } 
        console.log('Error: Unable to run event after roll!')
        return 0
    },
}
//========================================================================================
//#endregion

//========================================================================================
export const evntChcRolls = {
    [eventID.PIRATE_EVENT]: () => pirateEvent.roll(),
    [eventID.WEATHER_EVENT]: () => weatherEvent.roll(),
    [eventID.DISEASE_EVENT]: () => diseaseEvent.roll(),
}
//========================================================================================

//#region pirateEvent
//========================================================================================
export const pirateEvent = {
    roll() {
        // Only pull pirate + hull/speed factors needed for a pirate check
        const eventFactor = voyage.piracyRisk ?? 0
        const durabilityFactor = voyage.shipMaxDurability
            ? (voyage.shipMaxDurability - voyage.shipDurability) / voyage.shipMaxDurability
            : 0
        const speedFactor = voyage.shipSpeed || 1
        const chance = (eventFactor + durabilityFactor / speedFactor) / speedFactor

        if (chance > randomNumwithRange(0.0, 1.00)) {
            eventManager.currEvent = eventID.PIRATE_EVENT
            voyage.currentState = voyageStates.EVENT
            this.update()
            return
        }
        reventManager.currEvent = eventID.NONE
    },
//==============================================
    update() {
        if (eventManager.currEvent === eventID.PIRATE_EVENT && voyage.currentState === voyageStates.EVENT) {
            

        }
    },

//==============================================
    draw() {

    }
}
//========================================================================================
//#endregion

//#region weatherEvent
//========================================================================================
export const weatherEvent = {
    //========================================================================================
    // The weather event is unlike other events since it isn't a looping function, its effects are only
    // applied once and its state and debuffs continue throughout the day.
    //========================================================================================
    roll() {
            // Only pull storm frequency + hull/speed factors needed for a weather check
            const eventFactor = voyage.stormFrequency ?? 0
            const durabilityFactor = voyage.shipMaxDurability
                ? (voyage.shipMaxDurability - voyage.shipDurability) / voyage.shipMaxDurability
                : 0
            const speedFactor = voyage.shipSpeed || 1
            const chance = (eventFactor + durabilityFactor / speedFactor) / speedFactor

            if (chance > randomNumwithRange(0.0, 1.00)) {
                eventManager.currEvent = eventID.WEATHER_EVENT
                voyage.currentState = voyageStates.EVENT
                this.weatherUpdate()
                this.update()
                return true
            }
            return false
    },

    update() {
        if (eventManager.currEvent === eventID.WEATHER_EVENT && voyage.currentState === voyageStates.EVENT) {
            //Pirate event menu logic/loop
        }
    },
    
    draw() {

    },

    weatherUpdate() {
        //Change weather
        this.changeWeather()

        switch (voyage.currentWeather) {
            case weatherStates.FAIR_WINDS:
                voyage.shipSpeed = voyage.shipDefaultSpeed
            case weatherStates.CALM_DOLDRUMS: {
                voyage.shipSpeed = voyage.shipDefaultSpeed
                const debuff = voyage.shipSpeed - 0.5
                voyage.shipSpeed = debuff
                voyage.log("Weather Update: The skies are clear! Cap'n!")
                return }
            case weatherStates.TROPICAL_TORRENT: {
                voyage.shipSpeed = voyage.shipDefaultSpeed
                const buff = voyage.shipSpeed + 0.2
                voyage.shipSpeed = buff
                voyage.log("Weather Update: Sudden downpour, the winds are shaking us!")
                return }
            case weatherStates.GALE_FORCE_WINDS: {
                voyage.shipSpeed = voyage.shipDefaultSpeed
                const buff = voyage.shipSpeed + 0.3
                voyage.shipSpeed = buff
                const debuffRoll = randomIntwithRange(0, 100)
                if (roll > 75 && roll <= 100) {
                    const debuff = voyage.shipDurability - 5
                    voyage.shipDurability = debuff
                }          
                return }
            case weatherStates.ROUGH_SWELLS: {
                voyage.shipSpeed = voyage.shipDefaultSpeed
                const buff = voyage.shipSpeed + 0.5
                voyage.shipSpeed = buff
                const debuffRoll = randomIntwithRange(0, 100)
                if (debuffRoll > 80 && debuffRoll <= 100) {
                    const debuffPower = randomIntwithRange(10, 15)
                    const debuff = voyage.shipDurability - debuffPower
                    voyage.shipDurability = debuff
                }
                return }
            case weatherStates.SALINE_FOG: {
                voyage.shipSpeed = voyage.shipDefaultSpeed
                const debuffRoll = randomIntwithRange(0, 100)
                if (roll > 50 && roll <= 100) {
                    const debuff = voyage.shipDurability - 5
                    voyage.shipDurability = debuff
                }       
                return }
            case weatherStates.TEMPEST: {
                voyage.shipSpeed = voyage.shipDefaultSpeed
                const buff = voyage.shipSpeed + 0.8
                voyage.shipSpeed = buff
                voyage.log("Weather Update: A monstrous tempest bears down on us!")

                if (voyage.shipDurability < 40) {
                    //Damage random crew mate with 20 dmg
                    const crewIds = Object.keys(voyage.crewMates)
                    if (crewIds.length > 0) {
                        const randomIndex = randomIntwithRange(0, crewIds.length - 1)
                        const crewId = crewIds[randomIndex]
                        voyage.dmgCrewMate(crewId, 20)
                    }

                    //Lose 30% of current water reserves
                    const waterId = supplyShop.lookupItemID['water']
                    const currentWater = voyage.inventory[waterId] ?? 0
                    voyage.inventory[waterId] = Math.floor(currentWater * 0.7)
                }

                return }    
                
        }

    },

    changeWeather() {
        if (voyage.currentState === voyageStates.WEATHER_EVENT) {
            const roll = randomIntwithRange(0, 100)

            // ==============================================================
            if (voyage.risk === 0) {
                if (roll <= 50) {
                    voyage.currentWeather = weatherStates.FAIR_WINDS
                    return
                }
                if (roll > 50 && roll <= 80) {
                    voyage.currentWeather = weatherStates.CALM_DOLDRUMS
                    return
                }
                if (roll > 80 && roll <= 100) {
                    voyage.currentWeather = weatherStates.TROPICAL_TORRENT
                    return
                }
            }
        
            // ==============================================================
            if (voyage.risk === 1) {
                if (roll <= 20) {
                    voyage.currentWeather = weatherStates.FAIR_WINDS
                    return 
                }
                if (roll > 20 && roll <= 50) {
                    voyage.currentWeather = weatherStates.CALM_DOLDRUMS
                    return
                }
                if (roll > 50 && roll <= 75) {
                    voyage.currentWeather = weatherStates.TROPICAL_TORRENT
                    return
                }
                if (roll > 75 && roll <= 88) {
                    voyage.currentWeather = weatherStates.GALE_FORCE_WINDS
                    return
                }
                if (roll > 88 && roll <= 100) {
                    voyage.currentWeather = weatherStates.ROUGH_SWELLS
                    return
                }
            }

            // ==============================================================
            if (voyage.risk >= 2) {
                if (roll <= 10) {
                    voyage.currentWeather = weatherStates.FAIR_WINDS
                    return
                }
                if (roll > 10 && roll <= 25) {
                    voyage.currentWeather = weatherStates.CALM_DOLDRUMS
                    return
                }
                if (roll > 25 && roll <= 45) {
                    voyage.currentWeather = weatherStates.TROPICAL_TORRENT
                    return
                }
                if (roll > 45 && roll <= 65) {
                    voyage.currentWeather = weatherStates.GALE_FORCE_WINDS
                    return
                }
                if (roll > 65 && roll <= 80) {
                    voyage.currentWeather = weatherStates.ROUGH_SWELLS
                    return
                }
                if (roll > 80 && roll <= 90) {
                    voyage.currentWeather = weatherStates.SALINE_FOG
                    return
                }
                if (roll > 90 && roll <= 100) {
                    voyage.currentWeather = weatherStates.TEMPEST
                    return
                }
            }
            // ==============================================================
        }
    }

}
//========================================================================================
//#endregion

//#region diseaseEvent
//========================================================================================
const diseaseEvent = {
    roll() {
            // Only pull crew health/disease factor needed for a disease check
            const eventFactor = voyage.getDiseaseRiskFactor ? voyage.getDiseaseRiskFactor() : 0
            const speedFactor = voyage.shipSpeed || 1
            const chance = eventFactor / speedFactor

            if (chance > randomNumwithRange(0.0, 1.00)) {
                eventManager.currEvent = eventID.DISEASE_EVENT
                voyage.currentState = voyageStates.EVENT
                this.update()
                return true
            }
            return false
    },

    update() {
        if (voyage.currentState === voyageStates.EVENT && eventManager.currEvent === events.DISEASE_EVENT) {
            //Run the event and loop it
            console.log("Disease Event is running")
        }
    },

    draw() {

    }
}
//========================================================================================
//#endregion
