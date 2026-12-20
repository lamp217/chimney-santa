// View registry: level id -> createView(level). A level with no view falls back to its 2D draw().
import * as chawl from './levels/chawl.js';
import * as delhi from './levels/delhi.js';
import * as goa from './levels/goa.js';
import * as kerala from './levels/kerala.js';
export const VIEWS = { chawl, delhi, goa, kerala };
