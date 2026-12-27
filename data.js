/* =====================================================================
   PIONEER MATCH — CONTENT
   Edit everything the player reads here. game.js holds no content.
   ===================================================================== */

const CONFIG = {
  title: "Pioneer Match",
  tagline: "Flip the cards. Match each woman in STEM to what she achieved.",
  siteName: "GWIST",
  siteUrl: "/", // TODO: set to the GWIST homepage URL

  // Overarching GWiST × Plaksha theme — mirrors CSS custom properties in style.css.
  // Updating any hex value here automatically re-themes the entire game on load.
  theme: {
    paper:     "#F4E9DA", // Derived from GWiST logo parchment (#F0E0CD)
    ink:       "#044544", // Exact GWiST logo pine ink
    brandTeal: "#027978", // Exact Plaksha logo canopy teal
    brandCyan: "#03A2B5", // Exact Plaksha logo lagoon cyan
    bugCoral:  "#C84B31", // Bug stamp & mismatch accent
    okSage:    "#1D7A57", // Solved / matched accent
    hintOchre: "#B5710A", // Hints, stars & hot streak accent
  },

  // Difficulty modes: cols × rows when the screen is portrait (swapped on wide screens).
  modes: [
    { id: "easy",   label: "Easy",   size: "4×3", cols: 3, rows: 4, pairs: 6 },
    { id: "medium", label: "Medium", size: "4×4", cols: 4, rows: 4, pairs: 8, default: true },
    { id: "hard",   label: "Hard",   size: "5×4", cols: 4, rows: 5, pairs: 10 },
  ],

  // Stars from moves (one move = flipping two cards). Never fewer than 1 star.
  stars: { three: 1.5, two: 2.25 }, // 3★ if moves ≤ pairs×1.5, 2★ if ≤ pairs×2.25

  groups: {
    historical: { label: "Historical" },
    india:      { label: "India" },
    present:    { label: "Present day" },
  },

  messages: {
    mismatch: [
      "Not quite. You'll remember where those are now!",
      "So close! Every flip teaches you something.",
      "Good try. Keep going!",
      "Almost! Those two will be easier next time.",
      "Nice memory practice. Try another pair!",
    ],
    match: ["You found a pair!", "Brilliant match!", "Spot on!", "Great memory!"],
    start: "Tap any card to begin.",
    end: {
      3: "Outstanding! You've got a memory like a supercomputer.",
      2: "Great work! You met some amazing pioneers.",
      1: "You did it! Every pioneer started somewhere, too.",
    },
    newBest: "New personal best!",
    galleryEmpty: "Match a pair in a game to meet her here.",
  },
};

/* group: historical | india | present
   photo: path in images/ (optional; falls back to initials)
   credit: photo credit shown in the popup */
