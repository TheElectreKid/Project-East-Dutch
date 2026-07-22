import fs from 'fs/promises';
import { COMMISSIONS_FILE } from './paths.js'

//============================================================================================
//Initialize Commissions
//============================================================================================

// Put commissions here and the risk they bring
// Similar list idea as crew hiring. I'm choosing a manually written commissions instead of generated ones.
// Commissions are categorized into cargo, and passenger transport. (We add more in the future, but these two for n) 
// Commissions are also grouped into difficulties from Novice, Journeyman, Expert

const commissionSelection = {
    commissionList: [],

    async fillCommissionList() {
        try {
            const data = await fs.readFile(COMMISSIONS_FILE, 'utf-8')
            this.commissionList = JSON.parse(data)
            return true
        }
        catch (error) {
            console.error("Failed to load commissions!", error)
            return false
        }
    },
}

export { commissionSelection }