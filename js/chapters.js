// Each platform is [left, surface, width, optional motion]. Motion is measured
// from the centre of its travel. All routes, including the bonus stars, go both ways.
(function () {
  'use strict';
  const g = 'ground';
  const horizontal = (dx, speed = 1.65) => ({dx, dy:0, speed});
  const vertical = (dy, speed = 1.85) => ({dx:0, dy, speed});
  window.Chapters = [
    {
      id:'candy', name:'Candy Forest', friend:'Grumble Kid',
      intro:[
        ['Giggle', 'Dr. Gloom bottled every laugh in GiggleLand and hid them in Gigglestones. Even the tickle trees have stopped wriggling!'],
        ['Forest Guide', 'Six stones are hidden here. Bring their laughter to Grumble Kid. He thinks you have to be gloomy to be tough.']
      ],
      meeting:[
        ['Grumble Kid', 'Whoa. Warm fuzzies. I thought I had to be tough to guard this gate.'],
        ['Giggle', 'Try keeping a straight face while a tickle tree hugs you. Now THAT takes muscle.'],
        ['Grumble Kid', 'Pffft! Take the gate. I have six trees to hug.', 'laugh']
      ],
      outro:'The sugar pines are grinning again. A laugh rolls downriver, all the way to the sea.',
      platforms:[
        [0,212,248,g],[286,190,126],[458,158,92],[596,197,228,g],
        [872,172,90],[1008,138,84],[1142,179,128],[1312,212,210,g],
        [1576,176,112],[1736,154,96],[1884,189,110],[2034,211,366,g],
        [680,119,70],[1366,121,70]
      ],
      stones:[[157,190],[351,166],[648,174],[1051,113],[1626,152],[1938,165]],
      stars:[[497,78],[715,98],[1401,99]],
      springs:[ [1457,212] ],
      flags:[[782,197],[1338,212]],
      spikes:[[1193,179,24],[1773,154,26]],
      // [origin X, origin Y, horizontal radius, vertical radius, angular speed]
      clouds:[[930,145,27,9,1.8],[1685,137,28,12,2.1]],
      tips:[
        [0,223,'Move  ← →     Jump  SPACE','Move with the arrows. Tap ↑ to jump.'],
        [224,570,'Hold jump to go higher. Tap X in the air for a boost.','Hold ↑ to go higher. Tap the heart in midair for a boost.'],
        [571,788,'Gold stars are a bonus. Try a jump, then X!','Stars are a bonus. Jump, then tap the heart!'],
        [789,1012,'X   Share a laugh to calm storm clouds','Tap the heart to calm storm clouds.'],
        [1285,1490,'Land on the spring to bounce!','Land on the spring to bounce!']
      ],
      npc:2200, gate:2332, floor:211
    },
    {
      id:'beach', name:'Dancing Beach', friend:'Hermit Sid',
      intro:[
        ['Hermit Sid', 'I used to tap all eight feet to the tide. Then Dr. Gloom put the ocean on mute.'],
        ['Giggle', 'I can still feel the beat. Look at those platforms! Let’s ride them out to the stones.']
      ],
      meeting:[
        ['Hermit Sid', 'There it is! One, two, three, four… oh dear. Left foot, OTHER left foot!', 'laugh'],
        ['Giggle', 'The tide is dancing again! Can you hear that tiny tune up in the city?']
      ],
      outro:'Eight feet shuffle across the sand. The whole coastline joins in.',
      platforms:[
        [0,211,188,g],[235,181,94],[411,166,100,horizontal(36)],
        [593,191,148,g],[789,145,66],[905,192,114],[1080,217,208,g],
        [1366,188,88,horizontal(40)],[1522,151,108],[1688,171,96,vertical(26)],
        [1840,212,166,g],[2085,184,80,horizontal(40)],[2228,150,90],
        [2370,188,90],[2506,208,382,g],[1158,112,74],[1916,105,66]
      ],
      stones:[[282,158],[648,168],[965,170],[1564,128],[1967,189],[2273,127]],
      stars:[[816,70],[1195,88],[1949,82]],
      flags:[[695,191],[1130,217],[1873,212]],
      springs:[[714,191],[1243,217],[1907,212]],
      spikes:[[938,192,22],[2418,188,22]],
      clouds:[[535,141,33,12,2],[1028,146,34,11,1.7],[1455,134,25,22,2],[2085,123,45,17,1.7]],
      tips:[
        [0,425,'Ride the winged platforms. Jump when they get close.','Ride the winged platforms. Jump when they get close.'],
        [633,781,'Spring high, then use X to float a little farther.','Spring high, then tap the heart for a boost.']
      ],
      npc:2690, gate:2814, floor:208
    },
    {
      id:'city', name:'Melody Metropolis', friend:'Mope Maestro',
      intro:[
        ['Mope Maestro', 'Dr. Gloom says quiet is classy. I’ve conducted four hours of silence. My baton just fell asleep.'],
        ['Giggle', 'I’ll play the rooftops. You tell me if you recognize the tune.']
      ],
      meeting:[
        ['Mope Maestro', 'My missing overture! Even the tuba towers are singing. But someone’s playing a solo in the wrong key.'],
        ['Giggle', 'That’s no tuba. Someone’s crying in the clock tower.'],
        ['Mope Maestro', 'Then take the gate. We’ll be right behind you.']
      ],
      outro:'A thousand windows light up for an encore. One tower stays dark.',
      platforms:[
        [0,215,190,g],[235,178,78],[372,140,74],[507,172,86,vertical(27)],
        [659,210,220,g],[936,165,66],[1061,127,82],[1213,164,92,horizontal(26)],
        [1382,206,176,g],[1626,180,76,vertical(30)],[1775,140,90],
        [1933,181,76],[2079,212,196,g],[2346,174,70,horizontal(32)],
        [2483,133,66],[2616,161,66,vertical(25)],[2749,184,78],[2877,211,390,g],
        [720,110,66],[1470,110,68],[2172,109,66]
      ],
      stones:[[275,156],[699,187],[1100,103],[1808,116],[2242,189],[2516,109]],
      stars:[[753,88],[1504,87],[2205,87]],
      flags:[[815,210],[1417,206],[2120,212]],
      springs:[[800,210],[1531,206],[2166,212]],
      spikes:[[95,215,27],[961,165,22],[1458,206,22],[1975,181,20],[2783,184,24]],
      clouds:[[407,98,33,12,2.2],[600,149,18,26,2],[915,124,39,22,2.1],[1300,123,33,22,2],
        [1692,108,48,12,2.5],[1935,137,21,32,1.9],[2341,125,34,22,2],[2677,116,29,30,1.75]],
      tips:[[0,358,'Jump from key to key. Listen to the rooftops!','Jump from key to key. Listen to the rooftops!'],
        [856,1110,'One air boost per jump. Touch down to recharge.','One air boost per jump. Touch down to recharge.']],
      npc:3060, gate:3194, floor:211
    },
    {
      id:'castle', name:'Gloom’s Clocktower', friend:'Dr. Gloom',
      intro:[
        ['Dr. Gloom', 'Go away! It took me YEARS to make this place perfectly quiet.'],
        ['Giggle', 'Then why do you keep winding that little music box?']
      ],
      meeting:[
        ['Dr. Gloom', 'I wore my new boots to the ball. SQUEAK, squeak, SQUEAK. Everybody laughed. So I locked every laugh away.'],
        ['Giggle', 'That must have hurt. We came to listen. Can we sit with you?'],
        ['Dr. Gloom', '…These storm clouds keep following me. I can barely hear you.']
      ],
      finish:[
        ['Dr. Gloom', 'You all came up here… for me? I’m sorry I took your laughter. I’d like to give you mine.'],
        ['Giggle', 'Whenever you’re ready, Doctor.'],
        ['Dr. Gloom', 'I’ve been working on a duet. My left boot squeaks in C. My right boot…', 'boots'],
        ['Hermit Sid', '…is in the key of SEA!'],
        ['Dr. Gloom', 'HA! Oh, that was terrible. Please tell it again.', 'laugh']
      ],
      outro:'A tiny squeak starts the music. This time, everyone laughs together.',
      platforms:[
        [0,213,181,g],[248,177,76],[387,144,72,vertical(26)],[526,179,64],
        [657,210,180,g],[914,166,76,horizontal(29)],[1064,121,66],[1194,167,72,vertical(25)],
        [1332,207,168,g],[1562,170,72],[1706,134,74,horizontal(33)],[1856,171,78],
        [2002,213,182,g],[2252,172,66,vertical(31)],[2386,134,76],[2539,164,76,horizontal(32)],
        [2694,202,160,g],[2922,161,66],[3062,133,70,vertical(28)],
        [3203,174,72],[3336,211,488,g],[699,110,70],[1370,104,72],[2743,101,64]
      ],
      stones:[[284,155],[684,188],[1097,98],[1890,147],[2424,110],[2955,139]],
      stars:[[734,87],[1406,80],[2775,78]],
      flags:[[804,210],[1475,207],[2039,213],[2822,202],[3384,211]],
      springs:[[780,210],[1357,207],[2137,213],[2724,202]],
      spikes:[[103,213,26],[555,179,22],[1431,207,22],[1590,170,18],[2070,213,28],[3225,174,22]],
      clouds:[[367,120,31,20,1.6],[608,141,24,27,2.2],[889,139,32,22,2.3],[1171,107,27,33,1.7],
        [1552,133,20,35,2.4],[1753,96,41,23,2.5],[1959,154,20,35,2.1],[2243,119,44,20,2.2],
        [2485,105,22,26,2.5],[2641,138,25,34,1.9],[2932,101,29,20,2.2],[3160,135,31,35,2.15]],
      tips:[[0,367,'A well-timed laugh can clear the way.','A well-timed laugh can clear the way.']],
      npc:3636, gate:3757, floor:211
    }
  ];
})();
