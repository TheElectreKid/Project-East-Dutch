import fs from 'node:fs'
import r from 'raylib'
import { AUDIO } from './paths.js'

const PIRATE_TRACKS = [
    'pirate1',
    'pirate2',
    'pirate3',
    'pirate4',
    'pirate5',
    'pirate6',
    'pirate7',
    'pirate8',
]

const AMBIANCE = {
    seaCalm: 'sea_calm.ogg',
}

function loadSafeSound(filePath) {
    if (!fs.existsSync(filePath)) {
        console.warn(`[Audio] Missing optional SFX (gitignored): ${filePath}`)
        return null
    }
    return r.LoadSound(filePath)
}

function loadSafeMusic(filePath, volume) {
    if (!fs.existsSync(filePath)) {
        console.warn(`[Audio] Missing optional stream (gitignored): ${filePath}`)
        return null
    }
    const stream = r.LoadMusicStream(filePath)
    if (stream && typeof r.SetMusicVolume === 'function') {
        r.SetMusicVolume(stream, volume)
    }
    return stream
}

const audioManager = {
    currentMusicKey: null,
    currentAmbianceKey: null,
    musicVolume: 0.7,
    ambianceVolume: 0.1,
    sfxVolume: 1.0,

    initAudioManager() {
        console.log("Loading Audio Manager...")
        this.selectSound = loadSafeSound(`${AUDIO}/select.wav`)
        this.confirmSound = loadSafeSound(`${AUDIO}/confirm.wav`)
        this.cancelSound = loadSafeSound(`${AUDIO}/cancel.wav`)
        this.chimeSound = loadSafeSound(`${AUDIO}/chime.wav`)
        this.purchaseSound = loadSafeSound(`${AUDIO}/coins.mp3`)

        for (const key of PIRATE_TRACKS) {
            this[key] = loadSafeMusic(`${AUDIO}/music/${key}.ogg`, this.musicVolume)
        }

        for (const [key, file] of Object.entries(AMBIANCE)) {
            this[key] = loadSafeMusic(`${AUDIO}/ambiance/${file}`, this.ambianceVolume)
        }

        console.log("Audio Manager locked and loaded!")
        return this
    },

    playSafeSound(sound) {
        if (sound) {
            r.PlaySound(sound)
        }
    },

    playSelectSound() { this.playSafeSound(this.selectSound) },
    playConfirmSound() { this.playSafeSound(this.confirmSound) },
    playCancelSound() { this.playSafeSound(this.cancelSound) },
    playChimeSound() { this.playSafeSound(this.chimeSound) },
    playCoinSound() { this.playSafeSound(this.purchaseSound) },

    stopSound(soundName) {
        const sound = this[soundName]
        if (sound && r.IsSoundPlaying(sound)) {
            r.StopSound(sound)
        }
    },

    playMusic(trackKey, { restart = false } = {}) {
        const nextStream = this[trackKey]
        if (!nextStream) return

        if (this.currentMusicKey === trackKey && !restart) {
            if (!r.IsMusicStreamPlaying(nextStream)) {
                r.PlayMusicStream(nextStream)
            }
            return
        }

        this.stopMusic()
        this.currentMusicKey = trackKey
        r.PlayMusicStream(nextStream)
    },

    stopMusic() {
        if (!this.currentMusicKey) return
        const activeStream = this[this.currentMusicKey]
        if (activeStream) {
            r.StopMusicStream(activeStream)
        }
        this.currentMusicKey = null
    },

    updateMusic() {
        if (!this.currentMusicKey) return
        const activeStream = this[this.currentMusicKey]
        if (activeStream) {
            r.UpdateMusicStream(activeStream)
        }
    },

    playPirate1(opts) { this.playMusic('pirate1', opts) },
    playPirate2(opts) { this.playMusic('pirate2', opts) },
    playPirate3(opts) { this.playMusic('pirate3', opts) },
    playPirate4(opts) { this.playMusic('pirate4', opts) },
    playPirate5(opts) { this.playMusic('pirate5', opts) },
    playPirate6(opts) { this.playMusic('pirate6', opts) },
    playPirate7(opts) { this.playMusic('pirate7', opts) },
    playPirate8(opts) { this.playMusic('pirate8', opts) },

    playAmbiance(ambianceKey, { restart = false } = {}) {
        const nextStream = this[ambianceKey]
        if (!nextStream) return

        if (this.currentAmbianceKey === ambianceKey && !restart) {
            if (!r.IsMusicStreamPlaying(nextStream)) {
                r.PlayMusicStream(nextStream)
            }
            return
        }

        this.stopAmbiance()
        this.currentAmbianceKey = ambianceKey
        r.PlayMusicStream(nextStream)
    },

    stopAmbiance() {
        if (!this.currentAmbianceKey) return
        const activeStream = this[this.currentAmbianceKey]
        if (activeStream) {
            r.StopMusicStream(activeStream)
        }
        this.currentAmbianceKey = null
    },

    updateAmbiance() {
        if (!this.currentAmbianceKey) return
        const activeStream = this[this.currentAmbianceKey]
        if (activeStream) {
            r.UpdateMusicStream(activeStream)
        }
    },

    playSeaCalm(opts) { this.playAmbiance('seaCalm', opts) },

    unloadAudioManager() {
        this.stopMusic()
        this.stopAmbiance()

        for (const key of [...PIRATE_TRACKS, ...Object.keys(AMBIANCE)]) {
            if (this[key] && typeof r.UnloadMusicStream === 'function') {
                r.UnloadMusicStream(this[key])
            }
        }
        for (const sound of [
            this.selectSound,
            this.confirmSound,
            this.cancelSound,
            this.chimeSound,
            this.purchaseSound,
        ]) {
            if (sound && typeof r.UnloadSound === 'function') {
                r.UnloadSound(sound)
            }
        }
    },
}

export { audioManager }
