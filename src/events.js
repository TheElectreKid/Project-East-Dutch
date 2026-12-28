import r from "raylib"
import { inputHandler } from "./input/inputHandler.js"
import { audioManager } from "./audio.js"

import { randomNumwithRange, randomIntwithRange} from "./utils.js";
import { voyage, voyageStates, weatherStates } from "./voyage.js"
import { guiComponents } from "./guiComponents.js";
import { supplyShop } from "./supply.js"

// Debugging Notes at 17.12.26 22:53
// Pirate Events work, alot of the other stuff still needs more work however.
// Specfically the weather and disease events. Something is keeping them from
// drawing properly. 

// Consider stopping the ship during specific events.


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
    [eventID.NONE]: () => {},
    [eventID.PIRATE_EVENT]: () => pirateEvent.roll(),
    [eventID.WEATHER_EVENT]: () => weatherEvent.roll(),
    [eventID.DISEASE_EVENT]: () => diseaseEvent.roll(),
}
//========================================================================================

//#region pirateEvent
//========================================================================================
export const pirateEvent = {
    // Pirate standoff state & calculated odds
    menuIndex: 0,
    playerStrength: 0,
    pirateStrength: 0,
    winOdds: 0,
    annihilationRisk: 0,
    surrenderCargoLoss: 0,
    surrenderGoldLoss: 0,
    choices: ["Fight", "Surrender"],

    reset() {
        this.menuIndex = 0
        this.playerStrength = 0
        this.pirateStrength = 0
        this.winOdds = 0
        this.annihilationRisk = 0
        this.surrenderCargoLoss = 0
        this.surrenderGoldLoss = 0
    },

    setupStandoff() {
        this.menuIndex = 0

        const crewList = Object.values(voyage.crewMates ?? {})
        const avgHealth = voyage.getMeanHealth ? voyage.getMeanHealth() : 50
        const hullRatio = voyage.shipMaxDurability ? voyage.shipDurability / voyage.shipMaxDurability : 0.5

        this.playerStrength = Math.max(1, Math.round((crewList.length * 10 + avgHealth * 0.5) * (0.5 + hullRatio * 0.5)))
        this.pirateStrength = Math.max(5, Math.round(((voyage.piracyRisk ?? 0.2) * 100) + ((voyage.risk ?? 0) * 12)))

        const total = Math.max(1, this.playerStrength + this.pirateStrength)
        this.winOdds = Math.max(5, Math.min(95, Math.round((this.playerStrength / total) * 100)))
        this.annihilationRisk = Math.max(1, Math.min(80, Math.round((this.pirateStrength / total) * 45)))

        this.surrenderCargoLoss = Math.max(1, Math.floor((voyage.currCargo ?? 0) * 0.25))
        this.surrenderGoldLoss = Math.max(0, Math.floor((voyage.payout ?? 0) * 0.15))
    },

    roll() {
        const eventFactor = voyage.piracyRisk ?? 0
        const durabilityFactor = voyage.shipMaxDurability
            ? (voyage.shipMaxDurability - voyage.shipDurability) / voyage.shipMaxDurability
            : 0
        const speedFactor = voyage.shipSpeed || 1
        const chance = (eventFactor + durabilityFactor / speedFactor) / speedFactor

        if (chance > randomNumwithRange(0.0, 1.00)) {
            eventManager.currEvent = eventID.PIRATE_EVENT
            voyage.currentState = voyageStates.EVENT
            this.setupStandoff()
            return
        }
        console.log("Nothing happened! The pirates didn't spot you.")
        eventManager.currEvent = eventID.NONE
    },

    resolveFight() {
        const won = randomIntwithRange(1, 100) <= this.winOdds
        if (won) {
            voyage.log("Victory! You drove off the pirates.")
        } else {
            const wipedOut = randomIntwithRange(1, 100) <= this.annihilationRisk
            const hullDmg = wipedOut ? 35 : 15
            voyage.shipDurability = Math.max(0, voyage.shipDurability - hullDmg)
            voyage.log(
                wipedOut
                    ? `Catastrophic defeat! Hull took ${hullDmg} damage.`
                    : `Defeated in battle! Hull took ${hullDmg} damage.`
            )
        }
    },

    resolveSurrender() {
        voyage.currCargo = Math.max(0, (voyage.currCargo ?? 0) - this.surrenderCargoLoss)
        voyage.log(`Surrendered ${this.surrenderCargoLoss} cargo to avoid bloodshed.`)
    },

    closeEvent() {
        this.reset()
        eventManager.currEvent = eventID.NONE
        voyage.currentState = voyageStates.TRAVELING
    },
//============================================
    update() {
        if (eventManager.currEvent !== eventID.PIRATE_EVENT || voyage.currentState !== voyageStates.EVENT) {
            return
        }

        if (inputHandler.isUp()) {
            audioManager.playSelectSound()
            this.menuIndex = Math.max(0, this.menuIndex - 1)
        }

        if (inputHandler.isDown()) {
            audioManager.playSelectSound()
            this.menuIndex = Math.min(this.choices.length - 1, this.menuIndex + 1)
        }

        if (inputHandler.isConfirm()) {
            audioManager.playConfirmSound()
            if (this.menuIndex === 0) {
                this.resolveFight()
            } else {
                this.resolveSurrender()
            }
            this.closeEvent()
        }
    },
//============================================
    draw(font) {
        if (eventManager.currEvent !== eventID.PIRATE_EVENT || voyage.currentState !== voyageStates.EVENT) {
            return
        }

        guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
            fillColor: r.BLACK,
            opacity: 0.45,
            borderEnabled: false,
            gradient: false,
        })

        guiComponents.drawPanel(40, 40, 560, 260)
        r.DrawTextEx(font, "PIRATE STANDOFF", { x: 60, y: 58 }, 15, 2, r.RED)
        r.DrawTextEx(font, `Your Strength: ${this.playerStrength}`, { x: 60, y: 86 }, 12, 2, r.RAYWHITE)
        r.DrawTextEx(font, `Pirate Strength: ${this.pirateStrength}`, { x: 60, y: 108 }, 12, 2, r.RAYWHITE)
        r.DrawTextEx(font, `Odds of Winning: ${this.winOdds}%`, { x: 60, y: 130 }, 12, 2, r.YELLOW)
        r.DrawTextEx(font, `Annihilation Risk: ${this.annihilationRisk}%`, { x: 60, y: 152 }, 12, 2, r.YELLOW)
        r.DrawTextEx(font, `Surrender Cost: -${this.surrenderCargoLoss} Cargo`, { x: 60, y: 174 }, 12, 2, r.ORANGE)

        guiComponents.drawMenuList(this.choices, this.menuIndex, 80, 165, 24, font, {
            fontSize: 13,
            selectedColor: r.YELLOW,
            selector: ">",
        })
    },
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
    acknowledged: false,

    roll() {
        // Only pull storm frequency + hull/speed factors needed for a weather check
        const eventFactor = voyage.stormFrequency ?? 0
        const durabilityFactor = voyage.shipMaxDurability
            ? (voyage.shipMaxDurability - voyage.shipDurability) / voyage.shipMaxDurability
            : 0
        const speedFactor = voyage.shipSpeed || 1
        const chance = (eventFactor + durabilityFactor / speedFactor) / speedFactor

        if (chance > randomNumwithRange(0.0, 1.00)) {
            this.acknowledged = false
            eventManager.currEvent = eventID.WEATHER_EVENT
            voyage.currentState = voyageStates.EVENT
            this.weatherUpdate()
            this.update()
            console.log("Weather is the same as yesterday.")
            return
        }

        eventManager.currEvent = eventID.NONE
    },

        weatherUpdate() {
        //Change weather
        this.changeWeather()

        switch (voyage.currentWeather) {
            case weatherStates.FAIR_WINDS:
                voyage.shipSpeed = voyage.shipDefaultSpeed
                return
            case weatherStates.CALM_DOLDRUMS: {
                voyage.shipSpeed = voyage.shipDefaultSpeed
                const debuff = voyage.shipSpeed - 0.5
                voyage.shipSpeed = debuff
                voyage.log("Weather Update: The skies are clear now, Cap'n!")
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
                if (debuffRoll > 75 && debuffRoll <= 100) {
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
                if (debuffRoll > 50 && debuffRoll <= 100) {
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
                    voyage.useItem(waterId, currentWater - Math.floor(currentWater * 0.7))
                }

                return }    
                
        }

    },

    changeWeather() {
        if (voyage.currentState === voyageStates.EVENT) {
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
    },

    closeEvent() {
        this.acknowledged = false
        eventManager.currEvent = eventID.NONE
        voyage.currentState = voyageStates.TRAVELING
    },

    update() {
        if (eventManager.currEvent !== eventID.WEATHER_EVENT || voyage.currentState !== voyageStates.EVENT) {
            return
        }

        if (inputHandler.isConfirm()) {
            audioManager.playConfirmSound()
            this.acknowledged = true
            this.closeEvent()
        }
    },

    draw(font) {
        if (eventManager.currEvent !== eventID.WEATHER_EVENT || voyage.currentState !== voyageStates.EVENT) {
            return
        }

        guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
            fillColor: r.BLACK,
            opacity: 0.45,
            borderEnabled: false,
            gradient: false,
        })

        guiComponents.drawPanel(90, 110, 460, 180)
        r.DrawTextEx(font, "WEATHER EVENT", { x: 110, y: 130 }, 15, 2, r.SKYBLUE)
        r.DrawTextEx(font, `Current Weather: ${voyage.displayWeather()}`, { x: 110, y: 165 }, 12, 2, r.RAYWHITE)
        r.DrawTextEx(font, "Press [ENTER] to continue", { x: 110, y: 235 }, 12, 2, r.YELLOW)
    },


}
//========================================================================================
//#endregion

