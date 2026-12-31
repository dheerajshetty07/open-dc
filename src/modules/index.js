// Order matters: earlier modules initialise first.
import ground from './ground.js';
import grass from './grass.js'; // blades, fallen leaves, petals
import landmarks from './landmarks.js';
import led from './led.js'; // the video screens at 7th and H
import buildings from './buildings.js';
import trees from './trees.js';
import player from './player.js';
import traffic from './traffic.js';
import peds from './peds.js';
import buses from './buses.js';
import props from './props.js';
import signs from './signs.js'; // street signs and street names
import bikeway from './bikeway.js'; // posts, stops and kerbs beside the bike lanes
import trails from './trails.js'; // signs of the heritage trails
import parks from './parks.js'; // courts, fields, fences, gates and playgrounds
import life from './life.js'; // jets, helicopters, motorcade, boats, trains, games on the Mall
import metro from './metro.js';
import audio from './audio.js';
import ui from './ui.js'; // last: it reads the player and may tilt the camera
export const MODULES = [ground, grass, landmarks, led, buildings, trees, props, signs, bikeway, parks, trails, player, traffic, buses, peds, life, metro, audio, ui];
