/* ============================================================
   THE HUB — LORE DATA
   Edit this file to add new lore. Everything on the site is
   generated from it, so no other file needs to change.
   ============================================================ */

// Every era of the group, oldest first.
// "members" = who was in The Hub during that era.
// "leader"  = who led the group during that era.
const ERAS = [
  {
    id: "foundation",
    label: "Foundation – Year 3",
    short: "Foundation",
    title: "The Foundation",
    blurb: "Where it all began. Four founders, one group.",
    members: ["Taha", "Artin", "Roham", "Ethan"],
    leader: "Ethan → Roham"
  },
  {
    id: "y3",
    label: "Year 3 – Year 4",
    short: "Year 3",
    title: "The Shake-Up",
    blurb: "The founding line-up changes and Herbod arrives.",
    members: ["Herbod", "Roham", "Ethan"],
    leader: "Roham"
  },
  {
    id: "y4",
    label: "Year 4 – Year 5",
    short: "Year 4",
    title: "The Rebuild",
    blurb: "The group doubles in size with fresh faces.",
    members: ["David", "Heqian", "Herbod", "Roham", "Ethan", "Isaiah"],
    leader: "Roham (David in Term 2)"
  },
  {
    id: "y5",
    label: "Year 5 – Year 6",
    short: "Year 5",
    title: "A New Leader",
    blurb: "Musa takes charge and Pavly joins the ranks.",
    members: ["Pavly", "Musa", "Isaiah", "David", "Herbod", "Ethan", "Roham"],
    leader: "Musa"
  },
  {
    id: "y6",
    label: "Year 6 – Year 7",
    short: "Year 6",
    title: "The Expansion",
    blurb: "The biggest The Hub has ever been. Includes previous members.",
    members: [
      "Musa", "Isaiah", "David", "Herbod", "Ethan", "Roham",
      "Eric", "Peter", "Patrick", "Theo", "Harrison", "Pavly", "Joseph"
    ],
    leader: "Musa"
  }
];

// The leadership history.
const LEADERS = [
  {
    name: "Ethan",
    period: "Foundation – Year 2",
    note: "The very first leader of The Hub."
  },
  {
    name: "Roham",
    period: "Year 2 – Year 4",
    note: "Led through the middle years. In Year 4 he held the role for Terms 1, 3 and 4.",
    sub: { name: "David", period: "Year 4, Term 2", note: "Stepped up to lead for a single term." }
  },
  {
    name: "Musa",
    period: "Year 5 – Current",
    note: "The current leader of The Hub.",
    current: true
  }
];
