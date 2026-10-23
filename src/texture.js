import r from 'raylib'
import { ASSETS } from './paths.js'
import path from 'path'


const textureLoader = {
    // Background atlas: bg.png (1280x960), 4 cols x 4 rows, 320x240 tiles, row-major
    //
    // Row 0
    //   bg0  - green          - Unused Title Screen (I loved the moving background so much, I just had to change it to that.)
    //   bg1  - dark purple    - Preparation Screen
    //   bg2  - brown          - Supply Shop
    //   bg3  - sky blue       - Tavern
    // Row 1
    //   bg4  - dark red       - Ship Builder Screen
    //   bg5  - light blue     - Commission Screen
    //   bg6  - sand           - unassigned
    //   bg7  - snow white     - unassigned
    // Row 2
    //   bg8  - stone gray     - unassigned
    //   bg9  - deep navy      - unassigned
    //   bg10 - void purple    - unassigned
    //   bg11 - orange         - unassigned
    // Row 3
    //   bg12 - swamp teal     - unassigned
    //   bg13 - blossom pink   - unassigned
    //   bg14 - deep forest    - unassigned
    //   bg15 - amber gold     - unassigned
    title: null,

    bgTiles: {},
    bgAtlas: null,
    bgAtlasProperties: {
        //DO NOT FUCK AROUND JUST BECAUSE ITS MUTABLE
        BG_ATLAS_COL: 4,
        TILE_W: 320,
        TILE_H: 240,
        BG_COUNT: 16
    },

    skyTiles: {},
    skyAtlas: null,
    skyAtlasProperties: {
        TILE_W: 1280, 
        TILE_H: 240,
        BG_COUNT: 3,
    },

    
    initTextureManager() {
        this.title = r.LoadTexture(path.join(ASSETS, "textures/title.png"))


        //=============================================================================
        //Loads static background textures into memory for use
        for (let i = 0; i < this.bgAtlasProperties.BG_COUNT ; i++) {
            this.bgTiles[`bg${i}`] = {
                x: (i % this.bgAtlasProperties.BG_ATLAS_COL) * this.bgAtlasProperties.TILE_W,
                y: Math.floor(i / this.bgAtlasProperties.BG_ATLAS_COL) * this.bgAtlasProperties.TILE_H,
                width: this.bgAtlasProperties.TILE_W,
                height: this.bgAtlasProperties.TILE_H 
            }
        }
        this.bgAtlas = r.LoadTexture(path.join(ASSETS, "textures/bg.png"))
        //==============================================================================
        for (let i = 0; i < this.skyAtlasProperties.BG_COUNT; i++) {
            this.skyTiles[`sky${i}`] = {
                x: 0,
                y: i * this.skyAtlasProperties.TILE_H,
                width: 320, //Just because the tile is 1280 wide doesn't mean you should render it 1280px wide stupid!
                height: 240
            }
        }
        this.skyAtlas = r.LoadTexture(path.join(ASSETS, "textures/sky.png"))



        return
    },

    drawTitle(x, y, scale, options = {}) {
        const {
            defW = 237,
            defH = 90,
            rotation = 0.0
        } = options

        r.DrawTexturePro(
            this.title,
            {x: 0, y: 0, width: defW, height: defH},
            {x: x, y: y, width: defW * scale, height: defH * scale},
            {x: 0, y: 0},
            rotation,
            r.WHITE
        )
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

    scrollOffsetX: 0, 
    scrollSpeed: 1.0,
    maxScrollWidth: 0, //To be set manually

    drawVoyageBG(bg) {
        const frameTime = r.GetFrameTime()
        this.maxScrollWidth = 1280
        let currentFrameX = this.scrollOffsetX

        const skyTileCopy = {...this.skyTiles[bg]}
        
        skyTileCopy.x = skyTileCopy.x + currentFrameX
        
        r.DrawTexturePro(
            this.skyAtlas,
            skyTileCopy,
            {x: 0, y:0, width: 640, height: 480},
            {x: 0, y: 0},
            0.0,
            r.WHITE
        )

        this.scrollOffsetX = currentFrameX + (frameTime * this.scrollSpeed * 10)

        if (this.maxScrollWidth <= this.scrollOffsetX) {
            this.scrollOffsetX = 0
        }


    },


}


export { textureLoader }