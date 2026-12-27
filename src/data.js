const item = (id, name, price, color, stats, note) => ({ id, name, price, color, note, ...stats });
const kite = (speed, control, stability) => ({ speed, control, stability });
// power: cut speed, grip: damage resistance, grace: seconds to react to a rival's switch
const manja = (power, grip, grace) => ({ power, grip, grace });

export const KITES = [
  item('surya', 'Surya Strike', 0, '#f4a51c', kite(260, 4, .5), 'Balanced'),
  item('garuda', 'Neel Garuda', 0, '#2456c8', kite(290, 5, .3), 'Agile'),
  item('baaz', 'Royal Baaz', 1000, '#6b2d8f', kite(270, 6, .5), 'Precise'),
  item('gulabi', 'Gulabi Noor', 1800, '#e0488b', kite(280, 5.5, .6), 'Smooth turns'),
  item('agni', 'Agni Vortex', 2500, '#d9381e', kite(330, 3.5, .5), 'Strong pull'),
  item('aasmaani', 'Aasmaani', 4000, '#17a2a2', kite(320, 6, .65), 'Advanced'),
];
export const MANJAS = [
  item('peela', 'Peela Dhaaga', 0, '#e8b800', manja(.4, 1, .35), 'Balanced'),
  item('neela', 'Neela Toofan', 0, '#2456c8', manja(.36, .85, .4), 'Stable'),
  item('shahi', 'Shahi Dhaar', 1200, '#6b2d8f', manja(.44, 1.05, .45), 'Precise'),
  item('surkh', 'Surkh Lehar', 2200, '#d9381e', manja(.5, 1.15, .4), 'Sharp but fragile'),
  item('vajra', 'Vajra Thread', 3000, '#555', manja(.38, .65, .45), 'Sturdy'),
];
export const LEVELS = [
  ['Gali No. 1', 2, 100], ['Purana Bazaar', 3, 140], ['Riverside Terrace', 4, 180],
  ['Royal Haveli', 4, 220], ['Makar Sankranti Maidan', 5, 280], ['Sky Champion Arena', 6, 400],
].map(([name, target, reward], i) => ({ id: i + 1, name, target, reward, time: 60 + target * 15 }));
