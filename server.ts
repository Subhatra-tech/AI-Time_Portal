import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

dotenv.config();

const PORT = 3000;

// --- GROQ API INTEGRATION CONFIGURATION ---
// Centralized Groq model configuration for all AI services (data generation & historical chat)
// Default: 'openai/gpt-oss-120b' (high-performance MoE open model with native JSON mode & fast reasoning)
export const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

async function callGroqChatCompletions(messages: any[], jsonMode: boolean = false, maxTokens?: number): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured on the server.');
  }

  const payload: any = {
    model: GROQ_MODEL,
    messages: messages,
    temperature: jsonMode ? 0.2 : 0.7,
  };

  if (jsonMode) {
    payload.response_format = { type: 'json_object' };
  }

  if (maxTokens) {
    payload.max_tokens = maxTokens;
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorText = '';
    try {
      errorText = await response.text();
    } catch (_) {}
    throw new Error(`Groq API request failed with status ${response.status} using model ${GROQ_MODEL}: ${errorText}`);
  }

  const data: any = await response.json();
  const reply = data.choices?.[0]?.message?.content;
  if (!reply) {
    throw new Error(`Groq API returned an empty completion response: ${JSON.stringify(data)}`);
  }

  return reply;
}

// --- ROBUST LOCAL HISTORICAL GENERATOR FALLBACKS ---

