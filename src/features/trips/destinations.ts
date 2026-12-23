export const destinations = [
  {
    id: "santorini", name: "Santorini", region: "Greece", style: "Beach",
    duration: "4 nights", title: "Clifftop villages and the caldera",
    description: "Follow the clifftop path from Fira toward Oia, then spend a slow afternoon on the black sand at Perissa. Ask us about a stay near the beach or a room overlooking the caldera.",
    highlights: ["Oia at sunset", "Perissa Beach", "Caldera cruise"],
  },
  {
    id: "dubai", name: "Dubai", region: "United Arab Emirates", style: "City",
    duration: "5 nights", title: "From the creek to the desert",
    description: "Cross Dubai Creek by abra and wander the souks before heading downtown for the skyline. Leave a day for a desert excursion or a swim at Jumeirah.",
    highlights: ["Dubai Creek", "Burj Khalifa", "Desert sunset"],
  },
  {
    id: "maldives", name: "Maldives", region: "Indian Ocean", style: "Beach",
    duration: "7 nights", title: "A week on island time",
    description: "Step from your villa into the lagoon, snorkel along a house reef and take a sunset boat ride. We can compare meal plans and island transfers alongside the room price.",
    highlights: ["Reef snorkeling", "Lagoon swimming", "Island transfers"],
  },
  {
    id: "alps", name: "Swiss Alps", region: "Switzerland", style: "Nature",
    duration: "5 nights", title: "Through the Alps by rail",
    description: "Base yourself in the Bernese Oberland and ride the mountain railway past green pastures and snowy peaks. Pair a walk in Lauterbrunnen with a day on Lake Brienz.",
    highlights: ["Jungfrau railway", "Lauterbrunnen", "Lake Brienz"],
  },
  {
    id: "istanbul", name: "Istanbul", region: "Türkiye", style: "City",
    duration: "3 nights", title: "A weekend on the Bosphorus",
    description: "Start among the courtyards and domes of Sultanahmet. Ride the ferry to Kadıköy for lunch, browse the markets and head back across the Bosphorus at dusk.",
    highlights: ["Sultanahmet", "Kadıköy market", "Bosphorus ferry"],
  },
  {
    id: "amalfi", name: "Amalfi Coast", region: "Italy", style: "Beach",
    duration: "5 nights", title: "Village hopping on the coast",
    description: "Spend a morning on the steps of Positano before heading down to the water. Work a day in Ravello’s gardens and a boat trip along the coast into your stay.",
    highlights: ["Positano", "Ravello gardens", "Coastal boat trip"],
  },
  {
    id: "paris", name: "Paris", region: "France", style: "City",
    duration: "3 nights", title: "Paris on foot",
    description: "Set out early for the bakeries of Montmartre, follow the Seine past the Louvre and leave an evening free to see the Eiffel Tower light up.",
    highlights: ["Montmartre", "Louvre Museum", "Seine river walk"],
  },
  {
    id: "cappadocia", name: "Cappadocia", region: "Türkiye", style: "Nature",
    duration: "3 nights", title: "Sunrise over the valleys",
    description: "Wake up in a cave hotel, watch the balloons drift above Göreme when weather allows, and follow the trails through Rose Valley in the late afternoon.",
    highlights: ["Göreme", "Rose Valley", "Cave hotels"],
  },
  {
    id: "rome", name: "Rome", region: "Italy", style: "City",
    duration: "3 nights", title: "Rome, one piazza at a time",
    description: "Combine the Colosseum and Vatican Museums with afternoons in Monti and long dinners in Trastevere.",
    highlights: ["Colosseum", "Vatican Museums", "Trastevere"],
  },
  {
    id: "barcelona", name: "Barcelona", region: "Spain", style: "City",
    duration: "4 nights", title: "Gaudí, tapas and the sea",
    description: "Split your days between Gaudí’s buildings, the shaded squares of Gràcia and the shore at Barceloneta.",
    highlights: ["Sagrada Família", "Park Güell", "Barceloneta"],
  },
  {
    id: "bali", name: "Bali", region: "Indonesia", style: "Nature",
    duration: "7 nights", title: "From rice terraces to the ocean",
    description: "Start in the green hills around Ubud, visit a lakeside temple and spend your last few days by the ocean.",
    highlights: ["Ubud", "Lake Beratan", "Uluwatu"],
  },
  {
    id: "antalya", name: "Antalya", region: "Türkiye", style: "Beach",
    duration: "7 nights", title: "A week on the Turkish Riviera",
    description: "Pair a beach hotel with a day in the old harbor and a visit to the Düden waterfalls.",
    highlights: ["Kaleiçi", "Konyaaltı", "Düden waterfalls"],
  },
];

export type Destination = (typeof destinations)[number];

export function matchesPlace(place: Destination, query: string) {
  const text = [place.name, place.region, place.region === "Türkiye" ? "Turkey" : "", ...place.highlights].join(" ");
  return text.toLowerCase().includes(query.trim().toLowerCase());
}

export function photo(id: string) {
  return "/images/" + id + ".webp";
}
