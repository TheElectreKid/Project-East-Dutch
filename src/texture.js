import r from 'raylib'
import { ASSETS } from './paths.js'
import { phyEngine } from './physics.js'
import { waterProperties, water} from './water.js'
import path from 'path'


const textureLoader = {
    title: null,
    waterAtlas: null,
    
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
        BG_COUNT: 4,
    },

    shipTiles: {},
    shipAtlas: null,
    shipAtlasProperties: {
        COLS: 2,
        TILE_W: 160,
        TILE_H: 120,
        SHIP_COUNT: 4,
    },

    initTextureManager() {
        this.title = r.LoadTexture(path.join(ASSETS, "textures/title.png"))
        this.waterAtlas = r.LoadTexture(path.join(ASSETS, "textures/Water.png"))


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
        //==============================================================================
        for (let i = 0; i < this.shipAtlasProperties.SHIP_COUNT; i++) {
            this.shipTiles[`ship${i}`] = {
                x: (i % this.shipAtlasProperties.COLS) * this.shipAtlasProperties.TILE_W,
                y: Math.floor(i / this.shipAtlasProperties.COLS) * this.shipAtlasProperties.TILE_H,
                width: this.shipAtlasProperties.TILE_W,
                height: this.shipAtlasProperties.TILE_H
            }
        }
        this.shipAtlas = r.LoadTexture(path.join(ASSETS, "textures/ships.png"))
        //==============================================================================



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
//======================================================================================================================================
//======================================================================================================================================
// Water-drawing related stuff... 
    // Flips both the tile scroll AND the wave travel direction together,
    // so reversing the current never looks like the texture and the
    // ripples disagreeing with each other.
    drawWater() {
        //==================================================================================================
        const p = waterProperties;
        const phy = phyEngine.waterPhysProperties
        const dt = r.GetFrameTime();
        const time = r.GetTime() * phy.waveSpeed;

        const tileWidth = p.textureWidth * p.scale;
        const tileHeight = p.height * p.scale;
        //==================================================================================================

        // Move the tiles continuously
        p.scrollOffsetX +=
            dt * p.scrollSpeed * p.scrollDirection;

        // Wrap the offset without a discontinuity in coverage
        p.scrollOffsetX =
            ((p.scrollOffsetX % tileWidth) + tileWidth) % tileWidth;

        // Draw enough copies to cover the viewport
        const firstX = p.x - p.scrollOffsetX;
        const tileCount = Math.ceil(p.width / p.textureWidth) + 2;
        
        //==================================================================================================
        for (let tile = 0; tile < tileCount; tile++) {
            const tileX = firstX + tile * tileWidth;
            //======================================================================================================
            for (let x = Math.max(tileX, p.x); x < Math.min(tileX + tileWidth, p.x + p.width * p.scale); x += 6 * p.scale) {
                const localX = (x - tileX) / p.scale;
                const sliceW = Math.min(6, p.textureWidth - localX, (p.x + p.width * p.scale - x) / p.scale );
                //==================================================================================================
                if (sliceW <= 0) continue;
                //==================================================================================================
                const waveX = (x - p.x) / p.scale;
                //==================================================================================================
                // scrollDirection multiplied into the time term here too,
                // so wave travel direction matches the tile scroll direction
                //==================================================================================================
                const waveY = phy.waveLayers.reduce(
                    (sum, wave) => sum + Math.sin(waveX * wave.frequency - time * wave.speed * p.scrollDirection) 
                    * phy.waveAmplitude * wave.amplitude, 0
                );
                //==================================================================================================
                r.DrawTexturePro(
                    this.waterAtlas,
                    {
                        x: localX,
                        y: 0,
                        width: sliceW,
                        height: p.textureHeight
                    },
                    {
                        x,
                        y: p.y + waveY,
                        width: sliceW * p.scale,
                        height: tileHeight
                    },
                    { x: 0, y: 0 },
                    0,
                    p.tint
                );
                //==================================================================================================
                if (p.rimlight.enabled) {
                    r.DrawRectangleRec(
                        {
                            x,
                            y: p.y + waveY,
                            width: sliceW * p.scale,
                            height: p.rimlight.thickness
                        },
                        p.rimlight.color
                    );
                }
                //==================================================================================================
            }
            //======================================================================================================
        }
        //==================================================================================================
    },

//======================================================================================================================================
//======================================================================================================================================
//Ship drawing. Renders ships.
    drawShip(ship, x, y, scale = 1, rotation = 0.0, physicsToggle = false) {
        const ships = {'Sloop': 'ship0', 'Schooner': 'ship1', 'Brig': 'ship2'}
        const shipSelected = ships[ship] 


        if (!physicsToggle) {
            const tile = this.shipTiles[shipSelected]
            r.DrawTexturePro(
                this.shipAtlas,
                tile,
                {x, y, width: tile.width * scale, height: tile.height * scale},
                {x: 0, y: 0},
                rotation,
                r.WHITE
            )
        }
        if (physicsToggle) {
            const tile = this.shipTiles[shipSelected];
            const scaledWidth = tile.width * scale;
            const scaledHeight = tile.height * scale;

            // 1. Find the center X of the ship in the world
            const shipCenterX = x + scaledWidth / 2;

            // 2. Get the water height right under the center of the ship
            const waterY = water.getWaterHeightAt(shipCenterX);

            // 3. Calculate wave slope by sampling slightly left and right of the ship
            const sampleOffset = scaledWidth * 0.25;
            const hLeft = water.getWaterHeightAt(shipCenterX - sampleOffset);
            const hRight = water.getWaterHeightAt(shipCenterX + sampleOffset);
            
            // Slope = rise over run -> convert radians to degrees for Raylib
            const slope = (hRight - hLeft) / (sampleOffset * 2);
            const rotation = Math.atan(slope) * (180 / Math.PI);

            // 4. Position the ship so its waterline sits nicely into the waves
            // Adjust the multiplier (e.g., 0.75) depending on how deep you want the hull to sink
            const shipY = waterY - (scaledHeight * 0.85);

            // 5. Draw using the center as the origin point for smooth rotation
            r.DrawTexturePro(
                this.shipAtlas,
                tile,
                { 
                    x: shipCenterX, 
                    y: shipY + scaledHeight / 2, 
                    width: scaledWidth, 
                    height: scaledHeight 
                },
                { 
                    x: scaledWidth / 2, 
                    y: scaledHeight / 2 
                },
                rotation,
                r.WHITE
            );
        }
    },
//======================================================================================================================================
//======================================================================================================================================
//Background/Backdrop rendering.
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

    bgAnimProperties: {
        enableScrolling: true,
        scrollOffsetX: 0, 
        scrollSpeed: 1.0,
        maxScrollWidth: 0,
    },

    bgScrollSpeed(speed) {
        return this.bgAnimProperties.scrollSpeed = speed
    },

    drawVoyageBG(skyBG) {
        const frameTime = r.GetFrameTime()
        this.bgAnimProperties.maxScrollWidth = 1280
        let currentFrameX = this.bgAnimProperties.scrollOffsetX

        const skyTileCopy = {...this.skyTiles[skyBG]}
        
        skyTileCopy.x = skyTileCopy.x + currentFrameX
        
        r.DrawTexturePro(
            this.skyAtlas,
            skyTileCopy,
            {x: 0, y:0, width: 640, height: 480},
            {x: 0, y: 0},
            0.0,
            r.WHITE
        )

        // Only update scroll offset if scrolling is enabled
        if (this.bgAnimProperties.enableScrolling) {
            this.bgAnimProperties.scrollOffsetX = currentFrameX + (frameTime * this.bgAnimProperties.scrollSpeed * 10)

            if (this.bgAnimProperties.maxScrollWidth <= this.bgAnimProperties.scrollOffsetX) {
                this.bgAnimProperties.scrollOffsetX = 0
            }
        }
    }
//======================================================================================================================================
//======================================================================================================================================
}

export { textureLoader }