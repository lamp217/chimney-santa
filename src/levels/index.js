// Run order. Core levels ship; stretch levels (meta.stretch) are skipped unless ?all=1. ?level=<id> plays one.
import * as chawl from './chawl.js';
import * as delhi from './delhi.js';
import * as goa from './goa.js';
import * as kerala from './kerala.js';
import * as clothesline from './clothesline.js';
import * as jharokha from './jharokha.js';
import * as chennai from './chennai.js';
import * as letterbox from './letterbox.js';

export const LEVELS = [chawl, delhi, goa, kerala, clothesline, jharokha, chennai, letterbox];
