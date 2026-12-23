import type { Destination } from "./destinations";

// Each entry is one day, including the arrival and departure days.
const plans: Record<string, string[]> = {
  santorini: [
    "Settle into Fira and follow the caldera path to a terrace for dinner.",
    "Walk the quiet lanes of Imerovigli and head to Oia in time for sunset.",
    "Take a sailing trip across the caldera, with time to swim.",
    "Pair the ruins at Akrotiri with an afternoon on the black sand at Perissa.",
    "Enjoy one last breakfast with a view before your transfer.",
  ],
  dubai: [
    "Arrive and take an evening walk along Dubai Marina.",
    "Explore Al Fahidi, cross the creek by abra and browse the souks.",
    "Spend the morning downtown and visit the Burj Khalifa observation deck.",
    "Keep the morning open before a late afternoon in the desert.",
    "Slow down with a beach day at Jumeirah and dinner by the water.",
    "Leave time for a café stop before heading to the airport.",
  ],
  maldives: [
    "Meet your onward transfer in Malé and settle into your island stay.",
    "Find a favorite stretch of beach and explore the lagoon.",
    "Join a guided snorkeling trip to see the reef.",
    "Take an easy day for a swim and a long lunch by the water.",
    "Try a paddleboard or kayak, then take a sunset cruise.",
    "Ask about a sandbank picnic or an excursion to a nearby island.",
    "Leave the day open for another swim and a final dinner on the beach.",
    "Return to Malé by boat or seaplane for your flight home.",
  ],
  alps: [
    "Arrive in Interlaken and stroll between the town’s two lakes.",
    "Take the train to Lauterbrunnen and walk through the waterfall valley.",
    "Ride up through Wengen toward Kleine Scheidegg for views of the Eiger.",
    "Spend the day on Lake Brienz, stopping at the village of Iseltwald.",
    "Explore Grindelwald and choose a mountain walk to suit the weather.",
    "Enjoy a bakery breakfast before your onward rail connection.",
  ],
  istanbul: [
    "Arrive and walk from Galata Tower down to the waterfront at Karaköy.",
    "Explore Sultanahmet, the Blue Mosque and the Basilica Cistern.",
    "Cross to Kadıköy for the food market and return by ferry at dusk.",
    "Pick up spices in Eminönü before your airport transfer.",
  ],
  amalfi: [
    "Settle into a coastal hotel and explore the narrow streets of Amalfi.",
    "Follow Positano’s stairways to the beach, stopping at ceramic shops.",
    "Head up to Ravello for its gardens and terraces above the sea.",
    "Take a coastal boat trip or settle into a quieter cove for the day.",
    "Visit the village of Atrani and leave the afternoon free for swimming.",
    "Take a final walk along the seafront before your transfer.",
  ],
  paris: [
    "Check in and walk along the Seine from Île de la Cité to the Louvre.",
    "Spend the morning in the Louvre, then cross the Tuileries for an evening near the Eiffel Tower.",
    "Visit Montmartre’s bakeries and artists’ square before dinner in the Marais.",
    "Start with coffee at a neighborhood café and head home.",
  ],
  cappadocia: [
    "Check in to a cave hotel and walk through Göreme at golden hour.",
    "Look out for balloons at sunrise, weather permitting, then explore the open-air museum.",
    "Visit Uçhisar and follow the Rose Valley trails in the afternoon.",
    "Leave time for a final Turkish breakfast before your flight.",
  ],
  rome: [
    "Start at Piazza Navona and wind through the lanes to the Pantheon.",
    "Spend the morning at the Colosseum and Roman Forum, then have lunch in Monti.",
    "Visit the Vatican Museums and cross the river for dinner in Trastevere.",
    "Stop at the Trevi Fountain before your departure.",
  ],
  barcelona: [
    "Explore the Gothic Quarter and stop for tapas in El Born.",
    "Visit the Sagrada Família and follow the façades along Passeig de Gràcia.",
    "Head up to Park Güell, then stroll through the squares of Gràcia.",
    "Try a beachside lunch in Barceloneta and visit Montjuïc for sunset.",
    "Browse a neighborhood market before heading to the airport.",
  ],
  bali: [
    "Travel inland to Ubud and settle in among the rice fields.",
    "Explore Ubud’s market, palace and garden cafés on foot.",
    "Take a morning walk through the terraces at Tegallalang.",
    "Visit the lakeside temple at Ulun Danu Beratan in the highlands.",
    "Move south to the coast and spend the afternoon by the sea.",
    "Follow the cliffs around Uluwatu and stay for sunset.",
    "Choose a final beach day or a Balinese cooking class.",
    "Leave time for breakfast and the drive to the airport.",
  ],
  antalya: [
    "Settle into your coastal hotel and walk along the beach.",
    "Wander through Kaleiçi and down to the old harbor.",
    "Swim at Konyaaltı and spend the afternoon on the promenade.",
    "Follow the coastal path to the Lower Düden waterfall.",
    "Choose a boat trip from the harbor or a leisurely day at your hotel.",
    "Explore the ancient city of Perge on a day trip.",
    "Save a day for the beach and one last dinner overlooking the sea.",
    "Meet your transfer to the airport.",
  ],
};

export function itinerary(place: Destination) {
  return plans[place.id] || [];
}

export function nights(place: Destination) {
  return Number.parseInt(place.duration, 10);
}

export const styleNames: Record<string, string> = {
  Beach: "Beach holiday", Nature: "Nature escape", City: "City break",
};
