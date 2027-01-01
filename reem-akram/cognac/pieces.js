// Furniture you can touch in the first image of a room. box = where it sits (0..1), lum = its brightness, finishes = name and colour, m = its 3D model.
export const FURN={
 majlis:[
  {"name":"Emerald sofa","kind":"Sofa","type":"fabric","base":"#14694e","box":[0.1098,0.5804,0.8869,0.7515],"lum":0.0277,"finishes":[["As designed","#14694e"],["Burgundy","#6e1426"],["Midnight","#1c2b57"],["Sand","#c9ab84"]],"m":["velvet",0]},
  {"name":"Barrel chair","kind":"Armchair","type":"fabric","base":"#d9bd9c","box":[0.4413,0.598,0.5686,0.8099],"lum":0.1754,"finishes":[["As designed","#d9bd9c"],["Emerald","#17765a"],["Terracotta","#b2583a"],["Ivory","#efe6d6"]],"m":["velvet",1]},
  {"name":"Crystal chandelier","kind":"Lighting","type":"metal","base":"#d8ae62","box":[0.4687,0.1754,0.528,0.4079],"lum":0.9145,"finishes":[["As designed","#d8ae62"],["Silver","#d5d9de"],["Rose gold","#dc9a86"],["Smoked","#5a5148"]],"m":["velvet",2]}],
 choc:[
  {"name":"Chocolate fountain","kind":"Centrepiece","type":"gloss","base":"#3a1c10","box":[0.3228,0.2661,0.7088,0.8158],"lum":0.0088,"finishes":[["As designed","#3a1c10"],["Milk","#8a5230"],["White","#eadcc0"],["Ruby","#b5475e"]],"m":["chocolate",0]},
  {"name":"Macaron seat","kind":"Seat","type":"fabric","base":"#8a7a4c","box":[0.692,0.7105,0.8598,0.8582],"lum":0.1582,"finishes":[["As designed","#8a7a4c"],["Raspberry","#c2405f"],["Pistachio","#93b06a"],["Lavender","#9a86c4"]],"m":["chocolate",1]},
  {"name":"Marshmallow pouf","kind":"Pouf","type":"fabric","base":"#dfd8c8","box":[0.5183,0.7997,0.7177,0.924],"lum":0.2439,"finishes":[["As designed","#dfd8c8"],["Rose","#e6a3b0"],["Mint","#a4d3c0"],["Caramel","#c58a4a"]],"m":["chocolate",2]}],
 ebram:[
  {"name":"Welcome counter","kind":"Reception desk","type":"metal","base":"#9c8156","box":[0.2973,0.5716,0.7121,0.7851],"lum":0.1559,"finishes":[["As designed","#9c8156"],["Copper","#b8694a"],["Graphite","#3b3f45"],["Teal","#1e6b6d"]],"m":["brass",0]},
  {"name":"Halo canopy","kind":"Lighting","type":"metal","base":"#8d7347","box":[0.3669,0.3377,0.6455,0.4518],"lum":0.0589,"finishes":[["As designed","#8d7347"],["Copper","#b8694a"],["White","#e6e6e4"],["Teal","#1e6b6d"]],"m":["brass",1]},
  {"name":"Brass rain","kind":"Lighting","type":"metal","base":"#8d744d","box":[0.737,0.1184,0.8649,0.3874],"lum":0.1599,"finishes":[["As designed","#8d744d"],["Silver","#c9cdd2"],["Black","#26262a"],["Yellow","#d9a51c"]],"m":["brass",2]}],
 azian:[
  {"name":"Loop table","kind":"Coffee table","type":"metal","base":"#7d6552","box":[0.2705,0.6901,0.6842,0.905],"lum":0.0618,"finishes":[["As designed","#7d6552"],["Brass","#c79a4b"],["Black","#25221f"],["Pearl","#cfc8bd"]],"m":["walnut",0]},
  {"name":"Lounge sofa","kind":"Sofa","type":"fabric","base":"#8a786b","box":[0,0.6096,0.9985,0.9985],"lum":0.094,"finishes":[["As designed","#8a786b"],["Olive","#6d6f43"],["Rust","#a4522f"],["Night blue","#33456b"]],"m":["walnut",1]},
  {"name":"Cross light","kind":"Lighting","type":"metal","base":"#8f7a69","box":[0.2515,0.0906,0.7208,0.288],"lum":0.2086,"finishes":[["As designed","#8f7a69"],["Brass","#c79a4b"],["Black","#26231f"],["White","#e9e6e0"]],"m":["walnut",2]}],
 fiori:[
  {"name":"Wave sofa","kind":"Banquette","type":"fabric","base":"#1c5650","box":[0.0029,0.6466,0.7236,0.9319],"lum":0.0324,"finishes":[["As designed","#1c5650"],["Blush","#d08f86"],["Mustard","#c99224"],["Aubergine","#5a2a4c"]],"m":["terrazzo",0]},
  {"name":"Petal chair","kind":"Dining chair","type":"fabric","base":"#c99a4e","box":[0.8301,0.6545,0.9238,0.8288],"lum":0.1218,"finishes":[["As designed","#c99a4e"],["Green","#1f6a5d"],["Blush","#d9a096"],["Ink","#2b3140"]],"m":["terrazzo",1]},
  {"name":"Golden tree","kind":"Centrepiece","type":"metal","base":"#cfa868","box":[0.125,0.0174,0.6953,0.691],"lum":0.6721,"finishes":[["As designed","#cfa868"],["Copper","#c07650"],["White","#eeeae2"],["Green","#3d7a66"]],"m":["terrazzo",2]}],
 curve:[
  {"name":"Curve chaise","kind":"Sofa","type":"fabric","base":"#e6dfd6","box":[0.232,0.6155,0.4215,0.8129],"lum":0.2726,"finishes":[["As designed","#e6dfd6"],["Sage","#8b9c7d"],["Rust","#a65634"],["Charcoal","#4a4644"]],"m":["plaster",0]},
  {"name":"Cloud chair","kind":"Armchair","type":"fabric","base":"#ddd2c6","box":[0.4294,0.6564,0.5686,0.8436],"lum":0.175,"finishes":[["As designed","#ddd2c6"],["Forest","#2e5748"],["Rust","#a65634"],["Dusty pink","#cf9f95"]],"m":["plaster",1]},
  {"name":"Welcome desk","kind":"Reception desk","type":"stone","base":"#e9e2d8","box":[0.85,0.5409,0.999,0.8012],"lum":0.2219,"finishes":[["As designed","#e9e2d8"],["Forest","#2c5145"],["Terracotta","#b5694a"],["Stone","#9b9389"]],"m":["plaster",2]}],
 diner:[
  {"name":"Diner booth","kind":"Banquette","type":"gloss","base":"#3fb9c4","box":[0.0877,0.5219,0.8406,0.693],"lum":0.4746,"finishes":[["As designed","#3fb9c4"],["Hot pink","#e23d86"],["Yellow","#eac31a"],["Lilac","#a58ad8"]],"m":["mirror",0]},
  {"name":"Mirror ball","kind":"Lighting","type":"mirror","base":"#bfe3ea","box":[0.2734,0.3494,0.9415,0.4591],"lum":0.4475,"finishes":[["As designed","#bfe3ea"],["Gold","#f1c565"],["Pink","#f59ac0"],["Violet","#a98cf0"]],"m":["mirror",1]},
  {"name":"Play tunnel","kind":"Play","type":"gloss","base":"#ec4f83","box":[0.6418,0.845,0.7354,0.9985],"lum":0.3177,"finishes":[["As designed","#ec4f83"],["Turquoise","#2fb3bf"],["Yellow","#efc81a"],["Orange","#ee7a2c"]],"m":["mirror",2]}],
 blush:[
  {"name":"Drum table","kind":"Coffee table","type":"gloss","base":"#a08258","box":[0.2565,0.4927,0.476,0.6462],"lum":0.3276,"finishes":[["As designed","#a08258"],["Sage","#8d9c7c"],["Terracotta","#b5624a"],["Black","#2b2624"]],"m":["blush",0]},
  {"name":"Reception armchair","kind":"Armchair","type":"fabric","base":"#b3a08a","box":[0.6384,0.3684,0.9004,0.5614],"lum":0.2623,"finishes":[["As designed","#b3a08a"],["Emerald","#1f6a55"],["Dusty rose","#c98a80"],["Night blue","#31486e"]],"m":["blush",1]},
  {"name":"Woven rug","kind":"Rug","type":"fabric","base":"#bea691","box":[0.0295,0.5219,0.7638,0.9985],"lum":0.3449,"finishes":[["As designed","#bea691"],["Terracotta","#b5674a"],["Olive","#7f8250"],["Ink blue","#3f5676"]],"m":["blush",2]}],
 salon:[
  {"name":"Crown seat","kind":"Round seat","type":"fabric","base":"#5b2a5c","box":[0.4087,0.6915,0.6333,0.8333],"lum":0.0663,"finishes":[["As designed","#5b2a5c"],["Emerald","#17684f"],["Ruby","#961f38"],["Gold","#b98a34"]],"m":["salon",0]},
  {"name":"Pair of sofas","kind":"Sofas","type":"fabric","base":"#54284f","box":[0.1567,0.6725,0.8255,0.75],"lum":0.0292,"finishes":[["As designed","#54284f"],["Emerald","#17684f"],["Ruby","#961f38"],["Ivory","#cfc3b2"]],"m":["salon",1]},
  {"name":"Lilac sofa","kind":"Sofa","type":"fabric","base":"#cf8fd2","box":[0,0.7763,0.2617,0.9942],"lum":0.4276,"finishes":[["As designed","#cf8fd2"],["Sand","#d3b58e"],["Jade","#5fae93"],["Coral","#e07a62"]],"m":["salon",2]}],
 tram:[
  {"name":"Counter stool","kind":"Bar stool","type":"gloss","base":"#7d908e","box":[0.3252,0.655,0.832,0.9984],"lum":0.0589,"finishes":[["As designed","#7d908e"],["Red","#b32f2f"],["Mustard","#d09a26"],["Forest","#2f6349"]],"m":["tram",0]},
  {"name":"Bubble lamp","kind":"Lighting","type":"gloss","base":"#dba493","box":[0.748,0.2508,0.9277,0.4313],"lum":0.3468,"finishes":[["As designed","#dba493"],["Amber","#e2a23c"],["Sea glass","#76b8ae"],["Smoke","#6b6664"]],"m":["tram",1]},
  {"name":"Tram door","kind":"Door","type":"gloss","base":"#14395a","box":[0,0,0.3252,0.9984],"lum":0.0094,"finishes":[["As designed","#14395a"],["Forest","#1c5a43"],["Burgundy","#7a1f30"],["Petrol","#14646b"]],"m":["tram",2]}],
 stands:[
  {"name":"Brand counter","kind":"Counter","type":"gloss","base":"#c79a08","box":[0.6044,0.5585,0.9011,0.8523],"lum":0.0783,"finishes":[["As designed","#c79a08"],["Pink","#d8407c"],["Teal","#1d8a86"],["Ink","#2c2f3d"]],"m":["stands",0]},
  {"name":"Shell chairs","kind":"Chairs","type":"gloss","base":"#e2dbcd","box":[0.3341,0.5322,0.6033,0.769],"lum":0.1321,"finishes":[["As designed","#e2dbcd"],["Yellow","#e0b022"],["Pink","#dd5a8d"],["Teal","#2b8f8b"]],"m":["stands",1]},
  {"name":"Pink curtain","kind":"Curtain","type":"fabric","base":"#d41458","box":[0.389,0.2412,0.489,0.7164],"lum":0.1188,"finishes":[["As designed","#d41458"],["Yellow","#d9a714"],["Teal","#17857f"],["Violet","#6a3fa0"]],"m":["stands",2]}]
};
