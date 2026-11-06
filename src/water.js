import { phyEngine } from "./physics.js";
import r from 'raylib'


export const WATER_WEATHER = Object.freeze({
    CLEAR:      'CLEAR',
    RAIN:       'RAIN',
    FOG:        'FOG',
    HEAVY_RAIN: 'HEAVY_RAIN',
});

export const WATER_WEATHER_PRESETS = Object.freeze({
    [WATER_WEATHER.CLEAR]:      { tint: { r: 60,  g: 160, b: 255, a: 255 }, waveAmplitude: 3 },
    [WATER_WEATHER.RAIN]:       { tint: { r: 70,  g: 110, b: 150, a: 255 }, waveAmplitude: 6 },
    [WATER_WEATHER.FOG]:        { tint: { r: 140, g: 150, b: 160, a: 255 }, waveAmplitude: 2 },
    [WATER_WEATHER.HEAVY_RAIN]: { tint: { r: 35,  g: 50,  b: 75,  a: 255 }, waveAmplitude: 9 },
});

export const waterProperties ={
    x: 0,
    y: 290,
    width: 420,
    height: 120,

    textureWidth: 480,
    textureHeight: 120,
    scale: 1.8,

    scrollOffsetX: 0,
    scrollDirection: -1,
    scrollSpeed: 1,

    tint: { r: 35, g: 130, b: 240, a: 255 },

    rimlight: {
        enabled: true,
        color: { r: 225, g: 225, b: 255, a: 200 },
        thickness: 1.5
    },
}

export const water = {
    reverseWaterDirection() {
        waterProperties.scrollDirection *= -1;
    },

    getWaterHeightAt(worldX) {
        const p = waterProperties;
        const phy = phyEngine.waterPhysProperties
        const time = r.GetTime() * phy.waveSpeed;
        const waveX = (worldX - p.x) / p.scale;

        const waveY = phy.waveLayers.reduce(
            (sum, wave) =>
                sum +
                Math.sin(
                    waveX * wave.frequency -
                    time * wave.speed * p.scrollDirection
                ) *
                phy.waveAmplitude *
                wave.amplitude,
            0
        );

        return p.y + waveY;
    },

    changeWaveAmpTo(amp) {
        return phyEngine.waterPhysProperties.waveAmplitude = amp
    },
}