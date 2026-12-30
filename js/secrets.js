// Secrets: things that happen when you use the right thing in the right place. The game only gives riddles.
// Each row is [id, name, pay the first time, riddle, how it is really done]. Listed at double: everything pays half of this. Repeats pay a tenth, once per race.
const SECRETS = [
  // Juggernaut
  ['lead', 'Lead balloon', 40000, 'How much can a blimp carry? Get very, very heavy up there.', 'Use Juggernaut while riding the blimp.'],
  ['meteor', 'Meteor', 15000, 'What goes up small can come down huge.', 'Use Juggernaut in midair.'],
  ['cannonball', 'Cannonball', 25000, 'The biggest splash at the pool party.', 'Use Juggernaut while skipping or driving on the lake.'],
  ['icebreak', 'Icebreaker', 20000, 'Thin ice does not like heavy guests.', 'Use Juggernaut on the frozen lake.'],
  ['service', 'Monster service', 10000, 'Ask the pit crew to look after something oversized.', 'Use Juggernaut in the pit lane. It lasts 20 seconds.'],
  ['convoy', 'King of the road', 20000, 'Share your strength with the truck that carries you.', 'Use Juggernaut on the deck of the catapult truck. The truck goes on a rampage.'],
  ['gorilla', 'King Kong', 30000, 'The biggest ape always climbs the tallest building.', 'Use Juggernaut on a grandstand roof, or any other roof.'],
  ['giant', 'Giant step', 8000, 'Be enormous when the flag waves.', 'Use Juggernaut at the start and finish line.'],
  // Rocket engine
  ['space', 'Rocketship', 100000, 'The blimp is not the highest you can go. It is a launch pad.', 'Fire the rocket engine while riding the blimp.'],
  ['burner', 'Afterburner', 10000, 'Rockets work better without a road.', 'Fire the rocket engine in midair.'],
  ['jetski', 'Jet ski', 20000, 'Add fire to water.', 'Fire the rocket engine while skipping or driving on the lake.'],
  ['ticket', 'Speeding ticket', 8000, 'The pit lane has a speed limit. Allegedly.', 'Fire the rocket engine in the pit lane.'],
  ['human', 'Human cannonball', 20000, 'The truck throws you. Help it.', 'Fire the rocket engine on the deck of the catapult truck.'],
  ['runway', 'Runway', 30000, 'A long flat roof looks a lot like an airport.', 'Fire the rocket engine on a grandstand roof, or any other roof.'],
  ['flash', 'Flash bulb', 8000, 'Give the photographers at the line something to miss.', 'Fire the rocket engine at the start and finish line.'],
  // Airstrike
  ['bomber', 'Bomber run', 40000, 'You are in the sky. So are the bombs.', 'Call the airstrike while riding the blimp. It hits every rival.'],
  ['fish', 'Gone fishing', 15000, 'There is an easier way to catch fish than a rod.', 'Call the airstrike on or over the lake.'],
  ['airdrop', 'Airdrop', 10000, 'Planes can bring presents too. Meet them at the garage.', 'Call the airstrike in the pit lane.'],
  ['support', 'Air support', 10000, 'Call in the planes from where they can see you.', 'Call the airstrike in midair. It hits eight cars.'],
  ['flyover', 'Victory flyover', 8000, 'Every big race has jets over the finish line.', 'Call the airstrike at the start and finish line.'],
  // Shockwave
  ['dome', 'Thunderdome', 40000, 'From up there, everyone can hear you.', 'Use the shockwave while riding the blimp. It hits the whole track.'],
  ['double', 'Double jump', 15000, 'Jump. Now jump again, without the ground.', 'Use the shockwave in midair.'],
  ['tsunami', 'Tsunami', 25000, 'Make waves.', 'Use the shockwave on or over the lake.'],
  ['wash', 'Power wash', 8000, 'The fastest pit stop ever.', 'Use the shockwave in the pit lane.'],
  ['tramp', 'Trampoline', 20000, 'Trucks have springs. Give one a kick.', 'Use the shockwave on the deck of the catapult truck.'],
  ['surge', 'Storm surge', 15000, 'Thunder clap meets thunderclap.', 'Use the shockwave on the road in a thunderstorm.'],
  ['avalanche', 'Avalanche', 15000, 'Never shout in the mountains in winter.', 'Use the shockwave on the road in the snow. It freezes everyone near.'],
  ['glass', 'Glassmaker', 15000, 'What does sand become when it gets very hot, very fast?', 'Use the shockwave on the road in the desert. Rivals turn brittle, so ram them.'],
  ['finale', 'Grand finale', 10000, 'The night sky is a bit empty.', 'Use the shockwave on the road at night.'],
  ['clear', 'Fog lifter', 10000, 'A big enough bang moves the air itself.', 'Use the shockwave on the road in the fog. The fog clears for 25 seconds.'],
  // Time warp
  ['bullet', 'Bullet time', 12000, 'Make a jump last.', 'Use the time warp in midair.'],
  ['slowboat', 'Slow boat', 20000, 'Enjoy the view from the blimp a little longer.', 'Use the time warp while riding the blimp.'],
  ['photo', 'Photo finish', 8000, 'Hold very still at the line.', 'Use the time warp at the start and finish line.'],
  ['light', 'Light speed', 20000, 'Fast is good. Fast while the world stands still is better.', 'Have the rocket engine and the time warp running together.'],
  ['freight', 'Freight train', 20000, 'Huge and fast at the same time.', 'Have Juggernaut and the rocket engine running together.'],
  // Secret specials
  ['shark', 'Shark storm', 50000, 'What lives in the lake? Ask a tornado to go and get it.', 'Send the pocket tornado from on or over the lake.'],
  ['snownado', 'Snownado', 15000, 'Spin some winter.', 'Send the pocket tornado in the snow. It freezes what it hits.'],
  ['twins', 'Twin twisters', 15000, 'The desert already has one. It looks lonely.', 'Send the pocket tornado in the desert.'],
  ['funnel', 'Thunder funnel', 15000, 'Wind plus lightning.', 'Send the pocket tornado in a thunderstorm.'],
  ['base', 'Base jumper', 20000, 'Nobody said you had to wait for the blimp to drop you.', 'Open the glider wings on the blimp or on a roof.'],
  ['carrier', 'Aircraft carrier', 15000, 'Planes can take off from things that move.', 'Open the glider wings on the deck of the catapult truck.'],
  ['float', 'Seaplane', 15000, 'Some planes do not need a runway, just a lake.', 'Open the glider wings while skipping or driving on the lake.'],
  ['eclipse', 'Eclipse', 30000, 'Open something dark, high above everybody.', 'Open the black hole while riding the blimp.'],
  ['worm', 'Wormhole', 30000, 'Everyone runs from the black hole. Where does it lead?', 'Drive into your own black hole. You come out 400 metres ahead.'],
  // Things to hop on
  ['balloon', 'Pop star', 15000, 'Past the first jump, there are balloons. They look bouncy.', 'Drive up the car transporter after the start line at 200 mph and land on a balloon.'],
  ['trail', 'Around the world', 60000, 'One balloon is a stunt. Five is a journey.', 'Bounce along all five balloons, steering from one to the next.'],
  ['copter', 'Air taxi', 25000, 'The TV helicopter films anyone who gets high enough.', 'Get 60 feet up away from the blimp, with the glider, trampoline or double jump. On some flights the helicopter comes and catches you and drops you on the leader.'],
  ['lift', 'Behind the vault', 40000, 'Rob the bank, and look for the way to the roof.', 'Break the vault, then drive over the green lift near the end of the lap at 180 mph. It throws you onto the grandstand roof.'],
  // No special needed
  ['flame', 'Flaming corkscrew', 15000, 'Through the ring, but not the right way up.', 'Barrel roll through a ring of fire.'],
  ['valet', 'Special delivery', 20000, 'Let someone else drive you over the line.', 'Cross the start and finish line riding the catapult truck.'],
  ['flyby', 'Low flyer', 15000, 'The line on the road only counts tyres. Prove it wrong.', 'Cross the start and finish line in midair.'],
  ['slide', 'Slide home', 8000, 'Cross the line in style, sideways.', 'Cross the start and finish line while drifting.'],
  ['drive', 'Drive-through', 25000, 'The finish line is wider than you think.', 'Finish the race in the pit lane.'],
  ['comeback', 'Comeback kid', 30000, 'Last can be first, if last waits long enough.', 'Win after starting the last lap, or the last stage, in eighth or worse.'],
  ['gunship', 'Gunship', 25000, 'The blimp has no guns. You might.', 'Wreck a rival with a weapon while riding the blimp.'],
  ['skeet', 'Skeet shooting', 12000, 'Usually the shooter stays on the ground.', 'Wreck a rival with a weapon while you are in midair.'],
  ['pitkill', 'Drive-by service', 12000, 'The pit crew looks away for one second.', 'Wreck a rival with a weapon while you are in the pit lane. In there your guns reach across to the track.'],
  ['eyes', 'Eyes in the back', 10000, 'Someone behind you? Say hello.', 'Wreck a rival by firing backward.'],
  ['pinata', 'Pinata', 10000, 'It is big, it is full of money, and it floats.', 'Fire a missile near the lake with nobody in your sights. It goes for the blimp.'],
  ['bounce', 'Barrel jump', 15000, 'Red barrels are bad for you. Unless you are going fast enough.', 'Hit a red barrel with nitro on.'],
  ['demo', 'Demolition derby', 25000, 'One wall is good. The bank as well is better.', 'Break the wall and the vault in the same race.'],
  ['hat', 'Hat trick', 15000, 'Three in the blink of an eye.', 'Wreck three rivals within three seconds.'],
  ['rally', 'Rally driver', 8000, 'Dirt is more fun sideways.', 'Drift on the dirt road for a second and a half.'],
  ['sound', 'Walking on sound', 40000, 'Break the sound barrier where there is no road.', 'Hit 300 mph on or over the lake.'],
  ['thor', 'Thunder god', 40000, 'Lightning is stronger in the hands of a giant.', 'Land while charged with lightning and Juggernaut at once.'],
  ['sunday', 'Sunday driver', 5000, 'Everyone is in such a hurry.', 'Drive under 25 mph for six seconds.'],
  ['citizen', 'Good citizen', 40000, 'There is a speed limit, you know. Nobody has ever checked what happens if you keep to it.', 'Finish a whole race without going over 140 mph. The first seconds do not count, and neither does a shove from behind.'],
  ['wrong', 'Wrong game', 40000, 'Five stars and a fresh coat of paint. Are you sure this is the game you meant to start?', 'Get the police after you at five stars, then lose them by driving into the pit lane or a rest stop.'],
  ['parked', 'Parking ticket', 10000, 'The best parking spot at the speedway is painted black and white.', 'Stop on the start and finish line for three seconds.'],
  // Tricks that need no special (see skills.js)
  ['flip', 'Head over heels', 20000, 'There are two ways to spin a flying car. Nobody said to pick one.', 'In the air, hold S to backflip, and hold S with left or right to roll. Land one of each in the same jump.'],
  ['hang', 'Hang loose', 25000, 'The blimp crew left something with wings lying around up there.', 'While riding the blimp, hold S. You sail off on its hang glider.'],
  ['thermal', 'Hot air', 15000, 'Burning cars make warm air, and warm air goes up. So could you.', 'With glider wings or the hang glider open, fly over a car that has just been wrecked. The heat lifts you.'],
  ['goose', 'Honorary goose', 30000, 'Fly long enough, and somebody may think you are one of them.', 'Glide at 40 feet or higher for a moment and a flock of geese may join you. Stay in the middle of the V for five seconds.'],
  ['deflect', 'Bulletproof ballet', 20000, 'Someone shooting at you? Give them a twirl.', 'Barrel roll or backflip in the air while a car is shooting at you. The bullets bounce back.'],
  ['rodeo', 'Missile rodeo', 25000, 'A missile with nobody to chase could carry a passenger.', 'Fire a missile in midair with no car ahead in your sights. You ride it. Press S to let it go.'],
  ['skyhook', 'Skyhook', 25000, 'The helicopter never comes close enough. Do you own any rope?', 'Fire the grapple hook in midair with no rival ahead in your sights. It catches the TV helicopter.'],
  ['wall', 'Off the wall', 20000, 'The fence is just a road standing on its side.', 'At 130 mph, hold Shift and steer into the outside fence, on the speedway or in the figure-8 turns. Stay up for two and a half seconds. Steer away to jump off.'],
  ['donut', 'Donut shop', 8000, 'Going nowhere, very fast, three times.', 'Almost stopped, hold S and Shift together and steer. Spin round three times. Let go and you shoot off.'],
  ['ridge', 'Ridge runner', 25000, 'Wind that hits a mountain has only one way to go.', 'On the Himalayan pass, fly out over an open edge with your glider wings open. The wind holds you up.'],
  // Anywhere
  ['crowd', 'Crowd pleaser', 15000, 'They came for a race. Give them a show.', 'Fire the fireworks launcher near the start or finish line with no car in your sights.'],
  ['livewire', 'Live wire', 15000, 'Water and electricity. You know this one.', 'In a thunderstorm, shoot the Tesla coil at a puddle on the road, and let a rival drive through it.'],
  ['blackice', 'Black ice', 15000, 'A puddle is only ice that has not been told yet.', 'In a thunderstorm, shoot the freeze ray at a puddle on the road, and let a rival drive over it.'],
  ['seats', 'Best seats', 25000, 'The figure-8 has very good stands. They have very good roofs.', 'In the figure-8, land on the roof of a grandstand. The easy way: the ramp with the roof parking sign, on the right in the first big curve. Go over it at 100 mph or more and steer right in the air. The hook, wings and helicopter work too.'],
  ['skyline', 'Skyline', 25000, 'Two stands in the figure-8 have some very neighbourly buildings between them.', 'In the figure-8, get onto the stand in the first big curve (look for the roof parking sign), drive off its far end onto the rooftops, and hop from roof to roof to the next stand.'],
  ['waterworks', 'Waterworks', 20000, 'Those buildings in the figure-8 keep a lot of water on the roof. It would be a pity if it came down.', 'In the figure-8, shoot a water tank on the rooftops and let it catch a rival on the road below. Guns, Tesla coil, freeze ray and explosives each do it their own way.'],
  // While drifting
  ['driveby', 'Side window', 20000, 'In a slide, your headlights point somewhere new. So does whatever is on your roof.', 'Wreck a rival with a gun while drifting. Guns follow the nose of the car, and reach anybody right beside you.'],
  ['whip', 'Tail whip', 20000, 'The back of the car has a mind of its own in a slide. Give it something to hit. Twice.', 'Drift away from a car right beside you, so that your tail swings into it. Do that to two rivals or police cars within a few seconds.'],
  ['mudpie', 'Mud in the eye', 15000, 'Whoever is right behind you gets whatever your tyres throw.', 'Drift through mud or snow with a car close behind you. The driver cannot see and has to slow down.'],
  ['frisbee', 'Frisbee', 20000, 'Take a slide with you when you leave the ground.', 'Drift up a ramp and keep holding S. The car spins flat in the air. Let go in time, and land after a full turn.'],
  // Flying down the pass
  ['eagle', 'Off the mountain', 60000, 'The road goes round the mountain. At three hundred and fifty miles an hour, you do not have to.', 'On the Himalayan pass, be in the air at 350 mph or more. You leave the road, fly across the valley and come down like a bomb. A rocket engine and nitro over a crest will do it.'],
  ['echo', 'Echo', 20000, 'Loud noises and loose rocks do not mix. How loud can a car be?', 'Break the sound barrier, 300 mph, on the Himalayan pass. The boom shakes rocks loose on the cars ahead.'],
  ['feather', 'Light as a feather', 15000, 'Anyone can fall off a mountain. Try doing it neatly.', 'On the Himalayan pass, make five clean landings in one race: a second and a half in the air, wheels level and steering straight as you touch down.'],
  // Very fast, very twisted
  ['drill', 'Human drill', 40000, 'Three rolls is a corkscrew. What do you call five?', 'Land five or more barrel rolls in one jump. Big leaps and falls from high up give you the time.'],
  ['warp', 'Four hundred', 50000, 'The speed gauge has never been asked for four hundred. Be the first.', 'Reach 400 mph on any road. Rocket engine and nitro in a very fast car, and a long way downhill. The Himalayan pass is the best place for it.'],
  // Off the road
  ['crop', 'Crop circle', 10000, 'Farmers along the highway tell strange stories about one of their fields.', 'On the highway, take the farm track on the right in the farm country and drive through the crop circle.'],
  ['cat', 'Hot tin roof', 25000, 'Cats love to sit up there. Will it hold a car?', 'On the dirt road, take the track on the left that runs through a barn. The stone bank in front of it throws you onto the roof.'],
  ['bigtop', 'Big top', 20000, 'Everybody watches the race from the front of the grandstand. What goes on behind it?', 'On the speedway, drive off the back edge of the grandstand roof. The circus tents throw you right back.'],
  // The highway
  ['beam', 'Balance beam', 20000, 'The highway has a third road, about ten feet wide.', 'On the highway, jump off whatever stands where the middle barrier starts, land on top of the barrier and stay on it for 500 metres. It wobbles, so keep correcting.'],
  ['span', 'Bridge out', 40000, 'The highway sign says that road is closed. It never said how fast you were allowed to ignore it.', 'On the highway, break through the ROAD CLOSED gate on the right and take the unfinished slip road at 190 mph. You fly over the bridge.'],
  ['salmon', 'Salmon run', 15000, 'Some fish only swim upstream.', 'Drive on the wrong side of the highway for ten seconds in a row.'],
  ['needle', 'Thread the needle', 20000, 'Once is luck. Three times is needlework.', 'On the highway, just miss three oncoming cars within six seconds.'],
  ['parting', 'Parting the sea', 20000, 'Traffic coming at you? Ask it to move. Loudly.', 'Use the shockwave on the wrong side of the highway.'],
  ['tanker', 'Big bang', 25000, 'What is in that shiny round truck, and who is driving next to it?', 'Blow up a fuel tanker on the highway while a rival or a police car is close to it.'],
  ['stones', 'Stepping stone', 20000, 'A truck roof is just a road that moves.', 'Come down out of the air onto the roof of a truck or a bus.'],
  ['cheese', 'Say cheese', 10000, 'The yellow box beside the highway likes to take pictures. Give it a blurry one.', 'Pass the speed camera on the highway at 220 mph.'],
  ['mill', 'Blade runner', 25000, 'A big fan, and a bigger wind. Something has to give.', 'On the highway, send the pocket tornado past one of the wind turbines beside the road. A blade comes off and chases your rivals.'],
  ['surge2', 'Power surge', 20000, 'It makes electricity all day. What if you gave it some back?', 'On the highway, shoot the Tesla coil at a wind turbine beside the road with a rival close to it.'],
  ['hobo', 'All aboard', 30000, 'Something long and heavy keeps you company in the desert.', 'On the highway, in the desert, take the sand ramp on the right and steer right in the air. Land on the roof of the freight train.'],
  ['paparazzi', 'No photos', 12000, 'That yellow box has seen enough.', 'On the highway, shoot the speed camera with a gun.'],
  ['popcorn', 'Popcorn', 20000, 'Corn, and a great deal of heat.', 'Fire a missile, fireworks or a grenade near a grain silo with no car in your sights, on the highway or the dirt road.'],
  // City streets
  ['blackout', 'Lights out', 20000, 'The whole city hangs on one wire.', 'In the city, shoot the Tesla coil at a traffic light.'],
  ['rink', 'Skating rink', 20000, 'Water on the road is a nuisance. Colder water is a trap.', 'In the city, knock over a fire hydrant, then shoot the freeze ray at the water. Rivals slip on the ice.'],
  ['swing', 'Swinger', 25000, 'A hook and a rope. In the air, look for something solid to hang from.', 'Fire the grapple hook in midair at a traffic light, a wind turbine or a stone arch over the pass.'],
  ['rooftop', 'Over the rooftops', 40000, 'In the city, the quickest way round the block is not round it.', 'On the city streets, take the unfinished car park ramp after the start line and turn left in the air. Come down on the street behind the block, or cross it on the roofs.'],
  ['parkour', 'Parkour', 25000, 'The shops are full. The roofs above them are empty.', 'In the city, land on the roofs beside the road. Take the scaffolding ramp on the left and steer left in the air, or get there by hook, wings or helicopter.'],
  ['redlight', 'Red means stop', 12000, 'Everybody obeys traffic lights. Who is in charge of the lights?', 'In the city, shoot a traffic light with a gun while rivals are driving towards it.'],
  ['geyser', 'Geyser', 12000, 'Firefighters keep a lot of water under the street. It wants to get out.', 'Knock over a fire hydrant in the city, then drive over the water on a later lap.'],
  ['chase', 'Slow-speed chase', 15000, 'The police are very fast. Time does not have to be.', 'Use the time warp while the police are after you.'],
  ['inside', 'Inside job', 30000, 'The best time to rob a bank is when every police car is already busy with you.', 'Break the bank vault in the city while the police are after you.'],
  // Dirt road
  ['hay', 'Needle in a haystack', 12000, 'Somebody lost something in the hay. You know how the saying goes.', 'Smash all three hay bales on the dirt road in one race. The last one hides a special.'],
  ['mud', 'Mud bath', 15000, 'A dirt road is even better when it rains.', 'Drift for three seconds on the dirt road in a thunderstorm.'],
  ['bunny', 'Bunny hops', 20000, 'Two bumps, one lap, and the car should not stay the right way up.', 'Barrel roll off both dirt jumps in the same lap. You need speed and a quick hand.'],
  ['raiser', 'Barn raiser', 20000, 'Farms and tornadoes have never got along.', 'Send the pocket tornado on the dirt road.'],
  ['smoke', 'Smoke screen', 15000, 'Hay burns. Drivers behind you like to see where they are going.', 'On the dirt road, set a hay bale on fire with a missile, fireworks or a grenade, and let a rival drive into the smoke.'],
  // Himalayan pass
  ['gallery', 'Upstairs', 20000, 'That roof keeps the snow off the road. Nobody said it was not a road.', 'On the Himalayan pass, drive up the bank of snow before the concrete gallery and land on top of it.'],
  ['quarry', 'Quarry', 20000, 'That rock face looks loose. Somebody should not shoot at it.', 'On the Himalayan pass, fire a missile or fireworks with no car in your sights. It hits the rock face, and rocks fall on the cars ahead.'],
  ['landslide', 'Landslide', 25000, 'Mountains do not like loud noises.', 'Use the shockwave on the Himalayan pass. Rocks come down on everyone ahead.'],
  ['summit', 'Summit photo', 10000, 'The best view on the mountain is right at the start. Nobody ever stops for it.', 'Stop for three seconds by the white shrine, just after the start of the pass.'],
  ['edge', 'Living on the edge', 12000, 'In places there is no edge, just air. That is not a reason to stay away.', 'On the pass, drive for a second and a half with your wheels right on the open edge.'],
  ['glide', 'Paraglider', 20000, 'Tourists pay a lot of money to jump off that mountain.', 'Open the glider wings near the top of the pass.'],
  ['pilgrim', 'Pilgrim', 25000, 'Someone built a monastery where no road goes. They were not expecting cars.', 'On the Himalayan pass, take the rock ledge on the right after the zigzags and steer right in the air. Land in the monastery courtyard.'],
].map(([id, name, pay, hint, how]) => ({ id, name, pay: pay / 2, hint, how }));
const atLine = s => TRK.long ? Math.min(Math.abs(s), Math.abs(s - TRK.LEN)) : Math.abs(lapGap(s, 0)); // how far to the start or finish line
const secretCount = () => SECRETS.filter(q => Save.secrets[q.id]).length;
const MILES = [
  { n: 8, name: 'Lucky start', text: 'Start every race already holding a random special' },
  { n: 16, name: 'Double pockets', text: 'Carry two specials at once, so you can combine them' },
  { n: 26, name: 'Chaos', text: 'A special that sets off three others at the same time' },
  { n: 38, name: 'Rocketship', text: 'A special that launches you into space from anywhere' },
  { n: 50, name: 'The Saucer', text: 'A car that is not from around here' },
  { n: SECRETS.length, name: 'Everything', text: 'One million dollars' },
];
const HINT_COST = 10000, LOAD_COST = 15000, BIG_PAY = 1000000, COPTER = 18;
const shutQ = q => q.lock ? !Save.feats[q.lock] : q.need ? secretCount() < q.need : false; // is this car, weapon or special still locked?
const shutWhy = q => q.need ? `Find ${q.need} secrets to unlock it. You have ${secretCount()}.` : `Do the ${howTo(q.lock).name} legend to unlock it: ${howTo(q.lock).how}`;
const fitsRoad = (id, road = TRACK) => { const on = SPECIALS.find(q => q.id === id)?.on; return !on || on === road; }; // some specials belong to one road only
SPECIALS.push({ id: 'chaos', name: 'Chaos', need: 26, blurb: 'Sets off three random specials at once.' }, { id: 'space', name: 'Rocketship', need: 38, blurb: 'Straight up into space, along the stars, and back down like a meteor.' });
CARS.push({ id: 'ufo', name: 'The Saucer', need: 50, price: 200000, top: 110, acc: 1.9, grip: 1.45, hp: 140, blurb: 'It hovers. Grass, water and gravity are only suggestions.', paint: 0xcfd8e0, colors: [0xcfd8e0, 0x60ff9a, 0xc080ff, 0xffc21a] });
SHAPES.ufo = { ...SHAPES.bugatti, base: 'bugatti', only: 1 }; FLOATS.ufo = 1;
KITS.ufo = g => {
  const M = { metal: .9, rough: .22 }; g.add(new THREE.SphereGeometry(1, 48, 20), { at: [0, .85, 0], scale: [2.1, .34, 2.1], ...M }); g.add(new THREE.TorusGeometry(2.02, .1, 12, 60), { at: [0, .85, 0], rot: [1.57, 0, 0], color: 0x9aa4ae, ...M }); g.add(new THREE.SphereGeometry(.92, 32, 18, 0, TAU, 0, 1.57), { at: [0, 1.05, 0], scale: [1, .85, 1], color: 0x1c5a50, rough: .06, metal: .3, glow: .5 }); g.add(new THREE.TorusGeometry(.94, .05, 10, 40), { at: [0, 1.07, 0], rot: [1.57, 0, 0], color: 0x55606a, ...M });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.add(new THREE.SphereGeometry(.09, 12, 8), { at: [Math.cos(a) * 1.72, .72, Math.sin(a) * 1.72], color: i % 2 ? 0x50ffb0 : 0xff50d0, glow: 3 }); } g.cyl(.75, .5, .12, 30, { at: [0, .52, 0], color: 0x70ffc0, glow: 2.4 });
};
Object.assign(KILLS, { wave: ['Washed away', 2000], shark: ['Eaten by a shark', 3000], truck: ['Run over by the truck', 2500] }); Object.assign(EARN, { secret: 'Secret combos' });