const PIONEERS = [
  // ---------------------------------------------------------------- HISTORICAL
  {
    id: "ada", group: "historical", name: "Ada Lovelace", years: "1815–1852",
    role: "Mathematician",
    clue: "Wrote the first computer algorithm",
    contribution: "Published what is widely seen as the first computer program, for Charles Babbage's Analytical Engine (1843).",
    bio: "Ada translated an article about Babbage's planned machine and added notes three times longer than the original. They included a step-by-step method to calculate Bernoulli numbers. She also imagined that machines like it could one day work with music and pictures, not only numbers.",
    fact: "She was the daughter of the poet Lord Byron, and called her way of thinking \"poetical science\".",
    photo: "images/ada.png", credit: "Antoine Claudet · Public domain · Wikimedia Commons",
  },
  {
    id: "curie", group: "historical", name: "Marie Curie", years: "1867–1934",
    role: "Physicist & chemist",
    clue: "Pioneered the study of radioactivity",
    contribution: "Discovered the elements polonium and radium and helped found the science of radioactivity.",
    bio: "Born in Warsaw, Marie moved to Paris to study. In 1903 she became the first woman to win a Nobel Prize, and in 1911 she won a second one, in chemistry. During World War I she set up mobile X-ray units to help treat wounded soldiers.",
    fact: "She is still the only person to win Nobel Prizes in two different sciences.",
    photo: "images/curie.jpg", credit: "Henri Manuel · Public domain · Wikimedia Commons",
  },
  {
    id: "franklin", group: "historical", name: "Rosalind Franklin", years: "1920–1958",
    role: "X-ray crystallographer",
    clue: "Her X-ray images revealed DNA's structure",
    contribution: "Her X-ray images of DNA, especially \"Photo 51\", were key evidence for the double-helix structure.",
    bio: "Watson and Crick's 1953 model of DNA relied on Rosalind's data, which they saw without her knowledge. She also did important research on coal, graphite and the structure of viruses.",
    fact: "Photo 51 was taken in 1952 by her PhD student Raymond Gosling, working under her direction.",
    photo: "images/franklin.jpg", credit: "MRC Laboratory of Molecular Biology · CC BY-SA 4.0 · Wikimedia Commons",
  },
  {
    id: "kjohnson", group: "historical", name: "Katherine Johnson", years: "1918–2020",
    role: "NASA mathematician",
    clue: "Calculated orbits for NASA spaceflights",
    contribution: "Calculated the flight paths for America's first human spaceflights and worked on the Apollo 11 Moon landing.",
    bio: "Katherine worked out the trajectory of Alan Shepard's 1961 flight and checked the orbit for John Glenn's 1962 flight. In 2015 she was awarded the Presidential Medal of Freedom.",
    fact: "Before his flight, John Glenn asked for her to check the electronic computer's numbers by hand.",
    photo: "images/kjohnson.jpg", credit: "NASA · Public domain · Wikimedia Commons",
  },
  {
    id: "hopper", group: "historical", name: "Grace Hopper", years: "1906–1992",
    role: "Computer scientist & US Navy admiral",
    clue: "Built one of the first compilers",
    contribution: "Created the A-0 compiler (1952) and helped develop COBOL, making it possible to program computers with English-like words.",
    bio: "Grace believed computers should be easy for people to use. Her ideas led to programming languages that businesses still use today. She served in the US Navy until she was 79.",
    fact: "In 1947 her team taped a real moth into their logbook as the \"first actual case of bug being found\".",
    photo: "images/hopper.jpg", credit: "James S. Davis · Public domain · Wikimedia Commons",
  },
  {
    id: "lamarr", group: "historical", name: "Hedy Lamarr", years: "1914–2000",
    role: "Actress & inventor",
    clue: "Co-invented frequency-hopping radio",
    contribution: "Co-invented a frequency-hopping radio system (patented 1942), an early form of ideas later used in Wi-Fi and Bluetooth.",
    bio: "Hedy designed the system with composer George Antheil to stop enemies from jamming radio-guided torpedoes during World War II. Her contribution was only widely recognised late in her life.",
    fact: "She was a famous Hollywood film star who invented things in her spare time.",
    photo: "images/lamarr.jpg", credit: "Unknown author · Public domain · Wikimedia Commons",
  },
  {
    id: "meitner", group: "historical", name: "Lise Meitner", years: "1878–1968",
    role: "Nuclear physicist",
    clue: "Explained how atoms split (fission)",
    contribution: "With her nephew Otto Frisch, explained nuclear fission: how a uranium nucleus splits and releases energy (1939).",
    bio: "Lise worked for decades with chemist Otto Hahn in Berlin before fleeing Nazi Germany in 1938. Hahn received the 1944 Nobel Prize in Chemistry for the discovery alone.",
    fact: "Element 109, meitnerium, is named after her.",
    photo: "images/meitner.jpg", credit: "Harris & Ewing · Public domain · Wikimedia Commons",
  },
  {
    id: "noether", group: "historical", name: "Emmy Noether", years: "1882–1935",
    role: "Mathematician",
    clue: "Linked symmetry to conservation laws",
    contribution: "Noether's theorem (1918) shows that every symmetry in physics comes with a conserved quantity, such as energy.",
    bio: "Emmy also reshaped abstract algebra, and Albert Einstein called her a creative mathematical genius. She left Germany in 1933 and taught at Bryn Mawr College in the USA.",
    fact: "For years she taught at the University of Göttingen without pay, with her lectures listed under David Hilbert's name.",
    photo: "images/noether.jpg", credit: "Unknown author · Public domain · Wikimedia Commons",
  },
  {
    id: "mcclintock", group: "historical", name: "Barbara McClintock", years: "1902–1992",
    role: "Geneticist",
    clue: "Discovered \"jumping genes\" in maize",
    contribution: "Discovered transposons: pieces of DNA that can move to new places in a chromosome.",
    bio: "Barbara studied the coloured kernels of maize (corn) and found genes that switch other genes on and off by moving around. Many scientists doubted her for years before her ideas were proved right.",
    fact: "She won the 1983 Nobel Prize in Physiology or Medicine unshared, decades after her discovery.",
    photo: "images/mcclintock.jpg", credit: "Smithsonian Institution/Science Service · Public domain · Wikimedia Commons",
  },
  {
    id: "wu", group: "historical", name: "Chien-Shiung Wu", years: "1912–1997",
    role: "Experimental physicist",
    clue: "Showed nature isn't mirror-symmetric",
    contribution: "Her 1956 Wu experiment proved that \"parity\" is not conserved in weak nuclear interactions.",
    bio: "Theorists Tsung-Dao Lee and Chen-Ning Yang won the 1957 Nobel Prize for the idea that her experiment confirmed. She also worked on the Manhattan Project.",
    fact: "In 1975 she became the first woman president of the American Physical Society.",
    photo: "images/wu.jpg", credit: "Smithsonian Institution · No restrictions · Wikimedia Commons",
  },
  {
    id: "anning", group: "historical", name: "Mary Anning", years: "1799–1847",
    role: "Fossil collector & palaeontologist",
    clue: "Dug up prehistoric sea-reptile fossils",
    contribution: "Found the first ichthyosaur skeleton to be correctly identified and the first complete plesiosaur, in the cliffs at Lyme Regis.",
    bio: "With little schooling and no money, Mary became an expert whose finds changed what scientists thought about extinction. As a woman she was not allowed to join the Geological Society of London.",
    fact: "The tongue-twister \"She sells seashells by the seashore\" is often said to be about her.",
    photo: "images/anning.jpg", credit: "Credited to 'Mr. Grey' · Public domain · Wikimedia Commons",
  },
  {
    id: "hodgkin", group: "historical", name: "Dorothy Hodgkin", years: "1910–1994",
    role: "Chemist",
    clue: "Mapped penicillin and vitamin B12",
    contribution: "Used X-ray crystallography to work out the structures of penicillin, vitamin B12 and insulin.",
    bio: "Dorothy won the 1964 Nobel Prize in Chemistry. Knowing the shape of these molecules helped scientists make and improve medicines.",
    fact: "She started studying insulin in 1934 and solved its structure in 1969, 35 years later.",
    photo: "images/hodgkin.jpg", credit: "Unknown · PD-Sweden · Wikimedia Commons",
  },

  // ---------------------------------------------------------------- INDIA
  {
    id: "anandibai", group: "india", name: "Anandibai Joshi", years: "1865–1887",
    role: "Physician",
    clue: "One of India's first women doctors",
    contribution: "Earned a medical degree from the Woman's Medical College of Pennsylvania in 1886, one of the first Indian women trained in Western medicine.",
    bio: "After losing her baby son, Anandibai decided to become a doctor so she could help other women. She sailed to America on her own when she was about 18.",
    fact: "Her husband Gopalrao strongly encouraged her studies, which was unusual at the time.",
    photo: "images/anandibai.jpg", credit: "Caroline Wells Healey Dall · Public domain · Wikimedia Commons",
  },
  {
    id: "janaki", group: "india", name: "Janaki Ammal", years: "1897–1984",
    role: "Botanist",
    clue: "Bred sweeter sugarcane for India",
    contribution: "Developed high-yield sugarcane hybrids and co-wrote the Chromosome Atlas of Cultivated Plants (1945).",
    bio: "Janaki was one of the first Indian women to earn a PhD in botany, from the University of Michigan. She later led the Botanical Survey of India and campaigned to protect India's forests.",
    fact: "A magnolia variety at the Royal Horticultural Society garden in Wisley is named after her.",
    photo: "images/janaki.jpg", credit: "Unknown author · Public domain · Wikimedia Commons",
  },
  {
    id: "asima", group: "india", name: "Asima Chatterjee", years: "1917–2006",
    role: "Organic chemist",
    clue: "Made epilepsy and malaria drugs from plants",
    contribution: "Developed the anti-epileptic drug Ayush-56 and anti-malarial drugs from Indian medicinal plants.",
    bio: "Asima studied the chemistry of plant compounds, including vinca alkaloids, which are used in cancer treatment. She was the first woman to become General President of the Indian Science Congress (1975).",
    fact: "In 1944 she became the first woman to earn a Doctor of Science degree from an Indian university.",
    photo: "", credit: "",
  },
  {
    id: "sohonie", group: "india", name: "Kamala Sohonie", years: "1911–1998",
    role: "Biochemist",
    clue: "First Indian woman with a science PhD",
    contribution: "Earned a PhD at Cambridge in 1939, where she found the enzyme cytochrome C in plant cells.",
    bio: "Back in India, Kamala studied the nutrition in neera (palm sap), which helped improve the diets of children in poor communities. She became the first woman director of the Institute of Science in Bombay.",
    fact: "C. V. Raman at first refused to admit her to his institute because she was a woman. She persuaded him, and her work changed his mind.",
    photo: "", credit: "",
  },
  {
    id: "mani", group: "india", name: "Anna Mani", years: "1918–2001",
    role: "Physicist & meteorologist",
    clue: "Built India's weather instruments",
    contribution: "Designed and standardised weather instruments for India and set up stations to measure ozone, solar radiation and wind energy.",
    bio: "Often called the \"Weather Woman of India\", Anna rose to Deputy Director General of the India Meteorological Department. Her work helped India make its own instruments instead of importing them.",
    fact: "Early on, she worked under C. V. Raman, studying how diamonds and rubies interact with light.",
    photo: "", credit: "",
  },
  {
    id: "chawla", group: "india", name: "Kalpana Chawla", years: "1962–2003",
    role: "Astronaut & aerospace engineer",
    clue: "First woman of Indian origin in space",
    contribution: "Flew on Space Shuttle Columbia in 1997 as a mission specialist and robotic arm operator.",
    bio: "Born in Karnal, Haryana, Kalpana studied aeronautical engineering in Chandigarh and earned a PhD in the USA. She died with her crew when Columbia broke up on its return in 2003, and is remembered as a hero in India and around the world.",
    fact: "She was also a certified flight instructor who loved flying planes.",
    photo: "images/chawla.jpg", credit: "NASA · Public domain · Wikimedia Commons",
  },
  {
    id: "tessy", group: "india", name: "Tessy Thomas", years: "Born 1963",
    role: "Missile scientist, DRDO",
    clue: "\"Missile Woman\" behind Agni missiles",
    contribution: "The first woman to lead an Indian missile project, as project director of the Agni-IV missile.",
    bio: "Tessy worked on India's Agni series of missiles at DRDO, including Agni-V. She later became Director General of Aeronautical Systems.",
    fact: "She was named after Mother Teresa.",
    photo: "images/tessy.png", credit: "YouTube still · CC BY-SA 3.0 · Wikimedia Commons",
  },
  {
    id: "kang", group: "india", name: "Gagandeep Kang", years: "Born 1962",
    role: "Virologist",
    clue: "Helped create India's rotavirus vaccine",
    contribution: "Her research led to Rotavac, an affordable Indian vaccine against rotavirus, a major cause of deadly diarrhoea in children.",
    bio: "Gagandeep has spent decades studying infections in children in India, and Rotavac joined India's national immunisation programme in 2016.",
    fact: "In 2019 she became the first Indian woman elected a Fellow of the Royal Society.",
    photo: "", credit: "",
  },
  {
    id: "karidhal", group: "india", name: "Ritu Karidhal", years: "Active today",
    role: "Aerospace engineer, ISRO",
    clue: "Helped steer India's mission to Mars",
    contribution: "Deputy operations director of the Mars Orbiter Mission (Mangalyaan, 2014) and mission director of Chandrayaan-2 (2019).",
    bio: "Ritu grew up in Lucknow and joined ISRO in 1997. Mangalyaan made India the first country to reach Mars orbit on its first try.",
    fact: "She is often called the \"Rocket Woman of India\".",
    photo: "images/karidhal.jpg", credit: "Press Information Bureau · GODL-India · Wikimedia Commons",
  },
  {
    id: "bibha", group: "india", name: "Bibha Chowdhuri", years: "1913–1991",
    role: "Particle physicist",
    clue: "Found particles in cosmic rays",
    contribution: "With D. M. Bose, used photographic plates to detect particles called mesons in cosmic rays (1939–42).",
    bio: "Bibha later earned her PhD in Manchester under Patrick Blackett and worked at the Tata Institute of Fundamental Research and the Physical Research Laboratory.",
    fact: "In 2019 the International Astronomical Union named a star \"Bibha\" in her honour.",
    photo: "images/bibha.jpg", credit: "Unknown author · Public domain · Wikimedia Commons",
  },
  {
    id: "vanitha", group: "india", name: "Muthayya Vanitha", years: "Active today",
    role: "Electronics systems engineer, ISRO",
    clue: "Project director of Chandrayaan-2",
    contribution: "The first woman to be project director of an ISRO interplanetary mission, Chandrayaan-2 (2019).",
    bio: "Vanitha spent decades at ISRO designing satellite hardware and managing data systems before leading the team that built Chandrayaan-2.",
    fact: "In 2006 she won the Astronautical Society of India's Best Woman Scientist award.",
    photo: "", credit: "",
  },

  // ---------------------------------------------------------------- PRESENT DAY
  {
    id: "asha", group: "present", name: "Asha Sharma", years: "Active today",
    role: "Business executive",
    clue: "CEO of Xbox",
    contribution: "Became CEO of Microsoft's Xbox gaming business in February 2026.",
    bio: "Before Xbox, Asha led product for Microsoft's AI platform and then its CoreAI product organisation.",
    fact: "She took over from Phil Spencer, who had led Xbox since 2014.",
    photo: "images/asha.jpg", credit: "Jasonglewis · CC0 · Wikimedia Commons",
  },
  {
    id: "doudna", group: "present", name: "Jennifer Doudna", years: "Born 1964",
    role: "Biochemist",
    clue: "Co-invented CRISPR gene editing",
    contribution: "Co-developed CRISPR-Cas9, a precise tool for editing DNA, with Emmanuelle Charpentier.",
    bio: "CRISPR is now used to study diseases, improve crops and create new treatments. Jennifer and Emmanuelle shared the 2020 Nobel Prize in Chemistry.",
    fact: "She has said reading the book The Double Helix as a girl got her hooked on science.",
    photo: "images/doudna.jpg", credit: "Christopher Michel · CC BY-SA 4.0 · Wikimedia Commons",
  },
  {
    id: "kariko", group: "present", name: "Katalin Karikó", years: "Born 1955",
    role: "Biochemist",
    clue: "Her mRNA work led to COVID vaccines",
    contribution: "With Drew Weissman, found how to modify mRNA so the body doesn't react to it with harmful inflammation.",
    bio: "Katalin kept working on mRNA for decades, even when funding was hard to find. Her work made the fast COVID-19 vaccines possible, and she shared the 2023 Nobel Prize in Physiology or Medicine.",
    fact: "Her daughter, Susan Francia, won two Olympic gold medals in rowing.",
    photo: "images/kariko.jpg", credit: "Cmichel67 · CC BY-SA 4.0 · Wikimedia Commons",
  },
  {
    id: "feifei", group: "present", name: "Fei-Fei Li", years: "Born 1976",
    role: "Computer scientist",
    clue: "Created ImageNet, which taught AI to see",
    contribution: "Built ImageNet, a collection of millions of labelled images that powered the deep-learning boom.",
    bio: "Fei-Fei moved from China to the USA at 15. She co-founded Stanford's Institute for Human-Centered AI and AI4ALL, which brings more young people into AI.",
    fact: "As a student she helped run her family's dry-cleaning shop.",
    photo: "images/feifei.jpg", credit: "ITU Pictures · CC BY 2.0 · Wikimedia Commons",
  },
  {
    id: "gitanjali", group: "present", name: "Gitanjali Rao", years: "Born 2005",
    role: "Inventor",
    clue: "Teen inventor of a lead-in-water tester",
    contribution: "Invented Tethys, a device that uses carbon nanotubes to detect lead in drinking water.",
    bio: "Gitanjali was inspired by the water crisis in Flint, Michigan. She also created apps against cyberbullying and runs workshops to get other young people inventing.",
    fact: "In 2020 TIME magazine named her its first-ever \"Kid of the Year\".",
    photo: "images/gitanjali.jpg", credit: "Ramachb · CC BY-SA 4.0 · Wikimedia Commons",
  },
  {
    id: "tu", group: "present", name: "Tu Youyou", years: "Born 1930",
    role: "Pharmaceutical chemist",
    clue: "Found artemisinin to fight malaria",
    contribution: "Discovered artemisinin, a malaria drug from sweet wormwood, which has saved millions of lives.",
    bio: "Tu found the clue in a Chinese medical text more than 1,600 years old. She won the 2015 Nobel Prize in Physiology or Medicine.",
    fact: "She volunteered to test the extract on herself first, to make sure it was safe.",
    photo: "images/tu.jpg", credit: "Bengt Nyman · CC BY 2.0 · Wikimedia Commons",
  },
  {
    id: "strickland", group: "present", name: "Donna Strickland", years: "Born 1959",
    role: "Laser physicist",
    clue: "Made ultra-short, powerful laser pulses",
    contribution: "Co-invented chirped pulse amplification with Gérard Mourou, now used in laser eye surgery.",
    bio: "Donna and Gérard shared the 2018 Nobel Prize in Physics. She is a professor at the University of Waterloo in Canada.",
    fact: "The prize-winning work was published in her very first scientific paper, as a PhD student.",
    photo: "images/strickland.jpg", credit: "Bengt Nyman · CC BY 2.0 · Wikimedia Commons",
  },
  {
    id: "ghez", group: "present", name: "Andrea Ghez", years: "Born 1965",
    role: "Astronomer",
    clue: "Found the black hole at our galaxy's centre",
    contribution: "Tracked stars orbiting the centre of the Milky Way to show a supermassive black hole sits there.",
    bio: "Using giant telescopes in Hawaii, Andrea followed stars circling an invisible object about 4 million times the Sun's mass. She shared the 2020 Nobel Prize in Physics.",
    fact: "As a child she wanted to be the first woman to walk on the Moon.",
    photo: "images/ghez.jpg", credit: "Christopher Michel · CC BY 4.0 · Wikimedia Commons",
  },
  {
    id: "jemison", group: "present", name: "Mae Jemison", years: "Born 1956",
    role: "Astronaut, doctor & engineer",
    clue: "First African-American woman in space",
    contribution: "Flew aboard Space Shuttle Endeavour in 1992.",
    bio: "Before NASA, Mae worked as a doctor, including in the Peace Corps in West Africa. She now leads projects to make long-distance space travel possible.",
    fact: "She appeared in an episode of Star Trek: The Next Generation.",
    photo: "images/jemison.jpg", credit: "NASA · Public domain · Wikimedia Commons",
  },
  {
    id: "su", group: "present", name: "Lisa Su", years: "Born 1969",
    role: "Engineer & CEO",
    clue: "CEO who led AMD's comeback",
    contribution: "As CEO of AMD since 2014, led the company back to success with its Ryzen and EPYC chips.",
    bio: "Born in Taiwan and raised in New York, Lisa is an electrical engineer who worked on semiconductors at IBM before joining AMD.",
    fact: "She earned her PhD at MIT, researching silicon-on-insulator chip technology.",
    photo: "images/su.jpg", credit: "Fuzheado · CC BY 4.0 · Wikimedia Commons",
  },
  {
    id: "saujani", group: "present", name: "Reshma Saujani", years: "Born 1975",
    role: "Founder & activist",
    clue: "Founded Girls Who Code",
    contribution: "Founded Girls Who Code in 2012 to close the gender gap in technology.",
    bio: "Girls Who Code has taught programming to hundreds of thousands of girls through clubs and summer programmes.",
    fact: "Her TED talk \"Teach girls bravery, not perfection\" has been watched millions of times.",
    photo: "images/saujani.jpg", credit: "Katie Ichtertz Cordova · CC BY-SA 4.0 · Wikimedia Commons",
  },
  {
    id: "williams", group: "present", name: "Sunita Williams", years: "Born 1965",
    role: "NASA astronaut",
    clue: "Spacewalk record holder among women",
    contribution: "Has spent more time spacewalking than any other woman, and has commanded the International Space Station.",
    bio: "Sunita, whose father was from Gujarat, has spent more than 600 days in space across several missions, including a stay of over nine months in 2024–25.",
    fact: "In 2007 she ran the Boston Marathon on a treadmill aboard the space station.",
    photo: "images/williams.jpg", credit: "Robert Markowitz · Public domain · Wikimedia Commons",
  },
];
