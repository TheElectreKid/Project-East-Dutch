import fs from 'fs/promises'
import { CREWNAME_FILE } from './paths.js'
import { playerCurrent } from './player.js'
import { randomIntwithRange, generateList  } from './utils.js'


//============================================================================================
//Initialize Crew Hiring
//============================================================================================

// Lists crew hiring and stuff
// Note for future implemtation: Hiring specialized roles can factor in journey risks
// So I want a list that autofills with a set of possible crew-men with randomized starts withing reasonable ranges.
// This list refreshes only after every journey.
// The list is limited.

const crewHiring = {
    crewNames: [],
    currentHiringList: [],

    //The idea behind this is to to generate a possible crewmates to hire, so who is hired are stored as an object
    //with properties stored somwhere. I don't know how I should go about that, I'll figure something out.

    async receiveCrewNames() {
        try {
            const readNames = await fs.readFile(CREWNAME_FILE, 'utf-8')
            this.crewNames = JSON.parse(readNames)
            return true;


        }
        catch (error) {
            console.error("Crewname list could not be found!", error)
            return false;
        }
    },

    generateCrewList(crewListSize) {
        return this.currentHiringList = generateList(crewListSize, i => ({
            id: i + 1,
            name: this.crewNames[randomIntwithRange(0, this.crewNames.length - 1)],
            wage: randomIntwithRange(3, 8),
            health: randomIntwithRange(70, 100),
            morale: randomIntwithRange(60, 100),

        }))
        //Possible addition: Functionality that refreshes the list everytime the journey finishes
    },

    hireCrew(crewmateName) {
        //This should receieve the generated data from the list, 
        //so that when selected they get added to the playerCrew (object)
        if (!crewmateName) {
            return "No crewmate selected!"
        }
        if (!playerCurrent || !playerCurrent.loadedPlayerData) {
            return "CURRENT PLAYER SAVE NOT FOUND!"
        }

        playerCurrent.loadedPlayerData.deckhands.push({
            name: crewmateName.name,
            wage: crewmateName.wage,
            health: crewmateName.health,
            morale: crewmateName.morale

        })
    }
    
}

export { crewHiring }