const baseUse = Game.useSpecial, baseGive = Game.giveSpecial, baseWave = Game.weatherView, baseSnap = Game.snap, baseKilled = Game.killed, basePaying = Game.payday, baseFinish = Game.finish, baseFeat = Game.feat, baseFire = Game.fire, baseRide = Game.riding;
Object.assign(Game, {
  secret(id, quiet) {
    if ((this.auto && !this.testing) || this.state === 'menu') return; const q = SECRETS.find(q => q.id === id), P = this.P; this.seenS = this.seenS || {}; const first = !Save.secrets[id];
    if (first && this.play) { if (!this.seenS[id]) { Save.told[id] = 1; this.big(`${q.name}! Now do it in a real race`); save(); } this.seenS[id] = 1; return; }
    if (first) {
      Save.secrets[id] = 1; Save.money += q.pay; UI.pop(`Secret: ${q.name}`, q.pay, 1); this.big(`Secret found! ${q.name}`); Snd.play('go'); setTimeout(() => Snd.play('cash'), 350); this.found = (this.found || []).concat(q); const n = secretCount(), M = MILES.find(m => m.n === n);
      if (M) { if (n === 50) Save.cars.ufo = 1; if (n === SECRETS.length) Save.money += BIG_PAY; (this.got = this.got || []).push({ item: M }); setTimeout(() => { this.big(`${n} secrets! Unlocked: ${M.name}`); Snd.play('go'); }, 2300); } save();
    } else if (!this.seenS[id] && !this.play) this.award('secret', q.name, q.pay * .1); else if (!quiet) this.big(`${q.name}!`);
    this.seenS[id] = 1;
  },
  big(t) { UI.msg(t, 1); this.bigT = performance.now(); },
  onLake(P) { if (P.d > -50 || TRACK !== 'oval') return false; const p = TRK.pos(P.s, P.d, 0, this.gv = this.gv || new THREE.Vector3()); return LAKE.inside(p.x, p.z); },
  where(P) {
    if (P.space) return 'space'; if (P.heli) return 'heli'; if (P.ride) return 'blimp'; if (P.roof) return 'roof'; if (P.lift) return 'air'; if (P.onr?.haul) return 'truck'; if (P.skims) return 'water'; if (this.onLake(P) && P.h < 14) return this.icy() && !P.air ? 'ice' : 'water';
    if (P.inPit) return 'pit'; if (P.air && P.h > .8) return 'air'; if (atLine(P.s) < 60) return 'line'; return 'road';
  },

  // ---- pockets ----
  giveSpecial(id) { const P = this.P; if (P.sp && !P.sp2 && secretCount() >= 16) { const a = P.sp; P.sp = null; baseGive.call(this, id); P.sp2 = P.sp; P.sp = a; return; } baseGive.call(this, id); },
  crateIds() { return SPECIALS.filter(q => !shutQ(q) && fitsRoad(q.id)).map(q => q.id); },
  useSpecial() {
    const P = this.P, id = P?.sp; if (!id || P.space || P.lift) return; const at = this.where(P);
    if (id === 'chaos') { if (P.wreck || P.out || this.state !== 'race' || this.paused) return; const L = this.crateIds().filter(q => !['chaos', 'space', 'wings'].includes(q)).sort(() => Math.random() - .5).slice(0, 3); for (const q of L) { P.sp = q; baseUse.call(this); this.combo(q, P, at); } this.big('CHAOS!'); }
    else { baseUse.call(this); if (P.sp === id) return; this.combo(id, P, at); }
    if (P.sp2) { P.sp = P.sp2; P.sp2 = null; }
  },
  freeP(P) { if (P.ride) P.bumpT = this.time + 3; /* clear of the blimp, so it does not bounce you straight back on */ if (this.rider === P) this.rider = null; P.ride = null; P.roof = 0; P.heli = null; this.catchAt = 0; P.onr = null; P.air = 1; P.airT = 0; P.tr = 0; P.from = null; P.skims = 0; },
  combo(id, P, at) { // the special has already gone off as normal; this adds what the place does to it
    const near = r => this.cars.filter(o => o !== P && !o.wreck && !o.haul && Math.abs(this.gap(o, P)) < r), hop = (r, vh, dmg, kind) => { for (const o of near(r)) { if (!o.air && !o.ride) { o.air = 1; o.airT = 0; o.tr = 0; o.onr = null; o.vh = vh; } this.hurt(o, dmg, P, 0, kind); } }, wet = at === 'water';
    if (id === 'space') { this.launch(P); return; }
    if (id === 'jug') {
      if (at === 'blimp' || at === 'heli') { this.freeP(P); P.meteor = 2; P.vh = -8; P.homing = 1; if (at === 'blimp') this.secret('lead'); } if (at === 'air') { P.meteor = 1; P.wing = 0; P.vh = Math.min(P.vh, 4); this.secret('meteor'); } if (wet) { this.wave(P, 220); this.secret('cannonball'); }
      if (at === 'ice') { this.fx.boom(P.wpos, P.vel, 1); for (const o of near(260)) { this.freeze(o); this.hurt(o, 45, P, 0, 'blast'); } this.secret('icebreak'); } if (at === 'pit') { P.jug = 20; this.secret('service'); } if (at === 'truck') { this.rage = 9; this.rageBy = P; this.secret('convoy'); } if (at === 'roof') { P.jug = 16; hop(500, 7, 50, 'blast'); this.secret('gorilla'); } if (at === 'line') { P.jug = 13; this.secret('giant'); }
    }
    if (id === 'rocket') {
      if (at === 'blimp' || at === 'heli') this.launch(P); if (at === 'air') { P.vh = Math.max(P.vh, 0) + 15; P.v += 22; this.secret('burner'); } if (wet) { P.v += 32; this.secret('jetski'); } if (at === 'pit') { P.v += 20; this.secret('ticket'); }
      if (at === 'truck') { this.freeP(P); P.vh = 30; P.v += 38; this.secret('human'); } if (at === 'roof') { this.freeP(P); P.vh = 24; P.v += 30; P.homing = 1; P.drop = 1; this.secret('runway'); } if (at === 'line') { for (let i = 0; i < 6; i++) setTimeout(() => { if (this.state !== 'menu') this.flash = .7; }, i * 140); this.secret('flash'); }
    }
    if (id === 'strike') {
      if (at === 'blimp') { this.strikes = this.cars.filter(o => o !== P && !o.wreck && !o.haul && !o.civ).map((o, i) => ({ t: .5 + i * .25, o })); this.secret('bomber'); } if (at === 'air') { this.strikes = this.cars.filter(o => o !== P && !o.wreck && !o.haul && !o.civ).sort((a, b) => Math.abs(this.gap(a, P)) - Math.abs(this.gap(b, P))).slice(0, 8).map((o, i) => ({ t: .5 + i * .3, o })); this.secret('support'); }
      if (wet || at === 'ice') { this.fishing(P); this.secret('fish'); } if (at === 'pit') { this.strikes = []; for (const a of P.arms) { a.left = a.ammo; a.told = 0; } UI.ammo(P); P.nitro = 1; const L = this.crateIds().filter(q => q !== 'strike'); P.sp = L[Math.random() * L.length | 0]; if (!P.sp2 && secretCount() >= 16) P.sp2 = L[Math.random() * L.length | 0]; this.rain(P.wpos, 60); this.secret('airdrop'); }
      if (at === 'line') { for (let i = 0; i < 6; i++) setTimeout(() => { if (this.state !== 'menu') this.fireworks(P.wpos.clone().addScaledVector(P.vel, .7)); }, i * 350); this.secret('flyover'); }
    }
    if (id === 'shock') {
      if (at === 'blimp') { hop(1e9, 9, 65, 'blast'); this.secret('dome'); } if (at === 'air') { P.vh = 30; hop(160, 10, 60, 'blast'); this.secret('double'); } if (wet) { this.wave(P, 420); this.secret('tsunami'); } if (at === 'pit') { P.hp = P.hpMax; P.nitro = 1; for (const a of P.arms) { a.left = a.ammo; a.told = 0; } UI.ammo(P); this.secret('wash'); }
      if (at === 'truck') { this.freeP(P); P.vh = 34; this.secret('tramp'); }
      if (at === 'road' || at === 'line') { const T = this.T; if (T.wet) { for (const o of near(220)) { this.bolt(P.wpos.clone().setY(P.wpos.y + 1), o.wpos.clone().setY(o.wpos.y + 1)); this.hurt(o, 70, P, 0, 'zap'); } this.flash = 1; this.charge(P, 'Storm surge!'); this.secret('surge'); } else if (T.snow) { for (const o of near(260)) this.freeze(o); this.secret('avalanche'); } else if (T.wind) { for (const o of near(260)) this.freeze(o); this.secret('glass'); } else if (T === TIMES.night) { for (let i = 0; i < 8; i++) setTimeout(() => { if (this.state !== 'menu') this.fireworks(P.wpos.clone().addScaledVector(P.vel, .8)); }, i * 300); this.secret('finale'); } else if (T === TIMES.fog) { this.unfog = 25; this.secret('clear'); } }
    }
    if (id === 'slow') { if (at === 'air') { P.floaty = 6; this.secret('bullet'); } if (at === 'blimp') { P.ride.slow = 1; this.secret('slowboat'); } if (at === 'line') this.secret('photo'); }
    if (id === 'twister') { const q = this.fields[this.fields.length - 1]; if (wet || at === 'ice') { q.shark = 1; q.t = 11; q.d = -8; this.secret('shark'); } else if (this.T.snow) { q.cold = 1; this.secret('snownado'); } else if (this.T.wind) { this.fields.push({ ...q, s: q.s + 30, d: -q.d || 5, hit: new Set() }); this.secret('twins'); } else if (this.T.wet) { q.zap = 1; this.secret('funnel'); } }
    if (id === 'wings') { if (at === 'blimp' || at === 'roof' || at === 'heli') { const h = P.h; this.freeP(P); P.h = h; P.vh = 6; P.homing = at === 'roof' ? 1 : 0; P.drop = 1; if (at !== 'heli') this.secret('base'); } if (at === 'truck') { P.vh = 18; this.secret('carrier'); } if (wet) { P.skims = 0; this.secret('float'); } }
    if (id === 'hole' && at === 'blimp') { const q = this.fields[this.fields.length - 1]; q.wide = 1; q.t = 7; this.dark = 7; this.secret('eclipse'); }
    if (ROAD) this.roadCombo(id, P, at, near); if (id === 'slow' && this.stars) this.secret('chase'); if (P.jug > 0 && P.rkt > 0) this.secret('freight'); if (P.slow > 0 && P.rkt > 0) this.secret('light');
  },

  // ---- big effects ----
  rain(at, n = 100) { const p = at.clone(); p.y += 12; for (let i = 0; i < n; i++) this.fx.p(1, p, { x: this.P.vel.x * .8 + (Math.random() - .5) * 30, y: Math.random() * 10, z: this.P.vel.z * .8 + (Math.random() - .5) * 30 }, 2, .6, .3, [3.4, 2.4, .4], 1, 9, .4); },
  wave(P, R) {
    this.shake = 1; Snd.noise(1200, 60, 2.6, 1.3); this.fx.rings[this.fx.ri = (this.fx.ri + 1) % this.fx.rings.length].t = 0; for (let i = 0; i < 220; i++) { const a = Math.random() * TAU, v = 20 + Math.random() * 34; this.fx.p(0, P.wpos, { x: P.vel.x * .6 + Math.cos(a) * v, y: 6 + Math.random() * 20, z: P.vel.z * .6 + Math.sin(a) * v }, 1.3 + Math.random(), 1.4, 6, [.55, .78, .92], .75, 15, .5); }
    for (const o of this.cars) { if (o === P || o.wreck || o.haul || Math.abs(this.gap(o, P)) > R) continue; for (let i = 0; i < 14; i++) this.fx.p(0, o.wpos, { x: o.vel.x * .6 + (Math.random() - .5) * 16, y: Math.random() * 13, z: o.vel.z * .6 + (Math.random() - .5) * 16 }, 1, 1, 4, [.6, .82, .95], .7, 14); o.air = 1; o.airT = 0; o.tr = 0; o.onr = null; o.vh = 11; this.hurt(o, Math.abs(this.gap(o, P)) < R / 2 ? 999 : 65, P, 0, 'wave'); }
  },
  fishing(P) { // fish everywhere
    Snd.play('boom'); if (!this.fishes) { const g = new Geo(), C = { color: 0xff9a3a, rough: .3, metal: .3, glow: .25 }; g.add(new THREE.SphereGeometry(1, 16, 10), { scale: [.22, .4, .8], ...C }); g.cyl(0, .42, .5, 4, { at: [0, 0, -.95], rot: [1.57, 0, 0], scale: [.3, 1, 1], ...C }); for (const s of [1, -1]) g.add(new THREE.SphereGeometry(.09, 8, 6), { at: [s * .17, .12, .5], color: 0xffffff }); const G = g.build(); this.fishes = Array.from({ length: 36 }, () => { const m = new THREE.Mesh(G, vmat()); m.visible = false; this.scene.add(m); return { m, v: new THREE.Vector3(), t: 0, w: 0 }; }); }
    for (const f of this.fishes) { f.t = 3.5; f.m.visible = true; f.m.position.copy(P.wpos).add(new THREE.Vector3((Math.random() - .5) * 60, -1, (Math.random() - .5) * 60)).addScaledVector(P.vel, .5); f.m.scale.setScalar(.8 + Math.random() * 1.4); f.v.set(P.vel.x * .8 + (Math.random() - .5) * 10, 16 + Math.random() * 16, P.vel.z * .8 + (Math.random() - .5) * 10); f.w = 4 + Math.random() * 8; }
    for (let i = 0; i < 120; i++) this.fx.p(0, P.wpos, { x: P.vel.x * .7 + (Math.random() - .5) * 40, y: 8 + Math.random() * 22, z: P.vel.z * .7 + (Math.random() - .5) * 40 }, 1.4, 1, 4, [.7, .86, .95], .7, 16);
  },
  slam(c, m) { // a meteor landing
    const R = [0, 40, 80, 120][m]; c.meteor = 0; c.homing = 0; for (let i = 0; i < m; i++) { this.fx.boom(TRK.pos(c.s + 14 + i * 16, clamp(c.d + (i % 2 ? 5 : -5), -14, 7), .5, new THREE.Vector3()), c.vel, .8); this.fx.rings[this.fx.ri].s = 4 + i * 3; } Snd.play('boom'); Snd.tone(60, 20, 1.6, 1, 'sine'); this.shake = 1.2; this.flash = .2; for (let i = 0; i < 40; i++) this.fx.smoke(c.wpos, { x: c.vel.x * .5 + (Math.random() - .5) * 40, y: 3, z: c.vel.z * .5 + (Math.random() - .5) * 40 }, 2, .4, .5, 1.6);
    this.award('stunt', 'Crater', 1500 * m); this.blastProps(c.s, c.d, R / 2, 99, c); for (const o of this.cars) if (o !== c && !o.wreck && !o.haul && Math.abs(this.gap(o, c)) < R) this.hurt(o, 999, c, 0, 'stomp');
  },
  launch(P) { const h = P.h; this.freeP(P); P.air = 0; P.wing = P.meteor = P.rkt = 0; P.space = { t: 0, h0: h, cash: 0 }; Snd.noise(300, 60, 4, 1.2); Snd.tone(60, 260, 3.5, .5, 'sawtooth'); this.shake = 1; this.big('LIFTOFF!'); this.secret('space', 1); },
  spaceStep(c, dt, inp) {
    const S = c.space; S.t += dt; c.v = damp(c.v, 165, 1.4, dt); c.s += c.v * dt; c.steer = damp(c.steer, inp.steer, 6, dt); c.d = clamp(c.d + c.steer * 16 * dt, -26, 26); c.psi = c.ax = c.yaw = c.slip = 0; c.slide = 0; c.h = lerp(S.h0, 520, smooth(0, 3.6, S.t)); c.vh = S.t < 3.2 ? c.v * 1.2 : 0; c.nitro = 1;
    if (S.t < 3.6) for (let i = 0; i < 5; i++) this.fx.p(1, c.G.localToWorld(new THREE.Vector3((Math.random() - .5) * .8, .6, -c.S.L / 2)), { x: c.vel.x * .5, y: 20, z: c.vel.z * .5 }, .4, 2.2, .4, i % 2 ? [4, 1.6, .3] : [1.2, 2.4, 6], .9);
    if (S.t > 3 && S.t - S.cash > .5) { S.cash = S.t; this.award('cash', 'Stardust', 1000, false); const p = c.wpos.clone(); p.y += c.h + 1; this.fx.sparks(p, c.vel, 14, 12); } if (S.t > 8.5) { c.space = null; c.air = 1; c.airT = 0; c.vh = -60; c.meteor = 3; c.homing = 1; c.v = 110; this.big('RE-ENTRY!'); Snd.noise(200, 1800, 2.6, 1); }
  },

  // ---- more things to hop on: balloons, the TV helicopter and the roof lift ----
  buildHops() {
    const vm = vmat(); if (TRACK === 'oval') {
      this.balls = [0xe0202a, 0x1c7be0, 0xffc21a, 0x28b05a, 0xc040d8].map((col, i) => { const g = new Geo(); for (let k = 0; k < 12; k++) g.add(new THREE.SphereGeometry(3.1, 6, 18, k / 12 * TAU, TAU / 12, 0, 2.5), { color: k % 2 ? col : 0xf6f4ee, rough: .5, glow: .22 }); g.cyl(1.85, .5, 1.3, 16, { at: [0, -3.05, 0], color: col, rough: .5 }); g.rbox(1, .8, 1, .1, { at: [0, -4.7, 0], color: 0x8a5a2a, rough: .8 }); for (const x of [-.45, .45]) for (const z of [-.45, .45]) g.cyl(.03, .03, 1.2, 5, { at: [x, -3.9, z], color: 0x333333 }); const m = new THREE.Mesh(g.build(), vm); m.castShadow = true; this.scene.add(m); return { m, i, k: i ? 1 : .7, top: 8 + i * 5.75, s: 430 + i * 175, d: -12.6 + (i % 2 ? 5 : 0), sq: 1 }; }); // k = size. The first one is small, so that it hangs low enough for the jump and still clear of the cars below
      const pg = new Geo(); pg.box(6.4, .16, 9, { at: [0, .08, 0], color: 0x14181c, metal: .5, rough: .4 }); for (let i = 0; i < 3; i++) for (const s of [1, -1]) pg.box(2.6, .06, .5, { at: [s * .95, .19, -2.6 + i * 2.4], rot: [0, s * .6, 0], color: 0x30ff80, glow: 2.6 }); for (const s of [1, -1]) { pg.box(.16, .3, 9, { at: [s * 3.2, .2, 0], color: 0x30ff80, glow: 2 }); } this.pad = new THREE.Mesh(pg.build(), vm); this.pad.quaternion.setFromRotationMatrix(TRK.basis(3330, 3, this.M)); TRK.pos(3330, 3, 0, this.pad.position); this.pad.visible = false; this.scene.add(this.pad);
    } else this.balls = [];
    const g = new Geo(), W = { color: 0x1450b8, rough: .3, metal: .3 }; g.add(new THREE.SphereGeometry(1, 24, 16), { at: [0, -1.6, .6], scale: [1.5, 1.5, 2.4], ...W }); g.add(new THREE.SphereGeometry(1, 20, 12), { at: [0, -1.5, 1.5], scale: [1.3, 1.2, 1.7], color: 0x0a1420, rough: .05 }); g.cyl(.45, .16, 5.4, 12, { at: [0, -1.2, -3.9], rot: [-1.57, 0, 0], ...W }); g.box(.12, 1.9, 1, { at: [0, -.5, -6.4], color: 0xf4f4f4 }); g.rbox(3.4, .22, 5.4, .1, { at: [0, .0, 0], color: 0x22262b, rough: .6 }); for (const s of [1, -1]) { g.cyl(.07, .07, 4, 8, { at: [s * 1.2, -3.5, .4], rot: [1.57, 0, 0], color: 0x222222 }); g.cyl(.05, .05, 1.2, 6, { at: [s * 1.05, -3, .4], color: 0x222222 }); g.box(.04, .5, 1.7, { at: [s * 1.49, -1.5, 0], color: 0xffd21f, glow: 1 }); }
    const h = this.heliM = new THREE.Group(), b = new THREE.Mesh(g.build(), vm); b.castShadow = true; const rg = new Geo(); for (const s of [1, -1]) for (const z of [2.6, -2.6]) { rg.add(new THREE.TorusGeometry(1.5, .07, 8, 30), { at: [s * 3.1, .1, z], rot: [1.57, 0, 0], color: 0x2a2d32 }); g.box; } h.add(b, new THREE.Mesh(rg.build(), vm)); this.rotors = []; const bl = new Geo(); bl.box(2.8, .04, .22, { color: 0x111111 }); bl.box(.22, .04, 2.8, { color: 0x111111 }); const BG = bl.build(); for (const s of [1, -1]) for (const z of [2.6, -2.6]) { const r = new THREE.Mesh(BG, vm); r.position.set(s * 3.1, .12, z); h.add(r); this.rotors.push(r); } this.scene.add(h); this.hs = { s: 120, d: 0, h: 30 };
    const sg = new Geo(), K = { color: 0x6d7f8c, rough: .35 }; sg.add(new THREE.SphereGeometry(1, 20, 14), { scale: [.55, .6, 1.9], ...K }); sg.add(new THREE.SphereGeometry(1, 16, 10), { at: [0, -.16, .1], scale: [.46, .5, 1.7], color: 0xe8eef2, rough: .4 }); sg.cyl(0, .4, .9, 4, { at: [0, .75, -.1], rot: [-.4, 0, 0], scale: [.25, 1, 1], ...K }); sg.cyl(0, .5, 1.2, 4, { at: [0, .35, -2.1], rot: [-.8, 0, 0], scale: [.2, 1, 1], ...K }); sg.cyl(0, .4, .8, 4, { at: [0, -.3, -2], rot: [-2.3, 0, 0], scale: [.2, 1, 1], ...K }); for (const s of [1, -1]) { sg.cyl(0, .35, 1.1, 4, { at: [s * .75, -.25, .3], rot: [0, 0, -s * 1.9], scale: [1, 1, .3], ...K }); sg.add(new THREE.SphereGeometry(.08, 8, 6), { at: [s * .42, .14, 1.25], color: 0x050505 }); } sg.box(.62, .05, .35, { at: [0, -.3, 1.45], color: 0xffffff }); const SG = sg.build(); this.sharks = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(SG, vm); m.visible = false; this.scene.add(m); return m; });
    const N = 900, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(1500); p.set([v.x, v.y, v.z], i * 3); } const st = new THREE.BufferGeometry(); st.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.stars3 = new THREE.Points(st, new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); this.stars3.frustumCulled = false; this.stars3.visible = false; this.scene.add(this.stars3);
  },
  predict(c, H) { const g = this.gravity(c), u = c.vh * c.vh - 2 * g * (H - c.h); return u > 0 ? (c.vh + Math.sqrt(u)) / g : c.wing > 0 && c.h > H ? 1 : -1; }, // seconds until a jump comes back down to height H
  // the blimp is solid: hit the top half and it bounces you onto its back, hit the belly and it shakes out some cash
  bumpBlimp(c) {
    const b = this.world.blimp; if (!b || this.rider || !c.air || (c.aimB && c.h > DECK - 3) || c.meteor || c.wreck || c.bumpT > this.time) return; const p = this.bq = (this.bq || new THREE.Vector3()).copy(c.wpos); p.y += c.h + .6; b.updateMatrixWorld(); b.worldToLocal(p); if ((p.x / 24.6) ** 2 + (p.y / 7.1) ** 2 + (p.z / 7.4) ** 2 > 1) return;
    c.bumpT = this.time + 2.5; c.tr = 0; this.shake = .8; Snd.play('crash', .6); Snd.tone(90, 260, .5, .7, 'sine'); this.rain(c.wpos.clone().setY(c.wpos.y + c.h), 50);
    if (p.y > -.5) { c.vh = Math.sqrt(2 * GRAV * Math.max(1, DECK + 1.5 - c.h)); c.wing = 0; c.homing = 0; c.from = { lake: 1 }; this.catchAt = c.s + c.v * this.predict(c, DECK); this.catchD = c.d; this.catchT = 4; this.award('stunt', 'Blimp bounce', 2000); UI.msg('Boing! Up you go', 1); }
    else { c.vh = Math.min(c.vh, -5); c.v *= .85; this.award('cash', 'Shook the blimp', 2500); UI.msg('You hit its belly! Go faster to land on top', 1); }
  },
  popBalloon(b) { b.gone = 15; b.m.visible = false; const p = b.m.position.clone(); Snd.noise(4000, 500, .18, .9); for (let i = 0; i < 70; i++) this.fx.p(1, p, { x: this.P.vel.x * .4 + (Math.random() - .5) * 26, y: (Math.random() - .3) * 18, z: this.P.vel.z * .4 + (Math.random() - .5) * 26 }, 1.4, .5, .3, [[3, .5, .6], [.5, 1.4, 3.4], [3.2, 2.2, .4], [.6, 3, 1]][i % 4], 1, 9, .5); this.award('cash', 'Balloon popped', 1000); },
  hopTo(c, b) { // how fast you must go up now to come down on this balloon, at the speed you have. Null if you cannot: too close, too far, or you would hit it from below
    const T = lapGap(b.s, c.s) * (1 + TRK.k(c.s) * c.d * .92) / Math.max(1, c.v * Math.cos(c.psi)), g = this.gravity(c); if (b.gone > 0 || T < .1 || T > 2.6) return null; const up = (b.top - c.h) / T + g * T / 2; return up < g * T - .3 && up < 34 && up > -30 ? { T, up } : null;
  },
  hopStep(dt) { // the balloons hang still. A jump or a bounce is as strong as it takes to come down at the next one. Left and right is up to you
    for (const P of this.players) this.as(P, () => this.bumpBlimp(P));
    for (const b of this.balls) {
      if (b.gone > 0) { b.gone = Math.max(.01, b.gone - dt); if (b.gone < .02 && !this.players.some(p => { const g = lapGap(b.s, p.s); return g > -200 && g < 900; })) b.gone = 0; } b.m.visible = !(b.gone > 0); // a new one only when nobody is looking
      b.sq = damp(b.sq, 1, 6, dt); const p = TRK.pos(b.s, b.d, 0, b.m.position); p.y += b.top - 3.1 * b.k * b.sq + Math.sin(this.time * .8 + b.i) * .15; b.m.scale.set(2 - b.sq, b.sq, 2 - b.sq).multiplyScalar(b.k);
    }
    for (const P of this.players) {
      if (!P.wreck && !P.ride && !P.space) for (const b of this.balls) { // into the side of one, or into its basket: it pops
        const top = P.h + 1.3 * (P.big || 1); if (b.gone > 0 || Math.abs(lapGap(P.s, b.s)) > 3.1 * b.k + 1 || P.h > b.top - 3 * b.k || top < b.top - 8.2 * b.k || Math.abs(P.d - b.d) > (top > b.top - 5.8 * b.k ? 3.1 * b.k + .8 : 1.4)) continue; this.as(P, () => this.popBalloon(b)); }
      if (!P.air || P.wreck) { P.hopI = -1; P.aimB = 0; continue; }
      if (P.from && P.from === RAMPS[0] && P.airT < .05 && !P.hopped && this.balls.length) { P.hopped = 1; if (P.v >= 89) { const b = this.balls.find(b => { const q = this.hopTo(P, b); return q && Math.abs(q.up - P.vh) < 8.5; }); if (b) { P.hopI = b.i; P.vh = this.hopTo(P, b).up; } } else this.as(P, () => UI.msg('Hit that ramp at 200 mph to reach the balloons')); }
      if (P.airT > .3) P.hopped = 0; if (P.wing > 0 && !P.from?.lake && TRACK === 'oval' && !this.catchT && Math.abs(lapGap(P.s, 2200)) < 80 && P.d < -34 && P.h > DECK - 6) { P.from = { lake: 1 }; if (P.h < DECK) P.vh = 7; } /* glide up to the blimp from anywhere */ if (P.wing > 0 && P.from?.lake && P.vh < 0 && P.h > DECK - 3 && !this.rider && this.world.blimp) { this.catchAt = clamp(P.s + P.v * .25, 2140, 2480); this.catchD = P.d; this.catchT = 2; }
      const to = this.balls[P.hopI] || (P.aimB && this.catchAt && !this.rider ? BLIMP : null); if (to && !(P.wing > 0) && !P.meteor && !P.homing) { const q = this.hopTo(P, to); if (q && q.T > .25) P.vh += clamp(q.up - P.vh, -9 * dt, 9 * dt); } // nitro or wind on the way changes the arc a little
      for (const b of this.balls) if (!(b.gone > 0) && P.vh < 0 && !P.meteor && Math.abs(lapGap(P.s, b.s)) < 3.1 * b.k + 2 && Math.abs(P.d - b.d) < (b.i ? 3.6 - b.i * .25 : 3.2) && P.h < b.top + .4 && P.h > b.top - 3 * b.k) this.as(P, () => {
        b.sq = .45; Snd.tone(180, 620, .28, .5, 'sine'); this.shake = .3; P.balls = b.i ? (P.balls || 0) + 1 : 1; P.h = b.top; this.award('stunt', `Balloon ${b.i + 1}`, 1000 * (b.i + 1)); P.tr = 0; this.secret('balloon', 1); const n = this.balls[b.i + 1], q = n && this.hopTo(P, n); if (n) { P.vh = q ? q.up : 20; P.hopI = q ? n.i : -1; if (q) UI.msg(n.d > b.d ? 'Steer right to the next one!' : 'Steer left to the next one!'); } else { P.vh = 34; P.hopI = -1; if (P.balls >= 5) { this.rain(P.wpos.clone().setY(P.wpos.y + P.h), 140); this.secret('trail'); } } P.from = null; });
    }
    // helicopter
    const H = this.hs, R = this.players.find(p => p.heli), F = !R && this.players.find(p => p.air && !(p.reel > 0) && p.guest === 'taxi' && !p.wreck && !p.meteor && !(p.homing || p.drop) && !(p.hopI >= 0) && this.predict(p, COPTER) > 0 && p.h > 6 && this.time > (this.heliT || 0) && !(TRACK === 'oval' && TRK.wrap(p.s) > 1700 && TRK.wrap(p.s) < 2600)); let t = null;
    if (F) { t = this.predict(F, COPTER); const k = F.wing > 0 ? .2 : t; H.s = damp(H.s, H.s + lapGap(F.s + F.v * k, H.s), 6.5, dt); H.lane = H.lane ?? clamp(F.d + (Math.random() < .5 ? -1 : 1) * 4.5, -9, 9); H.d = damp(H.d, H.lane, 6.5, dt); H.h = damp(H.h, COPTER, 5, dt); if (F.vh < 0 && F.h < COPTER + 1.4 && F.h > COPTER - 3 && Math.abs(lapGap(F.s, H.s)) < 16 && Math.abs(F.d - H.d) < 3.5) this.as(F, () => { this.freeP(F); F.air = 0; F.wing = 0; F.heli = { t: 0 }; F.charged = F.charged || 0; this.shake = .6; Snd.play('crash', .5); UI.msg('Air taxi! Next stop: the leader', 1); this.award('stunt', 'Helicopter landing', 4000); this.secret('copter', 1); }); }
    else if (!R && !this.players.some(p => p.reel > 0)) { const P = this.players[0]; H.s += lapGap(P.s + 320, H.s) * Math.min(1, dt * .5) + P.v * dt * .9; H.d = damp(H.d, -95, .6, dt); H.h = damp(H.h, 75, .6, dt); H.lane = null; }
    const m = this.heliM, p = TRK.pos(H.s, H.d, 0, m.position); p.y += H.h; m.rotation.set(0, Math.PI - TRK.head(H.s) * 0, 0); m.quaternion.setFromRotationMatrix(TRK.basis(H.s, 0, this.M)); m.rotateY(Math.PI); m.rotateX(.08); for (const r of this.rotors) r.rotation.y += dt * 38;
    // the lift, which only appears once the vault is open
    if (this.pad) { const v = this.bars.find(q => q.k === 'vault'); this.pad.visible = v.t > 0; if (this.pad.visible) for (const P of this.players) if (!P.air && !P.wreck && !P.roof && !P.lift && Math.abs(lapGap(P.s, 3330)) < 5 && Math.abs(P.d - 3) < 2.4 + P.wid / 2) this.as(P, () => { if (P.v < 80.5) { UI.msg('The lift needs 180 mph!'); return; } P.lift = { t: 0, s: P.s, d: P.d }; P.drift = 0; Snd.play('nitro'); Snd.tone(120, 900, 1.2, .5, 'sawtooth'); this.shake = .8; this.secret('lift'); }); }
  },
  liftStep(c, dt) { const L = c.lift; L.t += dt; const k = Math.min(1, L.t / 1.35); c.v = Math.max(c.v, 99); c.s += c.v * dt; c.d = lerp(L.d, ROOF.d, smooth(0, 1, k)); c.psi = c.ax = c.yaw = c.slip = 0; c.vh = (1 - k) * 34; const y = ROOF.y - TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()).y; c.h = y * Math.sin(k * 1.571) + 9 * Math.sin(k * Math.PI); this.fx.sparks(c.wpos.clone().setY(c.wpos.y + c.h), c.vel, 3, 8); if (k >= 1) { c.lift = null; c.roof = 1; c.roofT = 0; c.roofUp = Math.max(0, c.h - y); this.big('ROOF RUN!'); } },
  heliStep(c, dt, inp) {
    const S = c.heli, H = this.hs; S.t += dt; const L = this.cars.filter(o => o !== c && !o.npc && !o.wreck).sort((a, b) => b.prog - a.prog)[0], g = L ? this.gap(L, c) : 1e9, go = L && L.prog > c.prog; c.v = damp(c.v, go && g > 0 && g < 60 ? L.v + g * .7 : 150, 2, dt); c.s += c.v * dt; c.steer = damp(c.steer, inp.steer, 8, dt); H.d = damp(H.d, go && g > -20 && g < 160 ? L.d : 0, 1.6, dt) + c.steer * 5 * dt; H.s = c.s; H.h = damp(H.h, 24, 1, dt); c.d = H.d; c.h = H.h + .1; c.psi = c.ax = c.yaw = c.slip = c.vh = 0;
    if (S.t - (S.c || 0) > 1) { S.c = S.t; this.award('cash', 'Live on TV', 500, false); } if ((go && Math.abs(g) < 5 && S.t > 1.5) || S.t > 11 || (!go && S.t > 5)) { c.heli = null; this.heliT = 1e9; c.air = 1; c.airT = 0; c.vh = 2; c.homing = 0; if (L) c.v = Math.min(c.v, Math.max(L.v, 60) + 4); UI.msg(go ? 'Land on the leader!' : 'Thanks for riding!', 1); Snd.play('nitro'); }
  },

  // ---- once per step ----
  comboStep(dt) {
    this.hopStep(dt); this.unfog = Math.max(0, (this.unfog || 0) - dt); this.dark = Math.max(0, (this.dark || 0) - dt);
    if (this.rage > 0 && this.hauler) { const t = this.hauler; this.rage -= dt; t.pace = 100; t.st.top = 104; t.st.acc = 3; for (const o of this.cars) { const g = this.gap(o, t); if (o === t || o.me || o.wreck || Math.abs(o.d - t.d) > 3.6 || g > 7 || g < -30) continue; this.hurt(o, 9999, this.rageBy, 0, 'truck'); } if (this.rage <= 0) { t.pace = 50; t.st.top = 70; t.st.acc = 1; } }
    for (const f of this.fishes || []) if (f.t > 0) { f.t -= dt; f.v.y -= 16 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += f.w * dt; f.m.rotation.z += f.w * .6 * dt; if (f.t <= 0 || (f.v.y < 0 && f.m.position.y < -3)) { f.t = 0; f.m.visible = false; } }
    const q = this.fields.find(q => q.shark); this.sharks.forEach((m, i) => { m.visible = !!q; if (!q) return; const a = this.time * 4.5 + i * .7, r = 4 + (i % 3) * 2.2, y = 2.5 + i * 1.7, p = TRK.pos(q.s, q.d, 0, m.position); p.x += Math.cos(a) * r; p.z += Math.sin(a) * r; p.y += y; m.rotation.set(Math.sin(this.time * 9 + i) * .3, -a, .3); });
    this.each(P => {
      if (P.wreck) { P.slowT = P.lineT = 0; P.space = P.heli = P.lift = null; P.meteor = P.floaty = 0; return; } P.floaty = P.air ? Math.max(0, (P.floaty || 0) - dt) : 0;
      if (P.meteor && P.air) for (let i = 0; i < 4; i++) { const p = P.wpos.clone(); p.y += P.h + 1; p.x += (Math.random() - .5) * 3; p.z += (Math.random() - .5) * 3; this.fx.p(1, p, { x: P.vel.x * .8, y: 6, z: P.vel.z * .8 }, .5, 2.4, .6, i % 2 ? [4, 1.4, .2] : [4, 2.6, .5], .9); }
      if (P.id === 'ufo' && Math.random() < .6) this.fx.p(1, P.wpos.clone().setY(P.wpos.y + P.h + .3), { x: P.vel.x * .92, y: -1, z: P.vel.z * .92 }, .2, 1.2, .3, [.4, 3, 1.8], .5);
      const lap = Math.floor(P.s / TRK.LEN), was = P.lapS; P.lapS = lap; if (was != null && lap > was && lap > 0) { if (P.onr?.haul) this.secret('valet'); if (P.air && P.h > 1) this.secret('flyby'); if (P.drift) this.secret('slide'); }
      if (P.v >= SONIC_V && !P.ride && !P.space && !P.heli && P.h < 60 && (P.skims || this.onLake(P))) this.secret('sound', 1); /* also when the boom itself came just before the water */
      const slow = P.v < 11.2 && !P.out && this.time > 5 && !P.air; P.slowT = slow ? (P.slowT || 0) + dt : 0; if (P.slowT > 6) { P.slowT = -1e3; this.secret('sunday'); } P.lineT = P.v < 2 && atLine(P.s) < 9 && this.time > 5 ? (P.lineT || 0) + dt : 0; if (P.lineT > 3) { P.lineT = -1e3; this.secret('parked'); }
      P.rallyT = P.drift && DIRT.on(P.s, P.d) && P.d < -18 ? (P.rallyT || 0) + dt : 0; if (P.rallyT > 1.5) { P.rallyT = -1e3; this.secret('rally'); }
      for (const q of this.fields) if (q.k === 'hole' && !q.used && q.by === P && Math.abs(lapGap(P.s, q.s)) < 5 && Math.abs(P.d - q.d) < 5 && P.h < 6) { q.used = 1; this.flash = 1; this.shake = 1; P.s += 400; P.inv = 1.2; P.v = Math.max(P.v, 90); this.camPos = null; Snd.tone(900, 40, .9, .8, 'sine'); this.secret('worm'); }
      if (this.play && !P.sp && !P.out) { this.playT = (this.playT || 0) + dt; if (this.playT > 1.2) { this.playT = 0; P.sp = Save.opt.playSp && this.crateIds().includes(Save.opt.playSp) ? Save.opt.playSp : 'rocket'; } }
      if (P.lap === LAPS && P.last == null && this.rank) P.last = this.rank.indexOf(P);
    });
  },
  fire(c, w, back) { // guns pop balloons when no car is in the way
    baseFire.call(this, c, w, back); if (!c.me || back || !['pistol', 'mg', 'tesla', 'frost'].includes(w.id) || this.target(c, back, w.range) || this.propAhead(c, back, w.range)) return;
    const b = this.balls.filter(b => b.m.visible && b.top - c.h < 14).map(b => [lapGap(b.s, c.s), b]).filter(([g, b]) => g > 6 && g < Math.min(170, this.T.sight || 170) && Math.abs(b.d - c.d) < 7).sort((a, b) => a[0] - b[0])[0]; if (b) { this.fx.tracer(this.muzzle(c), b[1].m.position, 0xffc880, c.vel); this.as(c, () => this.popBalloon(b[1])); }
  },
  mover(c, dt, inp) { if (c.space) this.spaceStep(c, dt, inp); else if (c.heli) this.heliStep(c, dt, inp); else this.liftStep(c, dt, inp); },
  riding(c, dt, inp) { const R = c.ride, t = R.t; baseRide.call(this, c, dt, inp); if (R.slow && c.ride) { c.s -= c.v * dt * .5; R.t = t + dt * .5; this.blimpSpot(c.s, c.d - (R.roof ? 0 : R.x || 0), c.h, 0); } },
  killed(c, by, kind) {
    baseKilled.call(this, c, by, kind); if (c.cop && kind == null) return; const gun = ['gun', 'zap', 'blast'].includes(kind); this.kt = (this.kt || []).filter(t => this.time - t < 3); this.kt.push(this.time); if (this.kt.length >= 3) this.secret('hat');
    if (gun && by.fired && this.time - by.fired < 3.5) { if (by.ride) this.secret('gunship'); else if (by.air && by.h > 1) this.secret('skeet'); else if (by.inPit) this.secret('pitkill'); if (by.firedBack) this.secret('eyes'); }
  },
  payday(place) { const P = this.P; if (P.inPit && !this.play) this.secret('drive'); if (place === 0 && P.last >= 7 && !this.play) this.secret('comeback'); return this.play ? [] : basePaying.call(this, place); },
  feat(id) { if (!this.play) baseFeat.call(this, id); }, // legends only count in real races
  snap() { return this.play ? null : baseSnap.call(this); },
  finish() { if (!this.play) return baseFinish.call(this); const r = Save.races, w = Save.wins, b = Save.best, R = Save.race; baseFinish.call(this); Save.races = r; Save.wins = w; Save.best = b; Save.race = R; save(); },
  resetCombos(old) { for (const b of this.balls) b.gone = 0; this.seenS = {}; this.found = []; this.kt = []; this.rage = this.unfog = this.dark = this.heliT = 0; this.broke = {}; for (const m of this.sharks) m.visible = false; for (const f of this.fishes || []) { f.t = 0; f.m.visible = false; } this.hs.s = this.P.s + 200; for (const p of this.players) { if (!fitsRoad(p.sp)) p.sp = null; if (!fitsRoad(p.sp2)) p.sp2 = null; } if (this.play) this.P.sp = this.crateIds().includes(Save.opt.playSp) ? Save.opt.playSp : 'rocket'; else if (!old && secretCount() >= 8) for (const p of this.players) if (!p.sp) { const L = this.crateIds(); p.sp = L[Math.random() * L.length | 0]; } else if (secretCount() >= 16) { const L = this.crateIds(); p.sp2 = L[Math.random() * L.length | 0]; } },
  weatherView(dt) { baseWave.call(this, dt); const k = clamp((this.P.h - 70) / 260, 0, 1), T = this.T, s = this.scene, e = this.dark > 0 ? .75 * Math.min(1, this.dark) : 0, dim = 1 - Math.max(k * .97, e); s.backgroundIntensity = dim; if (this.unfog > 0) s.fog.density = T.fd * lerp(1, .15, Math.min(1, this.unfog)); if (k > 0) s.fog.density = (T.fd || .0004) * (1 - k * .9); else if (T !== TIMES.fog) s.fog.density = T.fd || (T === TIMES.sunset ? .0005 : .00036); this.stars3.visible = k > .15 || e > .3; if (this.stars3.visible) { this.stars3.position.copy(this.camera.position); this.stars3.material.opacity = Math.max(k, e); } if (k > .3) this.wx.visible = false; else this.wx.visible = !!T.wx; },
});

