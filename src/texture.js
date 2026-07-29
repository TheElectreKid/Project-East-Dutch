import r from 'raylib'
import { ASSETS } from './paths.js'
import path from 'path'


const textureLoader = {
    //Write method to initialize textures into memory
    //We need backgrounds
    //We need character sprites
    bgAtlas: null,

    
    bgTiles: {
        bg0: { x: 0,   y: 0,   width: 320, height: 240 }, //Title Screen 
        bg1: { x: 320, y: 0,   width: 320, height: 240 }, //Preperation Screen
        bg2: { x: 640, y: 0,   width: 320, height: 240 }, //Supply Shop
        bg3: { x: 0,   y: 240, width: 320, height: 240 }, //Tavern
        bg4: { x: 320, y: 240, width: 320, height: 240 }, //Ship Builder Screen
        bg5: { x: 640, y: 240, width: 320, height: 240 }, //Commission Screen
    },

    initTextureManager() {
        //Loads textures into memory for use
        this.bgAtlas = r.LoadTexture(path.join(ASSETS, "textures/bg.png"))
        
    
    },

    drawBackground(bg) {
        r.DrawTexturePro(
            this.bgAtlas,
            this.bgTiles[bg],
            {x: 0, y: 0, width:640, height: 480 },
            {x: 0, y: 0,},
            0.0,
            r.WHITE
        )
    },


}

export { textureLoader }