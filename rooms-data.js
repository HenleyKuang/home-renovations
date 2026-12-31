// Calibrated architectural & renovation dataset (100% location/address-free).
// Scale calibrated directly against the physical 140.75" W × 81.00" H Living Room Media Wall.

export const ROOMS = {
  overview: {
    id: "overview",
    label: "Whole Home",
    floor: "all",
    title: "2-Story Home — 3BR / 2BA + Alfresco Patio",
    dims: "~1,110 sq ft interior · 22' 5\" × 23' 6\" footprint + 194 sq ft Patio",
    status: "done",
    statusText: "1 Active Build · 1 In Planning",
    camera: { pos: [565, 430, 565], target: [140, 102, 118] },
    summary:
      "Full-scale 3D architectural model calibrated directly from the 2-story floor plan and your physical 140.75\" living room media wall measurement. Orbit freely, explode the 2nd floor, or click any room to compare stock photos against completed and planned renovations.",
    photos: [
      { src: "assets/photos/living-media-wall-after.jpg", label: "After — Living Room Media Wall" },
      { src: "assets/photos/great-room-kitchen-before.jpg", label: "Stock — Great Room & Kitchen" },
      { src: "assets/photos/floorplan-2story-clean.jpg", label: "2-Story Architectural Layout" },
      { src: "assets/photos/alfresco-patio-before.jpg", label: "Stock — Alfresco Courtyard" }
    ],
    specs: [
      "<strong>First Floor (~555 sq ft + Patio):</strong> Open beamed Living &amp; Dining Great Room (<code>11' 4\" × 22' 10\"</code>), completed <code>140.75\" × 81.00\"</code> Media Wall, U-shaped Kitchen w/ 2-stool Peninsula, Full Bath #1, Under-Stair Laundry, L-staircase, and fenced Redwood &amp; Paver Alfresco Patio w/ Shed.",
      "<strong>Second Floor (~555 sq ft + Balcony):</strong> Primary Bedroom (<code>10' 11\" × 10' 10\"</code>) w/ dual closets &amp; private <code>11' 8\" × 3' 8\"</code> pergola balcony, Bedroom 2 (<code>8' 10\" × 10' 3\"</code>), Bedroom 3 (<code>11' 0\" × 9' 11\"</code>), and Full Bath #2 w/ walk-in stone shower.",
      "<strong>Live Renovation Toggle:</strong> Use the top toolbar to switch the 3D house between <strong>Stock (Before)</strong>, <strong>Current (Media Wall Installed)</strong>, and <strong>+ Planned Kitchen Two-Tone White Oak Remodel</strong>."
    ],
    cta: { href: "./media-wall/index.html", text: "Open Dedicated Media Wall 3D & Cut Planner →" }
  },

  living: {
    id: "living",
    label: "Living & Media Wall",
    floor: 1,
    title: "Living Room & Custom Built-In Media Wall",
    dims: "11' 4\" W × 14' 1\" D living zone · Media Wall: 140.75\" W × 81.00\" H",
    status: "done",
    statusText: "Installed (Final Finishing)",
    camera: { pos: [262, 62, 205], target: [138, 44, 168] },
    summary:
      "Replaced the stock glass console and round mirror along the 140.75\" central core wall (under the 81.00\" dropped beam soffit) with a floor-standing 2×2 Meble Onyx white marble-veined console stack wrapped in a 45°-mitered IKEA EKBACKEN light-oak waterfall countertop, right-side Art3d fluted wood slat panels, 2-coat Color Atelier mineral limewash, and a centered 65\" onn. The Fresco Art Gallery TV.",
    photos: [
      { src: "assets/photos/living-media-wall-after.jpg", label: "Target / Installed — Custom Media Wall" },
      { src: "assets/photos/media-wall-before.jpg", label: "Stock Before — 140.75\" Core Wall" },
      { src: "assets/photos/living-entry-before.jpg", label: "Stock Before — Entry & Front Window" },
      { src: "assets/photos/living-seating-before.jpg", label: "Stock Before — Beamed Ceiling & Sofa Wall" }
    ],
    specs: [
      "<strong>2×2 Console + Waterfall Wrap:</strong> 4× Meble Onyx 69\" Matte White stands (<code>137.80\" W × 23.60\" H × 12.60\" D</code>) wrapped in <code>1.125\"</code> IKEA EKBACKEN Light Oak top &amp; 45° waterfall legs (<code>140.05\" W × 24.73\" H × 12.75\" D</code>).",
      "<strong>Wall Finishes:</strong> Right <code>48.0\" × 56.28\"</code> trimmed Art3d oak acoustic slats; Left <code>93.0\" × 56.5\"</code> bay painted with Color Atelier Lime Paint (Coat 1 <code>Linen Beige #E0CFBA</code> + Coat 2 <code>Habitat #EBE1CB</code>).",
      "<strong>Mounted Art TV:</strong> Walmart <code>onn.</code> 65\" The Fresco 4K Art TV (<code>59.1\" × 34.5\" × 1.6\"</code>) mounted on 1-piece scissor hanger with <code>1/4\"-20</code> SnapToggles (<code>~8\"</code> top / <code>~13\"</code> bottom breathing room).",
      "<strong>Remaining Punch List:</strong> 2-coat Titebond III 45° waterfall miter glue-up (unglued from consoles), custom <code>~1/2\"–5/8\"</code> wood rear wall spacers, and rear-gap <code>24V</code> COB warm-white LED diffuser channel."
    ],
    cta: { href: "./media-wall/index.html", text: "Open Full Media Wall Cut List & Exploded 3D Joinery →" }
  },

  kitchen: {
    id: "kitchen",
    label: "Kitchen & Peninsula",
    floor: 1,
    title: "U-Shaped Kitchen & Two-Tone White Oak Remodel",
    dims: "11' 3\" W × 7' 6\" D + Hallway Fridge/Pantry · 63\" 2-Stool Peninsula",
    status: "plan",
    statusText: "In Planning (< $5,000 DIY)",
    camera: { pos: [215, 68, 86], target: [68, 42, 46] },
    summary:
      "Compact U-shaped kitchen with a 2-stool peninsula opening to the dining room under an 81\" dropped white ceiling beam. Toggle '+ Planned Kitchen Remodel' in the top bar to preview refacing the ~15–17 lower fronts in rift white oak beveled-Shaker while keeping the white upper cabinets, upgrading to a wide single-bowl workstation sink, and swapping to warm quartz/matte counters and brass dome pendants.",
    photos: [
      { src: "assets/photos/kitchen-peninsula-before.jpg", label: "Stock — Peninsula & Dropped White Beam" },
      { src: "assets/photos/kitchen-u-layout-before.jpg", label: "Stock — U-Layout, Sink & Range" },
      { src: "assets/photos/kitchen-to-dining-before.jpg", label: "Stock — View Across Peninsula to Dining" }
    ],
    specs: [
      "<strong>Two-Tone White Oak Lowers:</strong> Keep existing framed boxes &amp; ~14 white Shaker uppers; reface ~15–17 lower doors/drawers + peninsula side/toe-kicks in full-overlay 5-piece beveled-Shaker rift white oak w/ Blum Compact Blumotion hinges &amp; brushed brass pulls.",
      "<strong>Workstation Sink Upgrade:</strong> Widest straight-walled tight-radius single-bowl stainless workstation sink (<code>~7.5\"–8\"</code> depth) fitting existing sink base with zero divider notching.",
      "<strong>Countertop &amp; Backsplash Finalists:</strong> Prefab warm-white quartz (NSF/ANSI 51 + GREENGUARD Gold, zero PFAS sealers) vs. DIY matte laminate, paired with warm-white ceramic subway tile.",
      "<strong>Lighting &amp; Peninsula Extension:</strong> Keep dropped white beam untouched; swap 2 chrome pendants to warm brass/white domes, <code>3000K</code> recessed cans, dotless under-cabinet LEDs, and <code>+2.5\"</code> overhang flush with beam pilaster."
    ]
  },

  dining: {
    id: "dining",
    label: "Dining Room",
    floor: 1,
    title: "Beamed Dining Area & Patio Slider",
    dims: "11' 4\" W × 8' 9\" D · Open to Kitchen Peninsula & Living Room",
    status: "base",
    statusText: "Baseline + Mini-Split Added",
    camera: { pos: [152, 66, 138], target: [212, 44, 48] },
    summary:
      "Bright north-east dining zone beneath exposed white ceiling beams and a 10-light brass-and-black Sputnik chandelier, bridging the kitchen breakfast bar, the hallway pantry door, and the wide sliding glass door out to the redwood patio deck.",
    photos: [
      { src: "assets/photos/dining-patio-slider-before.jpg", label: "Stock — Dining Table & Patio Slider" },
      { src: "assets/photos/great-room-kitchen-before.jpg", label: "Stock — Dining, Pantry Door & Peninsula" },
      { src: "assets/photos/dining-living-before.jpg", label: "Stock — Looking South Across Great Room" }
    ],
    specs: [
      "<strong>Architecture:</strong> Continuous hardwood plank flooring, exposed white ceiling rafters (<code>~96\"</code> ceiling), and wide 2-panel sliding glass patio door.",
      "<strong>Climate Upgrade:</strong> Wall-mounted Daikin Inverter mini-split unit installed on the dining wall adjacent to the kitchen beam pilaster.",
      "<strong>Sightline Connection:</strong> Sits directly between the EKBACKEN light-oak media wall wrap and the planned white-oak kitchen peninsula lowers."
    ]
  },

  patio: {
    id: "patio",
    label: "Alfresco Patio",
    floor: 1,
    title: "Alfresco Redwood Deck, Paver Courtyard & Shed",
    dims: "23' 4\" W × 8' 4\" D (~194 sq ft) · Fenced Private Courtyard",
    status: "base",
    statusText: "Stock Baseline",
    camera: { pos: [42, 118, -145], target: [150, 32, -38] },
    summary:
      "Private north-facing enclosed outdoor courtyard featuring a step-out redwood plank deck off the dining room slider, herringbone brick-paver lounge patio, full-perimeter redwood privacy fencing with rear gate, and a built-in corner storage shed.",
    photos: [
      { src: "assets/photos/alfresco-patio-before.jpg", label: "Stock — Redwood Deck & Paver Courtyard" },
      { src: "assets/photos/dining-patio-slider-before.jpg", label: "Stock — Indoor-Outdoor Slider Connection" }
    ],
    specs: [
      "<strong>Zones:</strong> Raised redwood plank landing deck (<code>~10' 8\" × 3' 10\"</code>) stepping down onto herringbone terracotta/charcoal pavers.",
      "<strong>Storage &amp; Access:</strong> Enclosed corner utility shed (<code>~2' 8\" × 4' 2\"</code>) plus rear gate access along the north fence line."
    ]
  },

  bath1: {
    id: "bath1",
    label: "1st Floor Bath & Laundry",
    floor: 1,
    title: "First-Floor Full Bathroom & Under-Stair Laundry",
    dims: "Bath 1: 4' 3\" × 6' 8\" · Under-Stair Laundry: 4' 5\" × 4' 8\"",
    status: "base",
    statusText: "Stock Baseline",
    camera: { pos: [26, 148, 222], target: [86, 38, 174] },
    summary:
      "Tucked cleanly behind the 140.75\" living room media wall core sits a full downstairs bathroom with a Calacatta marble-porcelain walk-in shower, directly across the west hallway from the sloped under-stair laundry closet housing full-size side-by-side laundry machines.",
    photos: [
      { src: "assets/photos/bath-first-floor-before.jpg", label: "Stock — 1st Floor Full Bath & Marble Shower" },
      { src: "assets/photos/laundry-under-stairs-before.jpg", label: "Stock — Under-Stair Washer & Dryer Closet" }
    ],
    specs: [
      "<strong>First-Floor Full Bath:</strong> Large-format white/charcoal Calacatta porcelain shower walls w/ clear glass door, compact white vanity w/ vessel-ledge sink, and recessed wall storage.",
      "<strong>Under-Stair Laundry:</strong> Side-by-side top-load washer + front-load dryer with two wall-mounted shelves under the L-staircase slope."
    ]
  },

  primary: {
    id: "primary",
    label: "Primary Suite & Balcony",
    floor: 2,
    title: "Primary Bedroom & Pergola Balcony",
    dims: "10' 11\" W × 10' 10\" D + Dual Closets + 11' 8\" × 3' 8\" Balcony",
    status: "base",
    statusText: "2nd Floor · Stock Baseline",
    camera: { pos: [256, 182, 118], target: [204, 138, 30] },
    summary:
      "North-east upstairs primary suite with dual reach-in closets (along the west and south walls), recessed LED downlights, a 5-blade dark walnut ceiling fan, and wide sliding glass doors opening onto a private wood-slat pergola balcony.",
    photos: [
      { src: "assets/photos/primary-bedroom-before.jpg", label: "Stock — Primary Bedroom & Balcony Slider" },
      { src: "assets/photos/primary-balcony-before.jpg", label: "Stock — Private Pergola Balcony" }
    ],
    specs: [
      "<strong>Storage:</strong> Two separate reach-in closets totaling over <code>11 linear feet</code> of hanging width.",
      "<strong>Private Balcony:</strong> <code>11' 8\" × 3' 8\"</code> wood-decked balcony enclosed by a solid gray privacy parapet wall and open overhead pergola rafters."
    ]
  },

  bedrooms23: {
    id: "bedrooms23",
    label: "Bedrooms 2 & 3",
    floor: 2,
    title: "Upstairs Bedrooms 2 (NW) & 3 (SE)",
    dims: "Bedroom 2: 8' 10\" × 10' 3\" · Bedroom 3: 11' 0\" × 9' 11\"",
    status: "base",
    statusText: "2nd Floor · Stock Baseline",
    camera: { pos: [38, 232, 245], target: [152, 136, 140] },
    summary:
      "Two bright secondary upstairs bedrooms with continuous hardwood floors, recessed ceiling lighting, 5-blade wood ceiling fans, and dedicated reach-in wall closets.",
    photos: [
      { src: "assets/photos/bedroom-2-before.jpg", label: "Stock — Bedroom 2 (North-West)" },
      { src: "assets/photos/bedroom-3-before.jpg", label: "Stock — Bedroom 3 (South-East)" }
    ],
    specs: [
      "<strong>Bedroom 2 (North-West):</strong> <code>8' 10\" × 10' 3\"</code> clear floor area + east-wall reach-in closet and wide north window.",
      "<strong>Bedroom 3 (South-East):</strong> <code>11' 0\" × 9' 11\"</code> clear floor area + north-wall closet and wide south window."
    ]
  },

  bath2: {
    id: "bath2",
    label: "2nd Floor Bath",
    floor: 2,
    title: "Second-Floor Full Bathroom",
    dims: "4' 7\" W × 9' 11\" D + Hall Linen Closet (CL)",
    status: "base",
    statusText: "2nd Floor · Stock Baseline",
    camera: { pos: [96, 206, 152], target: [98, 136, 232] },
    summary:
      "Spacious upstairs hall bathroom featuring a full-width travertine/stone-tile walk-in shower with dual recessed shampoo niches, sliding glass doors, a floating light-wood vanity, and a wide mirrored medicine cabinet.",
    photos: [
      { src: "assets/photos/bath-second-floor-before.jpg", label: "Stock — 2nd Floor Walk-In Shower & Floating Vanity" }
    ],
    specs: [
      "<strong>Walk-In Shower:</strong> Full <code>55\"</code> width stone-look tile enclosure with dual recessed wall niches and frameless bypass glass doors.",
      "<strong>Vanity &amp; Storage:</strong> Floating wood-grain vanity w/ integrated white rectangular sink top, over-toilet wall cabinet, triple mirror cabinet, and adjacent hallway linen closet (<code>CL</code>)."
    ]
  }
};
