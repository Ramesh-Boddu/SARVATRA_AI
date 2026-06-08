export interface ExplorationNode {
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  desc: string;
  image: string;
  facts: string[];
  history: string;
  culture: string;
  landmarks: string[];
  weather: string;
  insights: string;
  category: 'Adventure' | 'Devotional' | 'Nature' | 'Science' | 'Historical';
  typeOfPlace?: string;
  importanceOfPlace?: string;
}

export const EXPLORATION_PRESETS: ExplorationNode[] = [
  // HISTORICAL
  { 
    name: "Great Pyramids", 
    city: "Giza", 
    country: "Egypt", 
    lat: 29.9792, 
    lng: 31.1342, 
    desc: "Harmonic structures aligned with cosmic coordinates and astronomical structures of Orion.",
    image: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Aligned near-perfectly with true magnetic North of Earth.",
      "Built using 2.3 million stone blocks weighing 2.5 to 15 tons each.",
      "Remained the tallest human-made structure for over 3,800 years."
    ],
    history: "Constructed during the fourth dynasty of the Old Kingdom for Pharaoh Khufu (Cheops), the Great Pyramid represents the peak of ancient Egyptian architectural precision, completed circa 2560 BCE.",
    culture: "To the ancient Egyptians, the pyramids were resurrection engines – cosmic jump gates designed to launch the Pharaoh's soul (Ka) into the immortal circumpolar stars of the northern sky.",
    landmarks: ["Great Sphinx of Giza", "Khufu Ship Museum", "Valley Temple", "Solar Boat Pit"],
    weather: "Arid desert climate, 14°C to 41°C, low precipitation, intense solar radiation.",
    insights: "Best experienced at astronomical twilight or early dawn before heat waves distortion and tourist flows peak. Hire a licensed camel driver for high-dune expansive panoramas.",
    category: "Historical"
  },
  { 
    name: "Machu Picchu", 
    city: "Andes Skyline", 
    country: "Peru", 
    lat: -13.1631, 
    lng: -72.5450, 
    desc: "Expansive high-altitude prehistoric sanctuary embedded in the clouds of the Andes.",
    image: "https://images.unsplash.com/photo-1509024644558-2f56ce76c490?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Constructed using dry-stone 'Ashlar' technique with zero mortar; stones fit perfectly.",
      "Designed to withstand extreme mountain earthquakes; stone blocks bounce in place and resettle.",
      "Features an Intihuatana stone, an astronomical clock/calendar aligned with solstice suns."
    ],
    history: "Built around 1450 CE as an estate for the Inca Emperor Pachacuti, then abandoned a century later during the Spanish Conquest. It remained hidden from the outer world until 1911.",
    culture: "An epicenter of agricultural science and cosmic worship, bridging the terrestrial world (Kay Pacha) with the high celestial realms of the Sun God Inti.",
    landmarks: ["Temple of the Sun", "Intihuatana Stone", "Huayna Picchu Peak", "Guardhouse Outlook"],
    weather: "Subtropical Andean highland, 12°C to 25°C, high humidity, frequent mountain fog peaks.",
    insights: "Book Inca Trail permits 6 months in advance. Enter via early morning shifts to capture the spectral fog rising off the cloud forests.",
    category: "Historical"
  },
  { 
    name: "Colosseum", 
    city: "Rome", 
    country: "Italy", 
    lat: 41.8902, 
    lng: 12.4922, 
    desc: "Flavian amphitheater architectural relic, a monument to administrative and concrete engineering.",
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Could hold up to 65,000 spectators and fill or drain entirely within 15 minutes.",
      "Equipped with a retractable majestic awning structure (Velarium) operated by professional sailors.",
      "Constructed primarily of travertine stone blocks, tuff, and volcanic pozzolana concrete."
    ],
    history: "Commissioned by Emperor Vespasian in 72 CE on the drained lake of Nero's Golden House, it was inaugurated in 80 CE with 100 days of grand games.",
    culture: "A physical theatre of Roman imperial statecraft, social order, and engineering mastery, displaying games, naval mock battles, and gladiatorial trials.",
    landmarks: ["Roman Forum", "Palatine Hill", "Arch of Constantine", "Domus Aurea Ruins"],
    weather: "Mediterranean, cool winters (4°C) to warm dry summers (32°C).",
    insights: "Purchase a combined Palatine-Colosseum ticket online. Access the Underground (Hypogeum) chambers via a specialized guide for a view of the wooden elevators.",
    category: "Historical"
  },
  { 
    name: "Petra Ancient City", 
    city: "Ma'an", 
    country: "Jordan", 
    lat: 30.3285, 
    lng: 35.4444, 
    desc: "Rose-red fortress-tomb hand-carved directly out of sandstone cliff-canyons.",
    image: "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Hidden at the end of a winding 1.2-kilometer-long natural desert gorge (The Siq).",
      "The Nabataeans built advanced dams and channels to harvest desert flash-flood waters.",
      "The Monastery, Petra's largest monument, is carved out of the mountain peak itself."
    ],
    history: "Established as the capital of the Nabataean Kingdom around 312 BCE, serving as a wealthy trading crossroads for frankincense, myrrh, and silk before being abandoned after major earthquakes.",
    culture: "A striking fusion of Hellenistic classical column styles combined with ancient Arabian step-tomb desert craftsmanship.",
    landmarks: ["Al-Khazneh (The Treasury)", "The Siq Gorge", "Ad Deir (The Monastery)", "Royal Tombs"],
    weather: "Hot arid desert, cold wind-swept winters (2°C to 13°C), hot summer days (36°C).",
    insights: "Wear high-durability trail shoes; Petra involves massive hiking distances. Take the back-trail up to the High Place of Sacrifice for bird's-eye valley canyon outlooks.",
    category: "Historical"
  },
  { 
    name: "Great Wall", 
    city: "Beijing Frontiers", 
    country: "China", 
    lat: 40.4319, 
    lng: 116.5704, 
    desc: "Vast serpentine stone defense rampart snaking over high mountain ridge crests.",
    image: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Built using glutinous sticky rice mortar to glue the immense brick sections together.",
      "Spans an official total length of over 13,170 miles (21,196 kilometers).",
      "Includes defensive signal towers perched on peaks allowing rapid smoke telegraphic messaging."
    ],
    history: "Constructed over two millennia, starting in the Warring States period, with the most imposing brick fortresses constructed by the Ming Dynasty (1368–1644).",
    culture: "A massive, physical monument to imperial administrative unity, engineering defense scale, and historical limits between sedentary agricultures and nomadic frontiers.",
    landmarks: ["Mutianyu Ridge", "Badaling Gateways", "Simatai Hanging Section", "Gubeikou Ancient Battlegrounds"],
    weather: "Continental monsoon, frozen winters (-12°C with snow) to hot humid summers (30°C).",
    insights: "Avoid high-congestion sections like Badaling. Head to Jiankou or Mutianyu for rugged, overgrown original stonework and spectacular mountain ridge walks.",
    category: "Historical"
  },

  // ADVENTURE
  { 
    name: "Mount Everest", 
    city: "Himalayas", 
    country: "Nepal", 
    lat: 27.9881, 
    lng: 86.9250, 
    desc: "The roof of our planet, a supreme geological spike touching the stratosphere.",
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Rises roughly 4 millimeters every single year due to Indo-Australian plate friction.",
      "The summit sits right in the high-velocity jet stream, with winds over 280 km/h.",
      "Its peak is made of 450-million-year-old marine limestone, once an ancient ocean floor."
    ],
    history: "Formed 50 million years ago when the Indian tectonic plate collided with Eurasia, folding the Earth's crust upwards in the most violent mountain-building event in geological history.",
    culture: "Revered as 'Sagarmatha' (Goddess of the Sky) in Nepal and 'Chomolungma' (Goddess Mother of the World) in Tibet, the peak is considered a sacred dwelling place for protector spirits.",
    landmarks: ["Everest Base Camp", "Khumbu Icefall", "Tengboche Monastery", "Kala Patthar"],
    weather: "Polar icecap, -60°C to -19°C summit avg, extreme winds, thin atmosphere (1/3 sea level oxygen).",
    insights: "Requires intensive high-altitude hypoxic training. Trekkers to Base Camp must respect Sherpa cultural customs and complete progressive acclimatization halts.",
    category: "Adventure"
  },
  { 
    name: "Mount Yasur Volcano", 
    city: "Tanna Island", 
    country: "Vanuatu", 
    lat: -19.5317, 
    lng: 169.4478, 
    desc: "An ultra-active volcano offering thrilling closeups of lava explosions.",
    image: "https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Known as the most accessible active volcano on Earth.",
      "Has been erupting continuously for over 800 years.",
      "Fascinated Captain James Cook in 1774, who was guided by its glowing summit beacon."
    ],
    history: "A classic stratovolcano created by the subduction of the Indo-Australian plate beneath the Pacific plate, generating high-frequency Strombolian eruptions.",
    culture: "Revered locally as a spiritual powerhouse. It is a critical hub for the John Frum cargo cult movement, which regards the caldera as a gate to other realms.",
    landmarks: ["Sulphur Bay", "Ash Plain Dunes", "Port Resolution Marine Bay", "Volcano Post Office"],
    weather: "Humid tropical, 20°C to 30°C, ash fallouts, local steam vents.",
    insights: "Wear long-sleeved tactical clothing to shield against sulfur steam. Stand safely downwind of the rim to avoid sudden lava bomb trajectories.",
    category: "Adventure"
  },
  { 
    name: "Sahara Desert Dunes", 
    city: "Merzouga", 
    country: "Morocco", 
    lat: 31.0978, 
    lng: -3.9912, 
    desc: "Vast crimson ocean of wind-swept sand dunes stretching across frontiers.",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "The Erg Chebbi dunes rise up to 150 meters in height.",
      "The desert sand changes from glowing gold to blood orange depending on the angle of solar rays.",
      "Fossilized beds of prehistoric lakes lie buried beneath the mobile dunes."
    ],
    history: "Formed over millions of years as sub-boreal winds converted prehistoric savannahs into hyper-arid sand networks following the ice-age atmospheric shift.",
    culture: "Nurtured nomadic Berber camel caravans (Amazigh) who commanded trans-Saharan gold and salt routes using stellar triangulation systems.",
    landmarks: ["Erg Chebbi Dunes", "Dayet Srji Flamingo Salt Lake", "Khamlia Gnaoua Village", "Rissani Desert Market"],
    weather: "Hyper-arid, below 10°C at night rising up to 45°C during summer days.",
    insights: "Embark on camels in late afternoon. Climb the crest of the highest sand ridge to spectate at sunset before the dark cold sand sky emerges.",
    category: "Adventure"
  },
  { 
    name: "Angel Falls Rainforest", 
    city: "Canaima", 
    country: "Venezuela", 
    lat: 5.9698, 
    lng: -62.5358, 
    desc: "The world's tallest uninterrupted waterfall, plunges over a sheer flat-topped table mountain.",
    image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "The waterfall drops a staggering 979 meters, with a free fall of 807 meters.",
      "The water atomizes into dense mist before hitting the forest floor.",
      "Plunges from Auyán-tepui, one of the largest ancient table mountains in the Guiana Highlands."
    ],
    history: "Geologically carved into Precambrian sandstones dating back billions of years. Named after Jimmie Angel, an American pilot who crash-landed his monoplane on the tepui in 1937.",
    culture: "Revered by the indigenous Pemón people as 'Kerepakupai Merú' (waterfall of the deepest place) and believed to be inhabited by spiritual masters.",
    landmarks: ["Auyan-Tepui Cliffs", "Churún River Traverse", "Canaima Lagoon", "Orchid Island Outpost"],
    weather: "Humid tropical highland, 18°C to 28°C, heavy rainforest storms.",
    insights: "Accessible only by river boat between June and December when river depths are sufficient. Prepare for a rugged hike through heavy tropical jungle slopes.",
    category: "Adventure"
  },

  // DEVOTIONAL / SPIRITUAL
  { 
    name: "Kedarnath Jyotirlinga", 
    city: "Garhwal Himalayas", 
    country: "India", 
    lat: 30.7352, 
    lng: 79.0669, 
    desc: "Ancient stone temple dedicated to Lord Shiva, framed by massive snow-blocked peaks.",
    image: "https://images.unsplash.com/photo-1626621341515-bbf8a53a911a?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "One of the 12 sacred Jyotirlingas and the highest temple of Shiva globally.",
      "Constructed out of colossal grey stone slabs interlocked without cement using iron dowels.",
      "Survived a catastrophic 2013 flash flood when a massive boulder rolled down and blocked the torrent behind the temple."
    ],
    history: "Constructed in the 8th century CE by philosopher Adi Shankaracharya over a site originally built by the legendary Pandavas of the Mahabharata epoch.",
    culture: "The crown sapphire of Hindu Himalayan pilgrimage (Char Dham), representing absolute release (Moksha) and ascetic transcendence in the lap of snow mountains.",
    landmarks: ["Kedarnath Peak Skyline", "Mandakini River Ghat", "Bhairav Nath Temple Outpost", "Chorabari Glacial Lake"],
    weather: "Alpine mountain, snowy subzero winters, pleasant summer days (5°C to 18°C).",
    insights: "Requires a grueling 16 km steep mountain trek from Gaurikund or a helicopter hop. Maintain standard physical conditioning and check weather advisories before ascent.",
    category: "Devotional"
  },
  { 
    name: "Varanasi Ghats & Ganges", 
    city: "Varanasi", 
    country: "India", 
    lat: 25.3176, 
    lng: 83.0062, 
    desc: "The sacred shoreline of the spiritual capital of India, vibrating with bells and devotion.",
    image: "https://images.unsplash.com/photo-1561361531-99e224e98456?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "One of the oldest continuously inhabited cities on the surface of the earth.",
      "Features more than 84 separate riverfront stone ghats.",
      "The Ganga Aarti ritual is a synchronized fire ceremony executed every sunset."
    ],
    history: "Dating back to the 11th century BCE. Believed by pilgrims to have been founded personally by Lord Shiva, serving as a beacon of Vedic mysticism and Sanskrit learning.",
    culture: "Considered the ultimate threshold for Moksha. The Ganges River is personified as a descending celestial goddess who washes away earthly bindings.",
    landmarks: ["Dashashwamedh Ghat", "Manikarnika Cremation Ground", "Kashi Vishwanath Temple", "Assi Ghat Confluence"],
    weather: "Subtropical, hot summer monsoons (up to 42°C), cool winters (10°C).",
    insights: "Experience the dawn boat ride from Assi Ghat to Manikarnika to capture the classic river reflections and spiritual rituals. Maintain respectful boundaries at the cremation ghats.",
    category: "Devotional"
  },
  { 
    name: "Taktsang (Tiger's Nest)", 
    city: "Paro Valley", 
    country: "Bhutan", 
    lat: 27.4919, 
    lng: 89.3635, 
    desc: "Iconic Buddhist monastery clinging desperately to a sheer 900-meter cliff side.",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Venerated as the place where Guru Rinpoche meditated inside a cave for three years.",
      "According to legend, Guru Rinpoche flew to this cliff from Tibet on the back of a tigress.",
      "Features eight sacred caves connected by high staircases carved into granite."
    ],
    history: "First built around the meditation caves in 1692 by Gyalse Tenzin Rabgye. It has survived multiple structural fires and has been meticulously restored using traditional timber.",
    culture: "The holy sanctum of Vajrayana Buddhism in Bhutan, representing supreme concentration and triumph over negative spirits.",
    landmarks: ["Guru Lhakhang Shrine", "Saga Cave", "Water-Powered Prayer Wheels", "Cliffside Tea House"],
    weather: "Cool mountain valley climate, 5°C to 20°C, rainy monsoons.",
    insights: "Begin the mountain trail hike early in the morning to beat the heat. The path is steep and dusty; poles are highly recommended.",
    category: "Devotional"
  },

  // NATURE
  { 
    name: "Grand Canyon", 
    city: "Arizona", 
    country: "USA", 
    lat: 36.0544, 
    lng: -112.1401, 
    desc: "Deep multi-strata planetary canyon exposing two billion years of continental crust.",
    image: "https://images.unsplash.com/photo-1615551043360-33de8b5f410c?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Exposes almost half of Earth’s entire geological history in its layered canyon walls.",
      "Carved entirely by the persistent, abrasive flow of the Colorado River over 6 million years.",
      "Spans an incredible 277 miles in length and up to 18 miles wide."
    ],
    history: "Geologically carved during the late Cenozoic era. Rocks at the canyon bottom date back nearly 2 billion years, representing raw basement granite of the continent.",
    culture: "Considered a sacred place of emergence (the Sípàapu) by the Hopi tribe and highly revered by the Havasupai, Yavapai, and Navajo nations who dwell along its rims.",
    landmarks: ["Mather Point", "Bright Angel Trail", "Havasu Falls", "Desert View Watchtower"],
    weather: "Semiarid, -10°C to 12°C winter rims, up to 43°C summer canyon floor.",
    insights: "Avoid hiking from the South Rim down to the Colorado River and back in a single day. Stay hydrated and use polar filters for vibrant geological photography.",
    category: "Nature"
  },
  { 
    name: "Plitvice Lakes Reserve", 
    city: "Lika-Senj", 
    country: "Croatia", 
    lat: 44.8654, 
    lng: 15.5820, 
    desc: "A stunning karst valley network of 16 terraced lakes connected by cascades and mossy waterfalls.",
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "The lake colors change dynamically from emerald green to cyan and slate grey.",
      "Formed by natural travertine barriers created by calcium carbonate moss deposits.",
      "Home to rare European brown bears, grey wolves, and elusive Eurasian lynxes."
    ],
    history: "Proclaimed a national park in 1949 and inscribed as one of the very first UNESCO World Heritage sites in 1979 due to its unique travertine barrier geology.",
    culture: "An epitome of pristine European eco-conservation efforts and a major ecological sanctuary for endemic mountain plant species.",
    landmarks: ["Veliki Slap (Great Waterfall)", "Lower Lakes Boardwalk", "Milka Trnina Cascades", "Galovac Lake"],
    weather: "Cool temperate mountain forest, frosty winters (-3°C) to pleasant summers (22°C).",
    insights: "Access tickets online in advance. Explore via Path H to travel downhill alongside the flow of karst waterfalls for spectacular photography angles.",
    category: "Nature"
  },
  { 
    name: "Banff Valley & Lakes", 
    city: "Rocky Mountains", 
    country: "Canada", 
    lat: 51.1784, 
    lng: -115.5708, 
    desc: "Majestic alpine valleys showing glacial turqouise lakes and colossal spruce forests.",
    image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Lake Louise's intense turquoise color is caused by suspension of rock flour ground by glaciers.",
      "Features extensive thermal hot springs tucked inside subterranean limestone chambers.",
      "Crossed by massive wildlife bridges designed to let bears and elks cross highway lanes safely."
    ],
    history: "Canada’s oldest national park, founded in 1885 following the discovery of cave hot springs during continental railway construction works.",
    culture: "A global benchmark of alpine natural preserve engineering and First Nations historical hunting grounds.",
    landmarks: ["Moraine Lake", "Lake Louise Shiplines", "Banff Gondola Peak", "Johnston Canyon Ice Walks"],
    weather: "Subarctic continental, heavy snow winters (-15°C) to short pleasant summers (22°C).",
    insights: "Visit Moraine Lake before 6:00 AM as parking gates close early due to excessive demand. Hire canoe crafts to drift closely over glacial waters.",
    category: "Nature"
  },

  // SCIENCE / TECHNOLOGY
  { 
    name: "Kennedy Space Center", 
    city: "Florida", 
    country: "USA", 
    lat: 28.5729, 
    lng: -80.6490, 
    desc: "Epicenter of human space exploration, planetary launches, and cosmic rocket ports.",
    image: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "The massive Vehicle Assembly Building is so large it can generate its own local rain clouds.",
      "Served as the historic launch site for the Apollo 11 lunar landing mission in 1969.",
      "Actively hosting private commercial astronaut launches heading to the ISS."
    ],
    history: "Established in 1962 by President John F. Kennedy, turning a Florida marsh into the most advanced space launch complex on Earth.",
    culture: "The cradle of modern astrodynamics, representing human technological frontier expansion and multi-planetary drive.",
    landmarks: ["Launch Complex 39A", "Space Shuttle Atlantis Pavilion", "Saturn V Rocket Center", "Astronaut Memorial Base"],
    weather: "Humid subtropical, rainy summer afternoons (up to 33°C), mild pleasant winters (15°C).",
    insights: "Check launch manifests before booking to observe a real orbital heavy rocket rise into the heavens. Take the bus tour to view the massive crawler-transporters.",
    category: "Science"
  },
  { 
    name: "CERN Particle Lab", 
    city: "Geneva", 
    country: "Switzerland", 
    lat: 46.2333, 
    lng: 6.0494, 
    desc: "The largest particle physics laboratory on Earth, mapping subatomic cosmic particles.",
    image: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "The Large Hadron Collider is housed inside a giant circular tunnel 27 kilometers in circumference.",
      "Unlocks particle velocities reaching 99.999% of the speed of light.",
      "The World Wide Web (WWW) was invented right here in 1989 by scientist Tim Berners-Lee."
    ],
    history: "Founded in 1954 by 12 European countries to foster collaborative scientific discovery in the post-WWII reconstruction period.",
    culture: "An international institute of quantum science, bridging global intellectual capital to crack open the fundamental laws of nature.",
    landmarks: ["Globe of Science and Innovation", "LHC Tunnel Shafts", "Synchrocyclotron Chambers", "Science Gateway Portal"],
    weather: "Temperate, cool winters (0°C to 5°C), mild summer days (18°C to 26°C).",
    insights: "Book free educational exhibition tickets online. Visit the Globe to interact with real particle chambers and quantum interactive displays.",
    category: "Science"
  },
  { 
    name: "Atacama Radio Array", 
    city: "Atacama Desert", 
    country: "Chile", 
    lat: -23.0193, 
    lng: -67.7549, 
    desc: "High-altitude astronomical observatory searching the deep dark cosmos.",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    facts: [
      "Sits on the Chajnantor plateau at an altitude of 5,000 meters above sea level.",
      "Consists of 66 high-precision radio telescope dish antennas working in perfect unison.",
      "Capable of peering through heavy clouds of cosmic dust to observe ancient stars forming."
    ],
    history: "Inaugurated in 2013 as an elite astronomical partnership between North America, East Asia, and European Southern Observatory (ESO) nations.",
    culture: "The premier window to deep space, charting star systems, exoplanet atmospheres, and cosmic radiation traces.",
    landmarks: ["Chajnantor High Plateau", "Operations Support Facility", "ALMA Transport Vehicles", "San Pedro Star Camps"],
    weather: "Extreme hyper-arid desert, subzero nights rising to dry warm days, minimal oxygen density.",
    insights: "Requires special high-altitude physical safety clearances. Take an official scientific tour on weekend mornings from the San Pedro hub.",
    category: "Science"
  }
];

// Fuzzy finder matching helper
export function findPresetMatch(query: string): ExplorationNode | null {
  if (!query) return null;
  const q = query.toLowerCase().trim();
  
  // 1. Direct or partial name match
  for (const node of EXPLORATION_PRESETS) {
    if (
      node.name.toLowerCase().includes(q) || 
      node.city.toLowerCase().includes(q) || 
      node.country.toLowerCase().includes(q)
    ) {
      return node;
    }
  }
  return null;
}
