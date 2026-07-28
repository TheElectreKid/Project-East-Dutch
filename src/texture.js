import r from 'raylib'
import { ASSETS } from './paths.js'
import path from 'path'


const textureLoader = {
    //Write method to initialize textures into memory
    //We need backgrounds
    //We need character sprites
    bgAtlas: null,
    bgTiles: {
        bg0: { x: 0,   y: 0,   width: 320, height: 240 },
        bg1: { x: 320, y: 0,   width: 320, height: 240 },
        bg2: { x: 640, y: 0,   width: 320, height: 240 },
        bg3: { x: 0,   y: 240, width: 320, height: 240 },
        bg4: { x: 320, y: 240, width: 320, height: 240 },
        bg5: { x: 640, y: 240, width: 320, height: 240 },
    },



    

    initTextureManager() {
        //Loads textures into memory for use
        this.bgAtlas = r.LoadTexture(path.join(ASSETS, "textures/bg.png"))
        
    
    },

    drawBackground0() {
        r.DrawTexturePro(
            this.bgAtlas,
            this.bgTiles.bg0,
            {x: 0, y: 0, width:640, height: 480 },
            {x: 0, y: 0,},
            0.0,
            r.WHITE
        )
    },

    drawBackground1() {
        r.DrawTexturePro(
            this.bgAtlas,
            this.bgTiles.bg1,
            {x: 0, y: 0, width:640, height: 480 },
            {x: 0, y: 0,},
            0.0,
            r.WHITE
        )
    }

}

export { textureLoader }