// ---- the Secrets page ----
const secretsPage = () => {
  const n = secretCount(), S = SPECIALS.filter(q => !shutQ(q) && fitsRoad(q.id, Save.opt.track)), sp = Save.opt.playSp && S.some(q => q.id === Save.opt.playSp) ? Save.opt.playSp : 'rocket', next = MILES.find(m => m.n > n);
  return `<section class="secrets"><div class="lead">${goals('secrets')}<h1>Secrets</h1><p>${n} of ${SECRETS.length} found. Try the wrong thing in the right place: on the blimp, over the lake, in the pits, at the finish line, in bad weather. Each secret pays the first time, and a tenth of that in later races.${next ? ` ${next.n - n} more for ${next.name}.` : ''}</p>
  <h2>Playground</h2><p>A race with no prize money and endless specials. Pick one here, press <kbd>X</kbd> to use it and <kbd>Y</kbd> to switch. What you discover here is written down, but it only counts once you do it in a real race.</p><div class="chips" role="group" aria-label="Special">${S.map(q => `<button data-do="playsp" data-v="${q.id}" aria-pressed="${q.id === sp}">${q.name}</button>`).join('')}</div><div class="btns"><button class="go" data-do="play">Open the playground</button><button data-do="load" data-v="${sp}" ${Save.rocket ? 'disabled' : ''}>${Save.rocket ? `${SPECIALS.find(q => q.id === loaded()).name} loaded for your next race${fitsRoad(loaded(), '') ? '' : ` on the ${ROADLIST.find(r => !fitsRoad(loaded(), '') && fitsRoad(loaded(), r.id)).name}`}` : `Load it for a real race: ${cash(LOAD_COST)}`}</button></div>
  <h2>Rewards</h2><ul class="miles">${MILES.map(m => `<li class="${n >= m.n ? 'done' : ''}"><b>${m.n}</b><span><strong>${m.name}.</strong> ${m.text}</span></li>`).join('')}</ul></div>
  <ol>${SECRETS.map(q => { const f = Save.secrets[q.id], t = Save.told[q.id]; return `<li class="${f ? 'done' : ''}"><h2>${f ? q.name : '? ? ?'}</h2><b>${f ? 'Found' : cash(q.pay)}</b><p>${f || t ? q.how : q.hint}</p>${f || t ? '' : `<button data-do="tell" data-v="${q.id}">Tell me for ${cash(HINT_COST)}</button>`}</li>`; }).join('')}</ol></section>`;
};
const loaded = () => Save.rocket === 1 ? 'rocket' : Save.rocket;
const hintLine = () => { const L = SECRETS.filter(q => !Save.secrets[q.id]); return L.length ? `<p class="hint"><b>Secret to find:</b> ${L[Math.random() * L.length | 0].hint}</p>` : ''; };
const goals = now => `<div class="chips" role="group">${[['secrets', 'Secrets'], ['legends', 'Legends']].map(([k, n]) => `<button data-do="tab" data-v="${k}" aria-pressed="${k === now}">${n}</button>`).join('')}</div>`;
