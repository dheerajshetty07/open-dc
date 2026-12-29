// Addresses of other sites for the spot where the player is. Nothing here contacts them.
export const SITE = 'https://gregmiller00.github.io/open-dc/', NEW = 'https://github.com/gregmiller00/open-dc/issues/new';
/** yaw (radians, any turn) as a whole compass bearing 0..359 */
export const bearing = yaw => (Math.round(yaw * 180 / Math.PI) % 360 + 360) % 360;
/** one name from the two lines of MapData.where(). E Street SW meets E Street SE: say it once */
export const placeName = ({ a, b }) => { const c = b.replace(/^(at|near) /, ''); return c && a.replace(/ (NW|NE|SW|SE)$/, '') !== c ? `${a} and ${c}` : a; };
/** a new GitHub issue about a spot. link: any copy's link; the report always points at the public site.
 *  title and body, not template: GitHub ignores body when a form is named, and forms can undo edits to prefilled fields. */
export const reportUrl = (place, link) => `${NEW}?title=${encodeURIComponent('Mistake near ' + place)}&body=${encodeURIComponent(`Where: ${SITE}${link.slice(link.indexOf('#'))}

What is wrong?


How do you know? (You were there on a date, or a public source.)


A picture helps: press P or the camera button in the game, then drag the file in here.
`)}`;
/** Google Street View nearest to a point */
export const photoUrl = (lat, lon, yaw) => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat.toFixed(5)},${lon.toFixed(5)}&heading=${bearing(yaw)}`;
