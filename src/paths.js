import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GAME_ROOT = path.resolve(__dirname, '..');
const GAME_DATA = path.join(GAME_ROOT, 'data');
const ASSETS = path.join(GAME_ROOT, 'assets');
const FONTS = path.join(ASSETS, 'fonts');
const TEXTURES = path.join(ASSETS, 'textures');
const AUDIO = path.join(ASSETS, 'audio');

const INPUT = path.join(GAME_ROOT, 'input')

const SAVE_DIR = path.join(__dirname, '../save');

const CREWNAME_FILE = path.join(GAME_DATA, 'crewnamelist.json');
const COMMISSIONS_FILE = path.join(GAME_DATA, 'commissionslist.json') 

function getSavePath(saveSlot) {
    return path.join(SAVE_DIR, `save_${saveSlot}.json`)
}

export { getSavePath, SAVE_DIR, CREWNAME_FILE, COMMISSIONS_FILE, ASSETS, FONTS, TEXTURES, AUDIO, INPUT, GAME_DATA}