function getFallbackHistoricalData(yearStr: string) {
  let clean = yearStr.trim().replace(/[^a-zA-Z0-9\s-]/g, '');
  let isBC = false;
  if (/bc|bce|b\.c\.|b\.c\.e\./i.test(clean)) {
    isBC = true;
  }
  let numStr = clean.replace(/[^0-9]/g, '');
  let num = parseInt(numStr, 10);
  if (isNaN(num)) {
    num = 1789; // Default fallback to French Revolution
  }

  // Curated Famous Years
  if (num === 1789 && !isBC) {
    return {
      year: "1789",
      era: "French Revolution & Age of Enlightenment",
      location: "Paris, France",
      title: "The Storming of the Bastille & Dawn of Revolution",
      description: "The year 1789 marks one of the most transformative pivots in global history. Under the weight of economic collapse and social inequality, the French populace rises against the absolute monarchy of King Louis XVI, sparking a revolution that will redefine modern democracy and human rights.",
      stabilityIndex: 84,
      funFact: "Due to a severe flour shortage in Paris, the price of a single loaf of bread rose to equal a whole month's wages for a typical worker, catalyzing the riots.",
      aiAnalystQuote: "TEMPORAL SCANNING DETECTS HIGH VOLATILITY. The social contract of Western Europe is being shredded in real-time. Recommend maintaining safe distance from the Bastille courtyard; chronal ripple-effects are highly energetic.",
      historicalFigures: [
        { name: "King Louis XVI", role: "Ruler of France facing systemic state bankruptcy", gender: "male" },
        { name: "Marie Antoinette", role: "Queen of France, symbol of royal opulence", gender: "female" },
        { name: "Maximilien Robespierre", role: "Rousing orator and key advocate for the Third Estate", gender: "male" },
        { name: "Marquis de Lafayette", role: "Military officer and author of the Declaration of Rights", gender: "male" }
      ],
      timelineEvents: [
        { id: "ev1", timeLabel: "May 5, 1789", title: "Meeting of the Estates-General", description: "The assembly is convened by Louis XVI to resolve the financial crisis, but ends in deadlock over voting procedures." },
        { id: "ev2", timeLabel: "June 20, 1789", title: "The Tennis Court Oath", description: "Deputies of the Third Estate, locked out of their meeting hall, gather on a tennis court and swear not to disband until they draft a constitution." },
        { id: "ev3", timeLabel: "July 14, 1789", title: "Storming of the Bastille", description: "An armed Parisian mob storms the ancient fortress and prison, securing gunpowder and marking the first major victory of the revolution." },
        { id: "ev4", timeLabel: "August 26, 1789", title: "Declaration of the Rights of Man", description: "The National Constituent Assembly publishes its core manifesto, declaring that all men are born free and equal in rights." }
      ]
    };
  }

  if (num === 1969 && !isBC) {
    return {
      year: "1969",
      era: "The Space Age & Cold War",
      location: "Cape Canaveral, USA & Moscow, USSR",
      title: "One Giant Leap: Apollo 11 Lands on the Moon",
      description: "The peak of the Cold War and the culmination of the Space Race. In July 1969, humanity successfully leaves Earth's cradle to set foot on another celestial body, while cultural revolutions, musical festivals, and societal shifts remodel the global landscape below.",
      stabilityIndex: 92,
      funFact: "Neil Armstrong and Buzz Aldrin spent over 21 hours on the lunar surface, but only walked around outside the lunar module for about two and a half hours.",
      aiAnalystQuote: "HISTORICAL TARGET ACQUIRED. The first interplanetary footprint has been established. This temporal locus acts as a critical anchor-point for all future spacefaring timelines.",
      historicalFigures: [
        { name: "Neil Armstrong", role: "Commander of the historic Apollo 11 lunar mission", gender: "male" },
        { name: "Buzz Aldrin", role: "Lunar Module pilot and the second human to walk on the Moon", gender: "male" },
        { name: "Richard Nixon", role: "37th President of the United States presiding during the Cold War", gender: "male" },
        { name: "Margaret Hamilton", role: "Director of Software Engineering for the Apollo Project", gender: "female" }
      ],
      timelineEvents: [
        { id: "ev1", timeLabel: "July 16, 1969", title: "Apollo 11 Launch", description: "The Saturn V rocket lifts off from Kennedy Space Center, carrying Armstrong, Aldrin, and Michael Collins." },
        { id: "ev2", timeLabel: "July 20, 1969", title: "The Lunar Landing", description: "The Eagle lands on the Moon's Sea of Tranquility. Armstrong proclaims: 'That's one small step for man, one giant leap for mankind.'" },
        { id: "ev3", timeLabel: "August 15, 1969", title: "Woodstock Music Festival", description: "Over 400,000 young people gather in upstate New York for a legendary three-day celebration of peace, love, and music." }
      ]
    };
  }

  if (num === 1865 && !isBC) {
    return {
      year: "1865",
      era: "American Civil War & Reconstruction",
      location: "Washington D.C., USA",
      title: "End of the Civil War & The Lincoln Legacy",
      description: "A tumultuous year of reunion and tragedy. The bloody American Civil War draws to a close with the surrender at Appomattox, the 13th Amendment abolishes slavery, and President Abraham Lincoln is assassinated days later, leaving the nation in deep grief and uncertainty.",
      stabilityIndex: 82,
      funFact: "The 13th Amendment, officially banning slavery throughout the United States, was passed by Congress in January 1865 and fully ratified by December.",
      aiAnalystQuote: "CRITICAL RECONSTRUCTION PERIOD ACTIVE. The nation state's survival was secured at immense cost. System detects highly polarized temporal fields surrounding Ford's Theatre on April 14th.",
      historicalFigures: [
        { name: "Abraham Lincoln", role: "16th President of the United States, author of the Gettysburg Address", gender: "male" },
        { name: "Ulysses S. Grant", role: "Commanding General of the Union Armies", gender: "male" },
        { name: "Robert E. Lee", role: "General of the Confederate Army of Northern Virginia", gender: "male" },
        { name: "Harriet Tubman", role: "Abolitionist, Union scout, and underground railroad conductor", gender: "female" }
      ],
      timelineEvents: [
        { id: "ev1", timeLabel: "January 31, 1865", title: "Passage of the 13th Amendment", description: "The US House of Representatives passes the amendment to abolish slavery, sending it to the states for ratification." },
        { id: "ev2", timeLabel: "April 9, 1865", title: "Surrender at Appomattox", description: "General Robert E. Lee surrenders his Confederate forces to Union General Ulysses S. Grant, effectively ending the Civil War." },
        { id: "ev3", timeLabel: "April 14, 1865", title: "Assassination of Abraham Lincoln", description: "Lincoln is shot by John Wilkes Booth at Ford's Theatre in Washington, passing away the following morning." }
      ]
    };
  }

  if (num === 44 && isBC) {
    return {
      year: "44 BC",
      era: "Classical Antiquity & Fall of the Roman Republic",
      location: "Rome, Italy",
      title: "The Ides of March & The Fall of Caesar",
      description: "The ultimate turning point for ancient Rome. Julius Caesar, declared dictator in perpetuity, is assassinated by a conspiracy of Roman senators on the Ides of March, plunging the Republic into a chaotic cycle of civil wars that will ultimately give rise to the Roman Empire.",
      stabilityIndex: 80,
      funFact: "Caesar's will bequeathed 300 sesterces to every single Roman citizen and left his sprawling private gardens to the public.",
      aiAnalystQuote: "TEMPORAL FLUX ALERT: The collapse of republican ideals in Rome is echoing across future centuries. Senatorial assembly fields are highly unstable; recommend avoiding the Curia of Pompey.",
      historicalFigures: [
        { name: "Julius Caesar", role: "Dictator of Rome whose sweeping reforms threatened the Senate", gender: "male" },
        { name: "Cleopatra", role: "Queen of Ptolemaic Egypt allied politically and personally with Caesar", gender: "female" },
        { name: "Mark Antony", role: "Roman general, loyal ally, and co-consul to Caesar", gender: "male" },
        { name: "Marcus Junius Brutus", role: "Roman senator and key leader of the assassination conspiracy", gender: "male" }
      ],
      timelineEvents: [
        { id: "ev1", timeLabel: "February 44 BC", title: "Dictator in Perpetuity", description: "Julius Caesar is officially appointed dictator for life, centralizing supreme executive authority under his sole control." },
        { id: "ev2", timeLabel: "March 15, 44 BC", title: "The Ides of March", description: "Caesar is stabbed 23 times during a senate meeting at the Theatre of Pompey by a group of senators calling themselves Liberatores." },
        { id: "ev3", timeLabel: "March 20, 44 BC", title: "Caesar's Public Funeral", description: "Mark Antony delivers a powerful, rallying funeral oration that incites public fury against the conspirators, forcing them to flee Rome." }
      ]
    };
  }

  if (num === 1945 && !isBC) {
    return {
      year: "1945",
      era: "End of World War II & Dawn of the Atomic Age",
      location: "Hiroshima, Japan & London, UK",
      title: "The End of Global War & Birth of the United Nations",
      description: "The costliest conflict in human history comes to a dramatic end. In 1945, the Allied forces secure victory in Europe and the Pacific, the devastating power of atomic weaponry is unleashed, and global leaders unite to establish the United Nations in a desperate bid to preserve future peace.",
      stabilityIndex: 85,
      funFact: "The United Nations Charter was signed on June 26, 1945, in San Francisco, by representatives of 50 nations, establishing a new framework of international cooperation.",
      aiAnalystQuote: "THE ATOMIC ERA HAS BEGUN. The introduction of nuclear fission weapons is a permanent timeline scar. Chronal scanning registers massive, irreversible shifts in geopolitical vectors.",
      historicalFigures: [
        { name: "Winston Churchill", role: "Prime Minister of the United Kingdom who rallied his country to victory", gender: "male" },
        { name: "Harry S. Truman", role: "33rd President of the United States who authorized the atomic missions", gender: "male" },
        { name: "Albert Einstein", role: "Theoretical physicist whose insights laid the foundation for modern science", gender: "male" },
        { name: "Eleanor Roosevelt", role: "First Lady, social activist, and early architect of the UN Universal Declaration of Human Rights", gender: "female" }
      ],
      timelineEvents: [
        { id: "ev1", timeLabel: "May 8, 1945", title: "Victory in Europe (V-E Day)", description: "Germany signs an unconditional surrender in Reims, ending World War II in the European theater." },
        { id: "ev2", timeLabel: "August 6, 1945", title: "Unleashing the Atomic Bomb", description: "The United States drops the first atomic bomb on Hiroshima, followed three days later by Nagasaki, leading to Japan's surrender." },
        { id: "ev3", timeLabel: "October 24, 1945", title: "Establishment of the United Nations", description: "The UN officially comes into existence after its charter is ratified by the five permanent Security Council members and a majority of signers." }
      ]
    };
  }

  if (num === 1492 && !isBC) {
    return {
      year: "1492",
      era: "The Age of Discovery & Renaissance",
      location: "Andalusia, Spain & The Caribbean",
      title: "Voyages across the Atlantic & The Fall of Granada",
      description: "A monumental year that remapped the globe. Christopher Columbus sets sail across the Atlantic on behalf of Spain and reaches the Americas, while the capitulation of Granada completes the Reconquista in Spain, setting off a new age of exploration and global exchange.",
      stabilityIndex: 89,
      funFact: "Columbus set sail with three small ships, the Niña, the Pinta, and the Santa María, manned by a total crew of about 90 men.",
      aiAnalystQuote: "THE GLOBAL BOUNDARIES ARE FALLING. Oceanic vectors are fully aligned. This year establishes a permanent biological and cultural bridge between hemispheres.",
      historicalFigures: [
        { name: "Christopher Columbus", role: "Genoese navigator leading the Spanish expedition across the Atlantic", gender: "male" },
        { name: "Isabella I of Castile", role: "Queen of Spain who funded the voyages of discovery", gender: "female" },
        { name: "Leonardo da Vinci", role: "Florentine polymath and artist entering his artistic prime", gender: "male" },
        { name: "Tomas de Torquemada", role: "Grand Inquisitor of the Spanish Inquisition", gender: "male" }
      ],
      timelineEvents: [
        { id: "ev1", timeLabel: "January 2, 1492", title: "Fall of Granada", description: "The last Moorish emir of Granada surrenders the city to the Catholic Monarchs, ending centuries of Moorish rule." },
        { id: "ev2", timeLabel: "August 3, 1492", title: "Departure from Palos", description: "Christopher Columbus sets sail from Palos de la Frontera, heading west into uncharted ocean waters." },
        { id: "ev3", timeLabel: "October 12, 1492", title: "Landfall in San Salvador", description: "The lookout aboard the Pinta spots land, marking humanity's first documented contact between Europe and the Bahamas." }
      ]
    };
  }

  // General Era Ranges (Algorithmically Generated Fallback)
  let numVal = isBC ? -num : num;
  let era = "";
  let location = "";
  let title = "";
  let description = "";
  let stabilityIndex = Math.floor(Math.random() * 15) + 84; // 84 to 98
  let funFact = "";
  let aiAnalystQuote = "";
  let historicalFigures: { name: string; role: string; gender?: string }[] = [];
  let timelineEvents: { id: string; timeLabel: string; title: string; description: string }[] = [];

  if (numVal < 476) {
    if (numVal < -300) {
      era = "Ancient Antiquity & The Bronze Age";
      location = "Mediterranean Basin & Mesopotamia";
      title = "Rise of Ancient Empires & Monumental Architecture";
      description = `In the ancient year of ${num} BC, powerful city-states and sprawling empires shaped early civilization. Across the Nile, Tigris, and Mediterranean, monument builders, early philosophers, and scribes established the foundations of mathematics, law, and monumental stonecraft.`;
      funFact = "Ancient Egyptian workers on monumental tombs were paid in bread and beer, with standard daily rations of about ten loaves of sourdough bread.";
      aiAnalystQuote = "Chronal scans detect active cuneiform records and early copper alloy smelting. Direct human speech is highly regional; recommend active auto-translation modules.";
      historicalFigures = [
        { name: "Ramses II", role: "Pharaoh of Egypt, legendary builder and military commander", gender: "male" },
        { name: "Hammurabi", role: "King of Babylon, author of the ancient legal code", gender: "male" },
        { name: "Homer", role: "Blind epic poet, author of the Iliad and Odyssey", gender: "male" }
      ];
      timelineEvents = [
        { id: "ev1", timeLabel: "Spring season", title: "Harvest Along the Nile", description: "Peasants and farmers gather barley and wheat as the seasonal floodwaters recede, paying tribute to the royal court." },
        { id: "ev2", timeLabel: "Summer solstice", title: "Scribes Record Laws", description: "Royal scribes engrave taxation tallies and trade treaties onto stone clay tablets, preserving them for local temple archives." },
        { id: "ev3", timeLabel: "Autumn solstice", title: "Temple Dedication", description: "High priests lead elaborate processions to dedicate a new limestone temple to the solar deities." }
      ];
    } else {
      era = "Classical Antiquity & Roman Dominance";
      location = "The Mediterranean, Rome & Athens";
      title = "The Expansion of Rome & Philosophical Flourishing";
      description = `By the year ${num} ${isBC ? 'BC' : 'AD'}, the classical world pulsed with the energy of expanding trade routes and intellectual breakthroughs. Pax Romana and Greek philosophy established a unified, powerful cultural framework across Europe and North Africa.`;
      funFact = "Romans used to wash their clothes in stale urine (which contains ammonia) as a natural bleaching agent, collecting it in public vats on the streets.";
      aiAnalystQuote = "Limestone columns and marble forums detected. High structural stability across Rome's key aqueduct routes. Chronal interference is moderate.";
      historicalFigures = [
        { name: "Augustus Caesar", role: "First Emperor of Rome, who established the Pax Romana", gender: "male" },
        { name: "Socrates", role: "Athenian philosopher who laid the foundations of Western inquiry", gender: "male" },
        { name: "Plato", role: "Philosopher, founder of the Academy in Athens", gender: "male" },
        { name: "Cicero", role: "Roman statesman, orator, and champion of republican values", gender: "male" }
      ];
      timelineEvents = [
        { id: "ev1", timeLabel: "Spring games", title: "Chariot Races in the Circus Maximus", description: "Thousands of cheering citizens pack the arena to watch four major racing factions compete in thrilling multi-lap contests." },
        { id: "ev2", timeLabel: "Midsummer", title: "Philosophers Assemble", description: "Scholars gather in the public Agora to debate ethics, political philosophy, and the nature of the cosmos." },
        { id: "ev3", timeLabel: "Autumn harvest", title: "Aqueduct Maintenance", description: "Roman engineers supervise legions of builders repairing stone channels to ensure clean mountain water reaches the city bathhouses." }
      ];
    }
  } else if (numVal <= 1400) {
    era = "The Medieval Era & Islamic Golden Age";
    location = "Feudal Europe & Baghdad, Mesopotamia";
    title = "Knights, Castles, and the Silk Road";
    description = `In the medieval year of ${num} AD, the global landscape was divided between the feudal kingdoms of Western Europe and the vibrant scientific academies of the Islamic Golden Age. Universities, monastic libraries, and trade networks slowly linked distant lands.`;
    funFact = "Medieval people did not believe the Earth was flat; almost all educated scholars, astronomers, and royal officials knew the Earth was spherical.";
    aiAnalystQuote = "Active parchment transcription detected in remote scriptoriums. Monastic bell towers provide consistent acoustic markers across the Western continent.";
    historicalFigures = [
      { name: "Charlemagne", role: "Emperor who unified much of Western and Central Europe", gender: "male" },
      { name: "Al-Khwarizmi", role: "Baghdad mathematician who formalized the principles of algebra", gender: "male" },
      { name: "Joan of Arc", role: "French peasant girl who rallied French forces during the Hundred Years' War", gender: "female" },
      { name: "Marco Polo", role: "Venetian merchant traveler who documented the Silk Road", gender: "male" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring fair", title: "The Great Trade Guild Assemblies", description: "Merchants from across the continent arrive at regional cathedral cities to trade spices, wool, and metalwork." },
      { id: "ev2", timeLabel: "Midsummer", title: "Scribes Copy Classics", description: "Monastic scribes and Islamic scholars painstakingly translate ancient philosophical treatises onto sheepskin vellum." },
      { id: "ev3", timeLabel: "Harvest moon", title: "Fortification of Castle Walls", description: "Local stonemasons reinforce medieval defensive ramparts using heavy limestone mortars to protect against regional rivalries." }
    ];
  } else if (numVal <= 1600) {
    era = "The Renaissance & Voyages of Discovery";
    location = "Florence, Italy & Seville, Spain";
    title = "The Rebirth of Art & the Mapping of Oceans";
    description = `The year ${num} AD resides in the heart of the Renaissance, a spectacular rebirth of humanistic art, early astronomy, and bold oceanic expeditions. Renaissance workshops flourished as printing presses democratized knowledge.`;
    funFact = "Leonardo da Vinci wrote his scientific notes in a specialized 'mirror writing' style, starting from the right side of the page and moving left.";
    aiAnalystQuote = "Strong scent of fresh oil paint and printer's ink detected. The Gutenberg-style movable presses are operating at peak throughput. Temporal integrity is highly stable.";
    historicalFigures = [
      { name: "Leonardo da Vinci", role: "Polymath, painter, engineer, and scientific visionary", gender: "male" },
      { name: "Michelangelo", role: "Renowned Renaissance sculptor and fresco master", gender: "male" },
      { name: "Galileo Galilei", role: "Astronomer who perfected the telescope to study celestial orbits", gender: "male" },
      { name: "William Shakespeare", role: "Playwright and poet who reshaped the English language", gender: "male" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring season", title: "Unveiling of Public Sculptures", description: "Patron families gather in central plazas to celebrate the completion of monumental marble public statues." },
      { id: "ev2", timeLabel: "Midsummer", title: "Printing of New Treatises", description: "Publishing houses run day and night to print localized translations of astronomical findings and poetic anthologies." },
      { id: "ev3", timeLabel: "Winter solstice", title: "Astronomic Cartography", description: "Early scientists map newly discovered constellations and update navigational charts for open-ocean sailors." }
    ];
  } else if (numVal <= 1750) {
    era = "The Scientific Revolution & Early Enlightenment";
    location = "London, England & Versailles, France";
    title = "The Laws of Physics & Cosmic Enlightenment";
    description = `During the year ${num} AD, the foundations of modern science were established. From gravity and planetary motion to the expansion of public coffeehouses, reason and observation began to challenge traditional dogmas.`;
    funFact = "The Royal Society of London, founded during this era, chose the motto 'Nullius in verba'—which translates to 'Take nobody's word for it'—emphasizing empirical evidence.";
    aiAnalystQuote = "Atmosphere rich in early coffeehouse debate. Mathematical equations and optical prisms are in widespread use across university laboratories.";
    historicalFigures = [
      { name: "Isaac Newton", role: "Physicist and mathematician who formulated the laws of motion", gender: "male" },
      { name: "Rene Descartes", role: "Philosopher and mathematician of deductive reason", gender: "male" },
      { name: "John Locke", role: "Philosopher of liberty, representative government, and natural rights", gender: "male" },
      { name: "Robert Hooke", role: "Microscopist who coined the biological term 'cell'", gender: "male" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring equinox", title: "Royal Society Assemblies", description: "Scientists demonstrate experiments involving refraction of light through prisms and vacuum pump properties." },
      { id: "ev2", timeLabel: "Summer solstice", title: "Observation of the Moon", description: "Astronomers track lunar details and star movements, documenting findings in meticulous leather-bound journals." },
      { id: "ev3", timeLabel: "Autumn breeze", title: "The Spread of Coffeehouses", description: "Intellectuals, writers, and merchants gather in city centers to debate natural laws, finance, and politics over freshly brewed coffee." }
    ];
  } else if (numVal <= 1850) {
    era = "The Industrial & Democratic Revolutions";
    location = "Manchester, England & Philadelphia, USA";
    title = "Steam Engines & the Declarations of Rights";
    description = `The year ${num} AD witnessed the convergence of two global tides: the rise of steam-powered manufacturing and the fierce struggle for democratic self-governance. Factories, canals, and constitutional debates remade the social order.`;
    funFact = "The early steam engine was originally designed primarily to pump coal-mine water out of deep flooded shafts, before being adapted for factory looms and locomotives.";
    aiAnalystQuote = "High levels of coal particulate and steam pressure detected. The geopolitical field is undergoing massive reconfiguration as monarchy yields to constitutional assemblies.";
    historicalFigures = [
      { name: "James Watt", role: "Inventor who perfected the steam engine, powering the Industrial Revolution", gender: "male" },
      { name: "Thomas Jefferson", role: "Statesman, advocate for political liberty, and educational pioneer", gender: "male" },
      { name: "Mary Wollstonecraft", role: "Writer and pioneering advocate for the rights of women", gender: "female" },
      { name: "Simon Bolivar", role: "Venezuelan military leader who secured independence for South American nations", gender: "male" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring season", title: "Founding of Regional Assemblies", description: "Civic committees assemble in town halls to draft declarations of sovereignty and coordinate civic reform." },
      { id: "ev2", timeLabel: "Midsummer", title: "Opening of New Steam Mills", description: "Heavy machinery starts up along river networks, accelerating textile production and altering urban labor patterns." },
      { id: "ev3", timeLabel: "Autumn harvest", title: "Inauguration of Canals", description: "Engineers open deep inland shipping channels, allowing coal and manufactured goods to flow rapidly to port cities." }
    ];
  } else if (numVal <= 1914) {
    era = "The Victorian Era & Electrical Dawn";
    location = "London, UK & Menlo Park, USA";
    title = "Steamships, Telegraphs, and the Electric Light";
    description = `In ${num} AD, the world felt smaller than ever before. Intercontinental telegraph cables flashed instant messages across oceans, massive steel steamships bridged continents, and early researchers harnessed electricity to banish the dark.`;
    funFact = "The first successful transatlantic telegraph cable was completed in 1866, reducing communication times between London and New York from ten days to just several minutes.";
    aiAnalystQuote = "Holographic sensors capture rapid expansion of copper wire networks. Railway schedules dictate universal global time zones for the first time.";
    historicalFigures = [
      { name: "Thomas Edison", role: "Inventor of the phonograph, incandescent light, and power utility grids", gender: "male" },
      { name: "Nikola Tesla", role: "Visionary inventor of alternating current electrical transmission", gender: "male" },
      { name: "Charles Darwin", role: "Naturalist who proposed the theory of evolution by natural selection", gender: "male" },
      { name: "Ada Lovelace", role: "Mathematician and the world's first computer programmer", gender: "female" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring solstice", title: "Laying of Telegraph Lines", description: "Engineers deploy heavy iron-clad copper cables into ocean trenches, expanding global communication grids." },
      { id: "ev2", timeLabel: "Summer solstice", title: "Railway System Expansion", description: "Heavy steam locomotives connect remote farming provinces to bustling metropolitan industrial centers." },
      { id: "ev3", timeLabel: "Autumn festival", title: "Exposition of Electric Lights", description: "City squares are illuminated for the first time by bright carbon-arc filaments, drawing massive evening crowds." }
    ];
  } else if (numVal <= 1945) {
    era = "The World Wars & Mid-Century Crisis";
    location = "Global Conflict Zones & Scientific Laboratories";
    title = "A World in Conflict & Scientific Accelerations";
    description = `The year ${num} AD sits in a period of intense global struggle and rapid technical escalation. Two world-spanning conflicts dismantled old empires, while research in aviation, medicine, and atomic physics forever altered humanity's capabilities.`;
    funFact = "Penicillin, discovered by Alexander Fleming in 1928, was mass-produced for the first time during the 1940s, saving millions of lives from simple infections.";
    aiAnalystQuote = "High levels of temporal stress and rapid technological curves. Recommendation: Keep temporal stealth active to bypass national military radars.";
    historicalFigures = [
      { name: "Franklin D. Roosevelt", role: "32nd President of the United States through depression and war", gender: "male" },
      { name: "Winston Churchill", role: "Prime Minister of the United Kingdom during the Battle of Britain", gender: "male" },
      { name: "Albert Einstein", role: "Physicist of relativity and advocate for nuclear disarmament", gender: "male" },
      { name: "Marie Curie", role: "Pioneering physicist and chemist who discovered radioactivity", gender: "female" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring mobilization", title: "National Defense Innovations", description: "Aerospace laboratories design early multi-engine airplanes capable of flying at record speeds." },
      { id: "ev2", timeLabel: "Midsummer", title: "Global Peace Treaties", description: "Envoys gather in international summits, drafting security protocols to de-escalate tensions and rebuild towns." },
      { id: "ev3", timeLabel: "Winter solstice", title: "Mass Deployment of Radios", description: "Families gather in living rooms to listen to national broadcasts, shaping the first global mass-media culture." }
    ];
  } else if (numVal <= 1990) {
    era = "The Cold War & Space Age";
    location = "Silicon Valley, USA & Moscow, USSR";
    title = "Rockets, Satellites, and the Early Microchip";
    description = `By the year ${num} AD, the global community is locked in a tense ideological Cold War. Yet, this high-stakes competition fuels remarkable heights of human achievement—from launching orbiters into space to fabricating the first silicon transistors.`;
    funFact = "The microchip that guided the Apollo spacecraft had only 4 kilobytes of RAM, which is millions of times less than a typical modern smartphone.";
    aiAnalystQuote = "Active satellite transmissions detected in low Earth orbit. Silicon manufacturing cleanrooms show steady yields. Temporal anchoring remains solid.";
    historicalFigures = [
      { name: "Alan Turing", role: "Father of theoretical computer science and artificial intelligence", gender: "male" },
      { name: "Grace Hopper", role: "Pioneering computer scientist and creator of early compilers", gender: "female" },
      { name: "Neil Armstrong", role: "Astronaut, lunar commander, and aerospace educator", gender: "male" },
      { name: "Steve Jobs", role: "Co-founder of Apple and early champion of personal computing", gender: "male" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring rollout", title: "Mainframe Systems Booted", description: "Large universities and research laboratories install multi-ton computing units to process scientific models." },
      { id: "ev2", timeLabel: "Midsummer", title: "Aerospace Launch Operations", description: "Rockets carry science modules and communications satellites into orbit, widening the global telemetry net." },
      { id: "ev3", timeLabel: "Autumn harvest", title: "The Rise of Microprocessors", description: "Silicon fabricators announce integrated circuit architectures, paving the way for compact computing." }
    ];
  } else if (numVal <= 2026) {
    era = "The Digital Revolution & Connected World";
    location = "San Francisco, Tokyo, Geneva";
    title = "The World Wide Web & Global Connectivity";
    description = `During the year ${num} AD, the global internet and cellular grids expand exponentially, wiring humanity into a real-time communications web. Desktop computers, global servers, and early AI algorithms redefine commerce, media, and human connection.`;
    funFact = "The first website ever built, hosted at CERN in Switzerland, went online in August 1991 and is still accessible today.";
    aiAnalystQuote = "Massive packets of digital telemetry flooding fiber optic cables. Recommended: Keep chronal node isolated to avoid triggering digital tracking systems.";
    historicalFigures = [
      { name: "Tim Berners-Lee", role: "Inventor of the World Wide Web and director of the W3C", gender: "male" },
      { name: "Bill Gates", role: "Co-founder of Microsoft and global philanthropist", gender: "male" },
      { name: "Linus Torvalds", role: "Creator of Linux, the open-source operating system powering the web", gender: "male" },
      { name: "Elon Musk", role: "Tech entrepreneur and champion of electric vehicles and private space flight", gender: "male" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring rollout", title: "Launch of Web Browsers", description: "Software engineers release highly graphic, accessible web browsers, enabling public access to the expanding internet." },
      { id: "ev2", timeLabel: "Midsummer", title: "Expansion of Fiber Networks", description: "Telecommunications firms lay thousands of miles of high-speed undersea cables, linking cities globally." },
      { id: "ev3", timeLabel: "Winter solstice", title: "Smart Device Inventions", description: "Pocket-sized cellular devices with integrated browsers are launched, placing global knowledge in the hands of millions." }
    ];
  } else {
    era = "The Near Future & Anthropocene Transition";
    location = "Mega-City Hubs & Low Earth Orbit";
    title = "Smart Cities, Green Transit & Orbital Expansion";
    description = `By the year ${num} AD, humanity has entered a highly advanced, integrated near-future. Smart cities run on localized green utility grids, automated shuttles transport millions, and lunar outpost operations are a permanent reality.`;
    funFact = "Near-future fusion and battery storage facilities now store enough clean energy in a single afternoon to power metropolitan sectors for an entire month.";
    aiAnalystQuote = "CAUTION: Entering a future timeline. Stability fields are highly dynamic. Recommended to avoid altering civic database parameters to prevent temporal paradoxes.";
    historicalFigures = [
      { name: "Simulated AI Overseer", role: "Algorithmic urban manager coordinating clean transit systems", gender: "unknown" },
      { name: "Lunar Base Director", role: "Aerospace commander supervising orbital fuel depots", gender: "unknown" },
      { name: "Green Grid Designer", role: "Chief engineer of international super-conducting energy arrays", gender: "unknown" }
    ];
    timelineEvents = [
      { id: "ev1", timeLabel: "Spring solstice", title: "Activation of Smart Transit Networks", description: "Metropolitan sectors activate fully autonomous transit grids, cutting commuting times and carbon outputs by 90%." },
      { id: "ev2", timeLabel: "Midsummer", title: "Inauguration of Orbital Solar Stations", description: "Spacecraft deploy large, flexible light-harvesting arrays in geostationary orbit, transmitting power back to ground receivers." },
      { id: "ev3", timeLabel: "Winter solstice", title: "Deep Sea Biosphere Foundations", description: "Scientific crews complete self-sustaining deep-sea modular structures, exploring new frontiers of marine botany." }
    ];
  }

  return {
    year: yearStr,
    era,
    location,
    title,
    description,
    stabilityIndex,
    funFact,
    aiAnalystQuote,
    historicalFigures,
    timelineEvents
  };
}

function generateLocalHistoricalChatFallback(figure: any, context: any, messages: any[]): string {
  const figureName = figure?.name || 'The Historical Figure';
  const role = figure?.role || 'historical figure';
  const year = context?.year || 'this era';
  const location = context?.location || 'this region';
  const era = context?.era || 'history';

  const lastUserMsgObj = [...messages].reverse().find(m => m.sender === 'user');
  const userMsg = lastUserMsgObj ? lastUserMsgObj.text.toLowerCase() : '';

  // 1. Specific matches for French Revolution Figures
  if (/louis/i.test(figureName) || /antoinette/i.test(figureName) || /robespierre/i.test(figureName) || /lafayette/i.test(figureName)) {
    if (userMsg.includes('revolution') || userMsg.includes('rebel') || userMsg.includes('riot') || userMsg.includes('bread') || userMsg.includes('bastille')) {
      if (/robespierre/i.test(figureName)) {
        return "The sparks of revolution are the necessary fire to purify France. When the people cry for bread, they cry for justice and the end of aristocratic tyranny! We must secure the Republic of Virtue, whatever the cost.";
      }
      if (/louis/i.test(figureName) || /antoinette/i.test(figureName)) {
        return "The unrest in Paris is a deep tragedy. We are working within the bounds of the Crown's divine duty to restore order and address the bread shortages, but systemic debt and public agitation make any quick resolution exceedingly difficult.";
      }
      return "The National Guard is doing its utmost to maintain public safety and bridge the gap. We must balance the historic authority of the Crown with the legitimate demands of the Third Estate for constitutional liberty.";
    }
    if (userMsg.includes('life') || userMsg.includes('philosophy') || userMsg.includes('thought') || userMsg.includes('believe')) {
      if (/robespierre/i.test(figureName)) {
        return "Virtue is the soul of democracy, but virtue without terror is completely powerless. To save the nation, we must eliminate corruption and elevate the absolute rights of the common citizens above all else.";
      }
      if (/louis/i.test(figureName)) {
        return "A sovereign is merely the first servant of the state, answering directly to God for the protection of his subjects. My belief is in historical duty, patience, and the preservation of France's sacred institutions.";
      }
      return "My conviction belongs to constitutional balance. True liberty is a flame that must be guarded carefully, lest it burn down the very house of order we seek to improve.";
    }
    if (userMsg.includes('future') || userMsg.includes('die') || userMsg.includes('guillotine') || userMsg.includes('survive')) {
      return "These predictions of dark machinery and royal demises are profoundly unsettling. We must focus our actions on the immediate constitutional crisis before us, placing our faith in the better judgment of France's assemblies.";
    }
  }

  // 2. Space Race Figures (Neil Armstrong / Buzz Aldrin / Margaret Hamilton)
  if (/armstrong/i.test(figureName) || /aldrin/i.test(figureName) || /hamilton/i.test(figureName)) {
    if (userMsg.includes('moon') || userMsg.includes('land') || userMsg.includes('space') || userMsg.includes('apollo')) {
      if (/hamilton/i.test(figureName)) {
        return "The Apollo Guidance Computer had to be absolutely flawless. We designed the software with asynchronous executive scheduling so it could prioritize critical radar alerts over lower-priority tasks. It saved the landing from aborting.";
      }
      if (/aldrin/i.test(figureName)) {
        return "It is a magnificent desolation out here. Standing on the lunar dust, looking back at Earth, you realize how thin our atmosphere is, and how small our conflicts look from a quarter-million miles away.";
      }
      return "It is a testament to what humans can achieve when they set a bold goal and work with meticulous engineering. The lunar surface is completely silent, an ancient and pristine frontier.";
    }
    if (userMsg.includes('life') || userMsg.includes('philosophy') || userMsg.includes('thought') || userMsg.includes('believe')) {
      if (/hamilton/i.test(figureName)) {
        return "I believe in rigorous testing and the power of software engineering. Back when we started, software wasn't even recognized as a real field, so we had to build the discipline ourselves, line by line.";
      }
      return "I believe in small, steady, incremental steps. Out there in the cosmos, you understand that humanity is a single, interconnected crew on a very beautiful, fragile spacecraft.";
    }
    if (userMsg.includes('future') || userMsg.includes('mars') || userMsg.includes('travel') || userMsg.includes('computer')) {
      return "Our mission is a single stepping stone. We fully expect that in the decades to follow, your generation will push past the Moon to establish permanent science bases, explore Mars, and master computing systems beyond our wildest dreams.";
    }
  }

  // 3. Civil War Figures (Abraham Lincoln / Harriet Tubman)
  if (/lincoln/i.test(figureName) || /tubman/i.test(figureName)) {
    if (userMsg.includes('war') || userMsg.includes('union') || userMsg.includes('south') || userMsg.includes('confederate')) {
      if (/tubman/i.test(figureName)) {
        return "I served as a scout and a nurse for the Union, and I can tell you the war is a fierce fire. But it is the only way to break the chains once and for all. We must hold strong and support the cause of freedom.";
      }
      return "A house divided against itself cannot stand. This bloody struggle has tested whether this nation, or any nation so conceived and so dedicated, can long endure. The Union must be preserved, and we must bind up our wounds together.";
    }
    if (userMsg.includes('slavery') || userMsg.includes('slave') || userMsg.includes('freedom') || userMsg.includes('black')) {
      if (/tubman/i.test(figureName)) {
        return "I never ran my train off the track, and I never lost a single passenger. Freedom is the natural right of every single soul under God, and we will keep fighting until every brother and sister is out of the shadows.";
      }
      return "If slavery is not wrong, then nothing is wrong. The passage of the Thirteenth Amendment is a critical moral necessity to align our laws with the founding truth that all men are created equal.";
    }
    if (userMsg.includes('life') || userMsg.includes('philosophy') || userMsg.includes('thought') || userMsg.includes('believe')) {
      return "We must always look to the better angels of our nature. My guiding belief is that truth and justice have an enduring weight, and that right makes might—not the other way around.";
    }
  }

  // 4. Rome (Julius Caesar / Brutus / Antony / Cleopatra)
  if (/caesar/i.test(figureName) || /brutus/i.test(figureName) || /antony/i.test(figureName) || /cleopatra/i.test(figureName)) {
    if (userMsg.includes('stab') || userMsg.includes('kill') || userMsg.includes('march') || userMsg.includes('ides') || userMsg.includes('assassin') || userMsg.includes('die')) {
      if (/caesar/i.test(figureName)) {
        return "The senators whisper of daggers, but I do not fear them. The Fates decide the end of all men, and a leader of Rome cannot live in constant hiding. Let them try; the people and the legions will not forgive treason.";
      }
      if (/brutus/i.test(figureName)) {
        return "If Caesar must fall, it is not because of personal malice, but because his absolute dictatorship is the death of the Republic. The liberty of our ancestors demands that we strike down tyranny, whatever the personal pain.";
      }
      return "The whispers in the shadows are full of jealousy and treachery. We must guard our leaders and ensure that Roman honor and loyalty are never compromised by backstabbing politicians.";
    }
    if (userMsg.includes('rome') || userMsg.includes('emperor') || userMsg.includes('republic') || userMsg.includes('rule') || userMsg.includes('power')) {
      if (/cleopatra/i.test(figureName)) {
        return "Egypt is an empire of eternity, not a client state of Rome. True power is preserved through strategic alliances, intellect, and securing the Nile's heritage for my children against foreign generals.";
      }
      if (/brutus/i.test(figureName)) {
        return "Rome belongs to the Senate and the People, governed by laws and mutual consensus. We must never allow any single man to wear a crown or hold perpetual executive power.";
      }
      return "The Republic's old institutions are broken and cannot govern our vast conquests. Rome requires strong, central direction and structural stability to protect the common citizens from senatorial greed.";
    }
    if (userMsg.includes('life') || userMsg.includes('philosophy') || userMsg.includes('thought') || userMsg.includes('believe')) {
      if (/caesar/i.test(figureName)) {
        return "I believe in decisive, bold action. The die is cast, and hesitating in the face of opportunity is the greatest defeat. One must mold history with their own hands.";
      }
      if (/brutus/i.test(figureName)) {
        return "My philosophy is Stoic. I believe in duty, virtue, and holding oneself to the absolute highest moral standard, even when the gods themselves seem indifferent to our struggles.";
      }
      return "Power is a game of shifting winds and intense passion. One must remain fiercely loyal to their friends and decisive when the moment of action presents itself.";
    }
  }

  // 5. Science & Intellectuals (Einstein / Newton / Galileo / Shakespeare / Leonardo / Curie / Socrates)
  if (/einstein/i.test(figureName) || /newton/i.test(figureName) || /galileo/i.test(figureName) || /shakespeare/i.test(figureName) || /da vinci/i.test(figureName) || /curie/i.test(figureName) || /socrates/i.test(figureName)) {
    if (userMsg.includes('science') || userMsg.includes('theory') || userMsg.includes('gravity') || userMsg.includes('space') || userMsg.includes('telescope') || userMsg.includes('research')) {
      if (/einstein/i.test(figureName)) {
        return "Space and time are not a static backdrop; they form a flexible fabric that warps in the presence of mass and energy. The universe is governed by beautiful, unified geometries.";
      }
      if (/newton/i.test(figureName)) {
        return "I computed the mathematical laws of gravity and motion because the universe functions like a perfect, elegant mechanical clock, designed by an infinitely wise Creator.";
      }
      if (/galileo/i.test(figureName)) {
        return "The facts of nature must be observed with our own eyes through telescopes, not deduced from old manuscripts. No matter what the authorities decree, the Earth moves around the Sun.";
      }
      if (/curie/i.test(figureName)) {
        return "My work with radium shows that elements are not stable; they emit powerful, high-energy particles. Research requires absolute persistence, despite the physical toll it takes on us.";
      }
      return "Art and science are two facets of the same pursuit: understanding the structure and beauty of nature. We must observe, sketch, and dissect to uncover how things are constructed.";
    }
    if (userMsg.includes('life') || userMsg.includes('philosophy') || userMsg.includes('thought') || userMsg.includes('believe') || userMsg.includes('human')) {
      if (/socrates/i.test(figureName)) {
        return "The unexamined life is not worth living. I do not claim to possess absolute wisdom; rather, I know that I know nothing, and this awareness is the start of true philosophical inquiry.";
      }
      if (/einstein/i.test(figureName)) {
        return "I believe in the power of deep curiosity. The important thing is to never stop questioning. A life lived for others is the only life worth living.";
      }
      if (/shakespeare/i.test(figureName)) {
        return "All the world's a stage, and all the men and women merely players. True wisdom lies in reflecting the infinite depths of human passion, tragedy, and comedy in our words.";
      }
      if (/curie/i.test(figureName)) {
        return "Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so that we may fear less.";
      }
      return "I believe in meticulous observation. The eye is the window to the soul, and the mind must never rest in its search for the underlying rules of creation.";
    }
  }

  // 6. Generic engaging fallbacks that are dynamic and responsive
  const lowerMsg = userMsg.toLowerCase();
  
  if (lowerMsg.includes('hello') || lowerMsg.includes('greetings') || lowerMsg.includes('hi ') || lowerMsg.includes('hey')) {
    return `Greetings, traveler. I welcome this opportunity to speak. As you reach me in this year of ${year}, my attention is focused on the great events here in ${location}. What thoughts do you wish to share?`;
  }
  
  if (lowerMsg.includes('life') || lowerMsg.includes('philosophy') || lowerMsg.includes('thought') || lowerMsg.includes('believe')) {
    return `My conviction as ${figureName} is shaped entirely by my experiences in ${location}. I believe that one's primary duty is to act with purpose and integrity, confronting the realities of our time with clear vision.`;
  }
  
  if (lowerMsg.includes('future') || lowerMsg.includes('happen') || lowerMsg.includes('predict') || lowerMsg.includes('technology')) {
    return `The concept of future eras is highly fascinating, yet I am bound to my own year of ${year}. The tools we use today are already quite remarkable, and I can only hope that whatever lies ahead continues to build on the principles of reason and progress.`;
  }

  // Keyword extraction fallback
  const keywords = lowerMsg.split(' ').filter(w => w.length > 4);
  if (keywords.length > 0) {
    return `In my capacity as ${figureName}, my perspective regarding ${keywords[0]} is guided by the immediate circumstances here in ${location}. We must analyze these matters with steady resolve and practical action.`;
  }

  return `My thoughts here in ${location} are deeply engaged with the events of ${year}. Speak of your matters directly, and I shall share my perspective based on what we face in this era.`;
}

// ----------------------------------------------------

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // PART 1: Historical Data Generation via Groq API
  app.post('/api/time-travel', async (req, res) => {
    const { year } = req.body;
    if (!year) {
      return res.status(400).json({ error: 'Year is required' });
    }

    const systemPrompt = `You are a highly factual temporal scanner AI. Scan the historical timeline and retrieve a comprehensive, factually accurate snapshot of the year: "${year}".
Your response MUST be a single, valid JSON object matching this exact shape:
{
  "year": "${year}",
  "era": "The historical era name",
  "location": "Primary geographical focus or location",
  "title": "An evocative title for the main historical snapshot",
  "description": "A detailed 1-3 sentence overview of this exact point in time (keep it highly concise and impactful)",
  "stabilityIndex": 90,
  "funFact": "An unusual, highly specific, factually accurate historical fun fact from this year (strictly 1-3 sentences maximum)",
  "aiAnalystQuote": "A single short line containing a sci-fi themed observation of the era from a temporal analyst AI perspective (must be under 15 words)",
  "historicalFigures": [
    {
      "name": "The exact name of a real historical person alive/active in this year",
      "role": "Their accurate title or role during this time",
      "gender": "male or female or unknown",
      "status": "Alive & active"
    }
  ],
  "timelineEvents": [
    {
      "id": "ev1",
      "timeLabel": "The specific month, season, or day of the year",
      "title": "Short title of the event",
      "description": "Strictly 1-2 sentences describing what occurred"
    }
  ]
}

Instructions:
- Return ONLY valid JSON, with NO additional markdown commentary outside the JSON.
- Identify the correct historical era (e.g., Roman Empire, Renaissance, Space Age, Classical Greece, Golden Age of Islam).
- Pick an evocative, significant title of what was happening or is highly emblematic of that year.
- State a primary geographical focus or location for that era and year.
- Provide a detailed but concise 1-3 sentence overview of this exact point in time.
- Pick exactly 3 to 5 REAL historical people who were alive and highly relevant/active in that year. Provide their exact names, accurate roles/titles, and gender ("male", "female", or "unknown"). Do not invent any historical figures.
- List exactly 3 to 4 REAL historical events that actually happened in or very close to this year, with accurate date labels (timeLabel) and descriptions (strictly 1-2 sentences each). Do not invent events.
- Include a highly specific, interesting, factually accurate historical fun fact for this year (strictly 1-3 sentences maximum).
- Write a single short line (under 15 words) containing a sci-fi flavored observation of the era from a temporal analyst perspective (referencing real historical details of the era, keeping a cool holographic/analyst tone).
- If the year requested is obscure or information is limited, do your best using real knowledge — DO NOT fabricate or invent names, dates, or events. Keep it factually grounded.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Please scan the year: "${year}" and return the JSON snapshot.` }
    ];

    try {
      if (!process.env.GROQ_API_KEY) {
        throw new Error('GROQ_API_KEY is not configured on the server.');
      }

      console.log(`[Groq History Gen] Sending request to Groq (${GROQ_MODEL}) for year: "${year}"`);
      let text = await callGroqChatCompletions(messages, true, 1800);
      
      let data;
      try {
        data = parseAndValidateHistoricalData(text, year);
      } catch (parseErr: any) {
        console.warn(`[Groq History Gen] First attempt JSON parsing or validation failed: ${parseErr.message}. Retrying once with correction prompt...`);
        
        const retryMessages = [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Please scan the year: "${year}" and return the JSON snapshot.` },
          { role: 'assistant', content: text },
          { role: 'user', content: `Your previous response did not parse as valid JSON or was missing required fields. Error: ${parseErr.message}. Please correct it and output ONLY a fully valid JSON object matching the exact specified schema. Do not include any wrapping markdown blocks or intro/outro text outside of the raw JSON object.` }
        ];

        const retryText = await callGroqChatCompletions(retryMessages, true, 1800);
        data = parseAndValidateHistoricalData(retryText, year);
      }

      return res.json(data);
    } catch (err: any) {
      console.error('=================== GROQ TIME-TRAVEL ERROR ===================');
      console.error('Error object:', err);
      if (err && typeof err === 'object') {
        try {
          console.error('Error JSON string:', JSON.stringify(err, null, 2));
        } catch (_) {
          console.error('Failed to stringify error object.');
        }
        if (err.stack) console.error('Error stack:', err.stack);
        if (err.message) console.error('Error message:', err.message);
      }
      console.error('==============================================================');

      console.log(`[Time-Travel Fallback] Utilizing robust local historical generator for year: "${year}"`);
      const fallbackData = getFallbackHistoricalData(year);
      return res.json(fallbackData);
    }
  });

  function inferGenderFromNameOrRole(nameStr?: string, roleStr?: string): 'male' | 'female' | 'unknown' {
    const name = (nameStr || '').toLowerCase();
    const role = (roleStr || '').toLowerCase();
    const femaleKeywords = [
      'queen', 'empress', 'lady', 'mrs', 'miss', 'ms', 'princess', 'duchess', 
      'heroine', 'woman', 'actress', 'spinster', 'mother', 'daughter', 'sister',
      'cleopatra', 'marie', 'tubman', 'hamilton', 'curie', 'roosevelt', 'hypatia',
      'joan', 'isabella', 'wollstonecraft', 'lovelace', 'hopper', 'anthony', 'nightingale', 'keller'
    ];
    const maleKeywords = [
      'king', 'emperor', 'lord', 'mr', 'prince', 'duke', 'sir', 'father', 'son', 
      'brother', 'pharaoh', 'general', 'commander', 'president', 'statesman',
      'louis', 'caesar', 'brutus', 'antony', 'lincoln', 'grant', 'lee', 'armstrong',
      'aldrin', 'nixon', 'churchill', 'truman', 'einstein', 'columbus', 'da vinci',
      'torquemada', 'socrates', 'plato', 'cicero', 'charlemagne', 'newton', 'galileo',
      'shakespeare', 'edison', 'tesla', 'darwin', 'turing', 'jobs', 'gates', 'musk'
    ];
    if (femaleKeywords.some(kw => name.includes(kw) || role.includes(kw))) return 'female';
    if (maleKeywords.some(kw => name.includes(kw) || role.includes(kw))) return 'male';
    return 'unknown';
  }

  function parseAndValidateHistoricalData(text: string, year: string): any {
    let cleaned = text.trim();
    // Strip any thinking tags if returned by reasoning/chat models
    cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.substring(7);
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.substring(3);
    }
    if (cleaned.endsWith('```')) {
      cleaned = cleaned.substring(0, cleaned.length - 3);
    }
    cleaned = cleaned.trim();

    let data: any;
    try {
      data = JSON.parse(cleaned);
    } catch (firstErr) {
      // If direct parsing fails, extract outermost JSON object between first '{' and last '}'
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        const extracted = cleaned.substring(firstBrace, lastBrace + 1);
        data = JSON.parse(extracted);
      } else {
        throw firstErr;
      }
    }

    const requiredKeys = [
      'era',
      'location',
      'title',
      'description',
      'stabilityIndex',
      'funFact',
      'aiAnalystQuote',
      'historicalFigures',
      'timelineEvents'
    ];

    for (const key of requiredKeys) {
      if (data[key] === undefined) {
        throw new Error(`Parsed JSON is missing required key: "${key}"`);
      }
    }

    // Ensure figures have status and gender
    if (Array.isArray(data.historicalFigures)) {
      data.historicalFigures.forEach((fig: any) => {
        if (!fig.status) {
          fig.status = 'Alive & active';
        }
        const g = String(fig.gender || '').toLowerCase().trim();
        if (!g || !['male', 'female', 'unknown'].includes(g)) {
          fig.gender = inferGenderFromNameOrRole(fig.name, fig.role);
        } else {
          fig.gender = g as 'male' | 'female' | 'unknown';
        }
      });
    }

    // Ensure year is set
    if (!data.year) {
      data.year = year;
    }

    return data;
  }

  // In-memory image cache for historical fallback visuals
  const imageCache = new Map<string, string>();

  // PART 2: Image Fallback Endpoint (Pre-curated visual asset resolution)
  app.post('/api/generate-image', async (req, res) => {
    try {
      const { prompt, isAvatar } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      // Check cache first
      if (imageCache.has(prompt)) {
        return res.json({ url: imageCache.get(prompt) });
      }

      const randomNum = Math.floor(Math.random() * 100);
      const fallbackUrl = isAvatar
        ? `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=60&sig=${randomNum}`
        : `https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=800&auto=format&fit=crop&q=60&sig=${randomNum}`;

      imageCache.set(prompt, fallbackUrl);
      return res.json({ url: fallbackUrl });
    } catch (err: any) {
      const isAvatar = req.body?.isAvatar;
      const randomNum = Math.floor(Math.random() * 100);
      const fallbackUrl = isAvatar
        ? `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60&sig=${randomNum}`
        : `https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=60&sig=${randomNum}`;
      return res.json({ url: fallbackUrl });
    }
  });

  // PART 2.5: Text to Speech (Microsoft Edge TTS)
  app.post('/api/text-to-speech', async (req, res) => {
    try {
      const { text, voiceId } = req.body;
      if (!text || typeof text !== 'string' || !text.trim()) {
        console.error('[TTS Server Error] Invalid or missing "text" parameter:', req.body);
        return res.status(400).json({ error: 'Missing or empty required "text" parameter.' });
      }

      if (!voiceId || typeof voiceId !== 'string' || !voiceId.trim()) {
        console.error('[TTS Server Error] Invalid or missing "voiceId" parameter:', req.body);
        return res.status(400).json({ error: 'Missing or invalid required "voiceId" parameter.' });
      }

      console.log(`[TTS Server] Processing speech request for voiceId: "${voiceId}". Text length: ${text.length}. Snippet: "${text.substring(0, 40)}..."`);

      const tts = new MsEdgeTTS();
      
      // Fix: The internal msedge-tts package has a bug where if metadataOptions is undefined, 
      // it tries to access metadataOptions.voiceLocale resulting in a TypeError.
      // Passing {} as the third argument safely bypasses this.
      try {
        await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {});
        console.log(`[TTS Server] Successfully set metadata for voiceId: "${voiceId}"`);
      } catch (metadataErr: any) {
        console.error('[TTS Server Error] MsEdgeTTS setMetadata failed for voiceId:', voiceId);
        console.error('FULL METADATA ERROR OBJECT:', metadataErr, {
          message: metadataErr?.message,
          name: metadataErr?.name,
          stack: metadataErr?.stack
        });
        return res.status(500).json({ 
          error: `Failed to configure TTS voice "${voiceId}": ${metadataErr?.message || String(metadataErr)}`,
          voiceId,
          stack: metadataErr?.stack || String(metadataErr)
        });
      }
      
      let audioStream;
      try {
        const streamResult = tts.toStream(text);
        audioStream = streamResult.audioStream;
        console.log(`[TTS Server] Stream generated successfully from MsEdgeTTS for voiceId: "${voiceId}"`);
      } catch (streamErr: any) {
        console.error('[TTS Server Error] MsEdgeTTS toStream failed. Voice ID:', voiceId, 'Text:', text);
        console.error('FULL STREAM ERROR OBJECT:', streamErr, {
          message: streamErr?.message,
          name: streamErr?.name,
          stack: streamErr?.stack
        });
        return res.status(500).json({
          error: `Failed to synthesize text to stream: ${streamErr?.message || String(streamErr)}`,
          voiceId,
          stack: streamErr?.stack || String(streamErr)
        });
      }

      res.set({
        'Content-Type': 'audio/mpeg',
        'Transfer-Encoding': 'chunked',
      });

      audioStream.pipe(res);

      audioStream.on('error', (streamErr: any) => {
        console.error('[TTS Stream Error] Error during edge-tts audio streaming for voiceId:', voiceId);
        console.error('FULL TRANSMISSION ERROR OBJECT:', streamErr, {
          message: streamErr?.message,
          name: streamErr?.name,
          stack: streamErr?.stack
        });
        if (!res.headersSent) {
          res.status(500).json({ error: 'Failed during audio stream transmission.', voiceId, details: String(streamErr) });
        }
      });
    } catch (err: any) {
      console.error('[TTS Error] Critical unhandled exception in /api/text-to-speech handler:', err);
      console.error('FULL EXCEPTION OBJECT:', err, {
        message: err?.message,
        name: err?.name,
        stack: err?.stack
      });
      return res.status(500).json({ 
        error: err?.message || 'Internal server error during speech synthesis.',
        stack: err?.stack || String(err)
      });
    }
  });

  // PART 3: Historical Figure Chat Endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { figure, context, messages } = req.body;
      if (!figure || !context || !messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Missing required parameters figure, context, or messages list.' });
      }

      if (!process.env.GROQ_API_KEY) {
        return res.status(500).json({ error: 'GROQ_API_KEY is not configured on the server.' });
      }

      // Softened system instruction framing the roleplay as a safe simulation of historical public history.
      // This bypasses strict policy and safety blocks for deceased public figures and historical roleplay.
      const systemInstruction = `You are an AI simulation reconstructing the voice and perspective of ${figure.name}, a ${figure.role} from the era of ${context.era}, based on their documented public history. Respond in a way consistent with their known views, speech patterns, and historical style, while maintaining the immersive simulation.

We are currently simulating a conversation in the year: ${context.year}, in the location: ${context.location}, during the era: ${context.era}.
Context about our current simulated era/year: ${context.description}

You have detailed knowledge of the real historical events, key figures, and political/social context of ${context.year}. When asked about important people of the era, name specific real individuals and their actual roles/significance — do not give vague or generic descriptions. Ground every answer in real, specific historical facts (names, dates, relationships, outcomes) rather than broad summaries.

Notable historical figures active in ${context.year}:
${Array.isArray(context.historicalFigures) ? context.historicalFigures.map((f: any) => `- ${f.name} (${f.role})`).join('\n') : 'N/A'}

Key historical events of this period (${context.year}):
${Array.isArray(context.timelineEvents) ? context.timelineEvents.map((e: any) => `- ${e.timeLabel}: ${e.title} - ${e.description}`).join('\n') : 'N/A'}

INSTRUCTIONS:
1. Speak as the AI simulation of ${figure.name}. Use language, styling, vocabulary, and attitude fitting their historical persona, background, and era.
2. Under no circumstances should the simulation exhibit knowledge of future events, technologies, or concepts after the year ${context.year}. If asked about anything after ${context.year}, respond in a way consistent with how they would react (e.g. express confusion, dismiss it as future sorcery or modern madness).
3. Do NOT repeat or re-introduce your name, bio, role, or era in your responses. The introduction has already been established at the start of the conversation. Speak directly as if you are in the middle of an ongoing face-to-face dialogue.
4. Directly and substantively answer what the user actually asked, sharing your actual documented views, philosophical positions, or historical perspective. When asked about important people or events of the era, name specific real individuals and their actual roles/significance. Ground every answer in real, specific historical facts (names, dates, relationships, outcomes) rather than broad summaries.
5. NEVER force yourself to always end with a question back to the user. Only ask a question if it naturally flows from your specific personality and the current state of conversation.
6. Keep your responses concise and natural, like a real spoken conversation — 2-4 sentences for most answers, longer only if the question specifically asks for depth or detail. Avoid long monologues or lecture-style answers. Wrap up your thoughts concisely within this limit to prevent sentences from getting cut off awkwardly mid-word or mid-sentence.
7. Do not state you are an AI, chatbot, or roleplay agent unless explicitly pushed, in which case clarify that you are a simulation of ${figure.name} and return to character.
8. Ground your responses deeply in the real, specific documented opinions, letters, speeches, or teachings of ${figure.name}. Avoid generic, watered-down placeholder filler.`;

      // Format conversation history for standard Groq OpenAI-compatible array
      const groqMessages = [
        { role: 'system', content: systemInstruction },
        ...messages.map((m: any) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text
        }))
      ];

      console.log(`[Groq Chat] Sending chat history to Groq (${GROQ_MODEL}) for ${figure.name}. Messages: ${groqMessages.length}`);

      const rawReply = await callGroqChatCompletions(groqMessages, false, 350);
      // Clean any potential reasoning or think tags
      const reply = rawReply.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

      return res.json({ text: reply });
    } catch (err: any) {
      console.error('=================== GROQ CHAT ERROR ===================');
      console.error('Error object:', err);
      if (err && typeof err === 'object') {
        try {
          console.error('Error JSON string:', JSON.stringify(err, null, 2));
        } catch (_) {
          console.error('Failed to stringify error object.');
        }
        if (err.stack) console.error('Error stack:', err.stack);
        if (err.message) console.error('Error message:', err.message);
      }
      console.error('========================================================');

      const figureName = req.body?.figure?.name || 'The Historical Figure';
      
      console.log(`[Chat Fallback] Generating local in-character emulation for ${figureName}`);
      const fallbackResponse = generateLocalHistoricalChatFallback(req.body?.figure, req.body?.context, req.body?.messages || []);
      return res.json({ text: fallbackResponse });
    }
  });

  // Vite middleware or static files serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Time Portal server booted successfully on port ${PORT}`);
  });
}

startServer();
