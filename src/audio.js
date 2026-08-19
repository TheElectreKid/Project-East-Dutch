import r from 'raylib'
import { AUDIO } from './paths.js'

const audioManager = {
    selectSound: null,
    confirmSound: null,

    initAudioManager() {
        console.log("Loading Audio Manager...")
        this.selectSound = r.LoadSound(`${AUDIO}/select.wav`)
        this.confirmSound = r.LoadSound(`${AUDIO}/confirm.wav`)
        this.cancelSound = r.LoadSound(`${AUDIO}/cancel.wav`)
        this.chimeSound = r.LoadSound(`${AUDIO}/chime.wav`)
        this.purchaseSound = r.LoadSound(`${AUDIO}/coins.mp3`)
        
        //Will add the rest of the sounds here
        console.log("Audio Manager locked and loaded!")
        return this
    },

    playSelectSound() {
        r.PlaySound(this.selectSound)       
    },

    playConfirmSound() {
        r.PlaySound(this.confirmSound)       
    },

    playCancelSound() {
        r.PlaySound(this.cancelSound)
    },

    playChimeSound() {
        r.PlaySound(this.chimeSound)
    },

    playCoinSound() {
        r.PlaySound(this.purchaseSound)
    },
    
   stopSound(soundName) {
        const sound = this[soundName];
        if (sound && r.IsSoundPlaying(sound)) {
            r.StopSound(sound);
        }
   }
    
}


export { audioManager }