//#region diseaseEvent
//========================================================================================
export const diseaseEvent = {
    acknowledged: false,

    roll() {
        // Only pull crew health/disease factor needed for a disease check
        const eventFactor = voyage.getDiseaseRiskFactor ? voyage.getDiseaseRiskFactor() : 0
        const speedFactor = voyage.shipSpeed || 1
        const chance = eventFactor / speedFactor

        if (chance > randomNumwithRange(0.0, 1.00)) {
            this.acknowledged = false
            eventManager.currEvent = eventID.DISEASE_EVENT
            voyage.currentState = voyageStates.EVENT
            const ids = Object.keys(voyage.crewMates)
            if (ids.length) voyage.dmgCrewMate(ids[randomIntwithRange(0, ids.length - 1)], 20)
            this.update()
            return
        }

        eventManager.currEvent = eventID.NONE
    },

    closeEvent() {
        this.acknowledged = false
        eventManager.currEvent = eventID.NONE
        voyage.currentState = voyageStates.TRAVELING
    },

    update() {
        if (eventManager.currEvent !== eventID.DISEASE_EVENT || voyage.currentState !== voyageStates.EVENT) {
            return
        }

        if (inputHandler.isConfirm()) {
            audioManager.playConfirmSound()
            this.acknowledged = true
            this.closeEvent()
        }
    },

    draw(font) {
        if (eventManager.currEvent !== eventID.DISEASE_EVENT || voyage.currentState !== voyageStates.EVENT) {
            return
        }

        guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
            fillColor: r.BLACK,
            opacity: 0.45,
            borderEnabled: false,
            gradient: false,
        })

        guiComponents.drawPanel(90, 110, 460, 180)
        r.DrawTextEx(font, "DISEASE EVENT", { x: 110, y: 130 }, 15, 2, r.ORANGE)
        r.DrawTextEx(font, "Sickness has broken out aboard the ship.", { x: 110, y: 165 }, 12, 2, r.RAYWHITE)
        r.DrawTextEx(font, "Press [ENTER] to continue", { x: 110, y: 235 }, 12, 2, r.YELLOW)
    },
}
//========================================================================================
//#endregion
