"""Cultural Heritage and Local Guide Agent."""
import logging
from typing import Dict, List

from app.schemas.heritage import (
    CulturalEtiquetteRule,
    CulinaryHighlight,
    HeritageGuideResponse,
    TransitGuidance,
    UsefulPhrase
)
from app.schemas.trip import TripCreate

logger = logging.getLogger("tripmind.agent.heritage_guide")


class HeritageGuideAgent:
    """Provides authentic, localized cultural etiquette, culinary specialties, transit advice, and phrases."""

    def generate(self, trip_id: str, trip_spec: TripCreate) -> HeritageGuideResponse:
        dest_name = trip_spec.destinations[0].name if trip_spec.destinations else "India"
        dest_lower = dest_name.lower()

        # Default Indian national emergency contacts
        emergency_contacts = {
            "National Emergency / Police": "112",
            "Tourist Helpline (Toll-Free 24/7)": "1363",
            "Ambulance / Medical Emergency": "102",
            "Women Helpline": "1091",
            "Railway Protection Force (RPF)": "139"
        }

        # Destination-specific knowledge bases
        if "jaipur" in dest_lower or "rajasthan" in dest_lower:
            return self._jaipur_guide(trip_id, dest_name, emergency_contacts)
        elif "varanasi" in dest_lower or "kashi" in dest_lower:
            return self._varanasi_guide(trip_id, dest_name, emergency_contacts)
        elif "goa" in dest_lower:
            return self._goa_guide(trip_id, dest_name, emergency_contacts)
        elif "kerala" in dest_lower or "munnar" in dest_lower or "kochi" in dest_lower:
            return self._kerala_guide(trip_id, dest_name, emergency_contacts)
        elif "agra" in dest_lower:
            return self._agra_guide(trip_id, dest_name, emergency_contacts)
        elif "mumbai" in dest_lower:
            return self._mumbai_guide(trip_id, dest_name, emergency_contacts)
        else:
            return self._general_india_guide(trip_id, dest_name, emergency_contacts)

    def _jaipur_guide(self, trip_id: str, dest_name: str, contacts: Dict[str, str]) -> HeritageGuideResponse:
        return HeritageGuideResponse(
            trip_id=trip_id,
            destination=dest_name,
            overview="Jaipur, the UNESCO World Heritage 'Pink City', combines royal Rajput fortresses, vibrant handicraft bazaars, and legendary culinary heritage. Respect local temple sanctums and heritage conservation rules while exploring.",
            etiquette_rules=[
                CulturalEtiquetteRule(
                    category="Temple & Monument Decorum",
                    title="Footwear Protocol at Haveli Temples",
                    description="Remove footwear outside temple complexes (e.g., Govind Dev Ji, Birla Mandir). Shoe storage stalls are available at entrance gates for a nominal tip (₹10-20).",
                    is_strict=True,
                    tip="Wear slip-on shoes and carry socks, as open marble courtyards heat up under direct sun."
                ),
                CulturalEtiquetteRule(
                    category="Attire & Modesty",
                    title="Modest Heritage Attire",
                    description="Dress modestly when visiting active places of worship and royal residences. Ensure shoulders and knees are covered.",
                    is_strict=True,
                    tip="Carry a light cotton scarf or dupatta for sun protection and head covering if requested."
                ),
                CulturalEtiquetteRule(
                    category="Photography",
                    title="ASI Monument Photography Regulations",
                    description="Handheld photography is allowed at Amber Fort, City Palace, and Jantar Mantar. Tripods and commercial video equipment require prior written permission from the Archaeological Survey of India (ASI).",
                    is_strict=False,
                    tip="Respect private residential areas inside the City Palace quarters."
                )
            ],
            culinary_highlights=[
                CulinaryHighlight(
                    name="Dal Baati Churma",
                    type="Royal Rajasthani Cuisine",
                    description="Baked wheat dough dumplings (baati) immersed in pure ghee, served with spicy mixed lentil dal and sweet crushed wheat churma.",
                    recommended_locality="Chokhi Dhani or Laxmi Mishthan Bhandar (LMB), Johari Bazaar",
                    dietary="Pure Vegetarian"
                ),
                CulinaryHighlight(
                    name="Pyaaz Ki Kachori",
                    type="Legendary Street Snack",
                    description="Crisp, flaky deep-fried pastry stuffed with a spiced onion filling, best paired with tamarind and mint chutneys.",
                    recommended_locality="Rawat Mishthan Bhandar, Station Road",
                    dietary="Vegetarian"
                ),
                CulinaryHighlight(
                    name="Creamy Clay-Cup Lassi",
                    type="Traditional Beverage",
                    description="Thick, chilled sweet curd lassi served in traditional earthenware kulhad with a rich layer of clotted cream (malai).",
                    recommended_locality="Lassiwala (Shop 312, since 1944), MI Road",
                    dietary="Vegetarian (Dairy)"
                ),
                CulinaryHighlight(
                    name="Paneer & Mawa Ghevar",
                    type="Traditional Confectionery",
                    description="Honeycomb-textured festive disc-shaped dessert soaked in cardamom saffron sugar syrup and topped with rabri.",
                    recommended_locality="Sambhar Fini & LMB, Johari Bazaar",
                    dietary="Vegetarian"
                )
            ],
            transit_guidance=[
                TransitGuidance(
                    mode="E-Rickshaws & Auto-Rickshaws",
                    tip="Ideal for navigating narrow lanes of the Walled Pink City (Johari, Bapu, and Tripolia Bazaars). Agree on a fixed fare before boarding or ask for the digital meter.",
                    payment_method="UPI / Cash (₹50-150 within city walls)",
                    safety_note="Keep belongings secured inside the vehicle in crowded intersections."
                ),
                TransitGuidance(
                    mode="App-Based Cabs (Uber / Ola)",
                    tip="Best for visiting elevated hill forts such as Amber Fort, Jaigarh, and Nahargarh. Book return cabs ahead of sunset as cellular network coverage can be spotty at Nahargarh heights.",
                    payment_method="UPI / In-app payment"
                )
            ],
            useful_phrases=[
                UsefulPhrase(phrase="Khamma Ghani", meaning="Greetings / Welcome (Traditional Rajasthani)", pronunciation="Kham-maa Gha-nee"),
                UsefulPhrase(phrase="Kitna hua?", meaning="How much does this cost?", pronunciation="Kit-naa hu-aa?"),
                UsefulPhrase(phrase="Thoda kam kijiye", meaning="Please make it a little cheaper", pronunciation="Tho-daa kam kee-ji-ye"),
                UsefulPhrase(phrase="Dhanyavaad / Shukriya", meaning="Thank you", pronunciation="Dhan-ya-vaad")
            ],
            emergency_contacts=contacts
        )

    def _varanasi_guide(self, trip_id: str, dest_name: str, contacts: Dict[str, str]) -> HeritageGuideResponse:
        return HeritageGuideResponse(
            trip_id=trip_id,
            destination=dest_name,
            overview="Varanasi (Kashi) is one of the world's oldest continuously inhabited sacred cities. Its spiritual center unfolds along the historic ghats of the Ganges River, requiring respectful observation of age-old rituals.",
            etiquette_rules=[
                CulturalEtiquetteRule(
                    category="Cremation Ghat Protocols",
                    title="Strict No-Photography at Manikarnika & Harishchandra Ghats",
                    description="Photography of funeral pyres and cremation ceremonies is strictly forbidden out of respect for grieving families. Keep cameras and phones stowed away.",
                    is_strict=True,
                    tip="Politely decline unauthorized touts claiming to charge fees for viewing pyres from terraces."
                ),
                CulturalEtiquetteRule(
                    category="Temple Security & Sanctum",
                    title="Kashi Vishwanath Corridor Protocols",
                    description="Strict security screening applies at Kashi Vishwanath. Mobile phones, electronic items, leather belts, and cigarettes must be deposited in official lockers before entry.",
                    is_strict=True,
                    tip="Carry physical Government ID (Aadhaar or Passport) for temple corridor security entrance."
                )
            ],
            culinary_highlights=[
                CulinaryHighlight(
                    name="Tamatar Chaat & Palak Chaat",
                    type="Signature Varanasi Chaat",
                    description="Mashed spiced tomatoes with cashews, hing, ginger, and sugar syrup, served piping hot in earthenware earthen cups.",
                    recommended_locality="Kashi Chaat Bhandar, Godowlia Crossing",
                    dietary="Pure Vegetarian"
                ),
                CulinaryHighlight(
                    name="Malaiyyo (Winter Cloud Dessert)",
                    type="Winter Delicacy",
                    description="Feather-light frothy milk foam infused with saffron, cardamom, and topped with slivered pistachios and almonds.",
                    recommended_locality="Thatheri Bazaar, Chaukhamba",
                    dietary="Vegetarian (Dairy)"
                ),
                CulinaryHighlight(
                    name="Banarasi Paan",
                    type="Digestive Betel Preparation",
                    description="Paan leaf filled with gulkand (rose petal preserve), sweet fennel, menthol, and supari.",
                    recommended_locality="Keshav Tambool Bhandar, Ravidas Gate",
                    dietary="Vegetarian"
                )
            ],
            transit_guidance=[
                TransitGuidance(
                    mode="Ganga Morning & Evening Boat Rides",
                    tip="A sunrise boat ride from Assi Ghat to Dashashwamedh Ghat offers the quintessential Kashi experience. Hand-rowed wooden boats offer serene silence; agree on a total boat price upfront before boarding.",
                    payment_method="Cash / UPI (₹300-800 for 1-hour private boat)",
                    safety_note="Ensure government-approved life jackets are on board."
                ),
                TransitGuidance(
                    mode="Gali Walking",
                    tip="The maze of ancient pedestrian alleys (galis) behind the ghats is impassable by car or auto. Wear sturdy walking shoes and follow the river flow to orient yourself.",
                    payment_method="Free"
                )
            ],
            useful_phrases=[
                UsefulPhrase(phrase="Har Har Mahadev", meaning="Universal greeting and auspicious hail in Kashi", pronunciation="Har Har Ma-haa-dev"),
                UsefulPhrase(phrase="Ghat kis taraf hai?", meaning="Which direction is the river ghat?", pronunciation="Ghaat kis ta-raf hai?"),
                UsefulPhrase(phrase="Shukriya", meaning="Thank you", pronunciation="Shook-ree-yaa")
            ],
            emergency_contacts=contacts
        )

    def _goa_guide(self, trip_id: str, dest_name: str, contacts: Dict[str, str]) -> HeritageGuideResponse:
        return HeritageGuideResponse(
            trip_id=trip_id,
            destination=dest_name,
            overview="Goa blends Portuguese colonial history, UNESCO World Heritage cathedrals, coastal beaches, and Konkani culinary traditions. Transition respectfully between beach relaxation and sacred heritage.",
            etiquette_rules=[
                CulturalEtiquetteRule(
                    category="Heritage Churches",
                    title="Attire in Old Goa Basilicas",
                    description="Beachwear, sleeveless singlets, and short shorts are strictly prohibited inside the Basilica of Bom Jesus and Sé Cathedral. Cover shoulders and knees.",
                    is_strict=True,
                    tip="Silence mobile phones and refrain from flash photography in the presence of relics."
                ),
                CulturalEtiquetteRule(
                    category="Beach & Environmental",
                    title="Plastic-Free Beaches & Swimming Flags",
                    description="Single-use plastic and glass bottles on beaches are heavily fined by Goa Tourism. Observe red flag warning zones indicating dangerous rip currents.",
                    is_strict=True
                )
            ],
            culinary_highlights=[
                CulinaryHighlight(
                    name="Goan Fish Curry Thali",
                    type="Coastal Konkan Staple",
                    description="Kingfish or Pomfret simmered in a coconut milk and kokum gravy, served with red unpolished rice, fried fish, and kismoor.",
                    recommended_locality="Ritz Classic (Panjim) or Fisherman's Wharf",
                    dietary="Seafood"
                ),
                CulinaryHighlight(
                    name="Bebinca",
                    type="Traditional Indo-Portuguese Cake",
                    description="Multi-layered rich dessert baked with coconut milk, egg yolks, sugar, and nutmeg.",
                    recommended_locality="Pasteleria bakeries, Fontainhas Latin Quarter",
                    dietary="Vegetarian (Contains Egg)"
                )
            ],
            transit_guidance=[
                TransitGuidance(
                    mode="Self-Drive Scooter / Gearless Scooter",
                    tip="Most popular way to explore coastal Goa. A valid physical Driving Licence and helmet are mandatory for both driver and pillion passenger.",
                    payment_method="Cash / UPI (₹350-600/day plus fuel)",
                    safety_note="Traffic police enforce strict zero-tolerance drunk driving checks."
                ),
                TransitGuidance(
                    mode="GoaMiles App & Tourist Cabs",
                    tip="Use the government-backed GoaMiles app for standardized point-to-point fares.",
                    payment_method="In-App UPI / Card"
                )
            ],
            useful_phrases=[
                UsefulPhrase(phrase="Dev borem korum", meaning="Thank you / God bless you (Konkani)", pronunciation="Dev bo-rem ko-room"),
                UsefulPhrase(phrase="Kitem chollam?", meaning="What's going on / How are things?", pronunciation="Kee-tem chol-laam?")
            ],
            emergency_contacts=contacts
        )

    def _kerala_guide(self, trip_id: str, dest_name: str, contacts: Dict[str, str]) -> HeritageGuideResponse:
        return HeritageGuideResponse(
            trip_id=trip_id,
            destination=dest_name,
            overview="Kerala ('God's Own Country') is renowned for its tranquil palm-fringed backwaters, misty Western Ghat tea plantations, Kathakali performing arts, and Ayurvedic healing traditions.",
            etiquette_rules=[
                CulturalEtiquetteRule(
                    category="Traditional Hindu Temples",
                    title="Temple Dress Codes in Kerala",
                    description="Historic Kerala temples (such as Padmanabhaswamy and Guruvayur) require men to enter bare-chested wearing a traditional white Mundu (dhoti) and women in traditional sarees or salwar.",
                    is_strict=True,
                    tip="Non-Hindus are restricted to outer temple precincts in select ancient sanctums."
                )
            ],
            culinary_highlights=[
                CulinaryHighlight(
                    name="Appam with Vegetable / Chicken Stew",
                    type="Traditional Kerala Breakfast",
                    description="Fermented rice batter pancakes with soft fluffy centers and lace-like crisp edges, paired with aromatic coconut milk stew.",
                    recommended_locality="Fort Kochi cafes & local heritage homestays",
                    dietary="Vegetarian / Non-Vegetarian"
                ),
                CulinaryHighlight(
                    name="Karimeen Pollichathu",
                    type="Backwater Specialty",
                    description="Pearl spot fish marinated in spicy shallot-chilli masala and slow-cooked wrapped inside fresh green banana leaves.",
                    recommended_locality="Alleppey & Kumarakom lakeside restaurants",
                    dietary="Seafood"
                )
            ],
            transit_guidance=[
                TransitGuidance(
                    mode="State Water Transport Ferries (SWTD)",
                    tip="Incredible and dirt-cheap public backwater ferries running between Alleppey, Kottayam, and village backwater islands for just ₹10-25.",
                    payment_method="Cash at ticket counter",
                    safety_note="A genuine local alternative to expensive private day-cruise boats."
                )
            ],
            useful_phrases=[
                UsefulPhrase(phrase="Namaskaram", meaning="Hello / Greetings (Malayalam)", pronunciation="Na-mas-kaa-ram"),
                UsefulPhrase(phrase="Nanni", meaning="Thank you", pronunciation="Nan-nee")
            ],
            emergency_contacts=contacts
        )

    def _agra_guide(self, trip_id: str, dest_name: str, contacts: Dict[str, str]) -> HeritageGuideResponse:
        return HeritageGuideResponse(
            trip_id=trip_id,
            destination=dest_name,
            overview="Agra houses the magnificent Taj Mahal and Agra Fort, monumental treasures of Mughal architecture and UNESCO World Heritage sites.",
            etiquette_rules=[
                CulturalEtiquetteRule(
                    category="Taj Mahal Security Restrictions",
                    title="Prohibited Items at Taj Mahal Gates",
                    description="Taj Mahal operates airport-grade security. Prohibited items: Food, cigarettes/lighters, chewing gum, power banks, chargers, tripods, books, and large backpacks. Deposit them in cloakrooms before queuing.",
                    is_strict=True,
                    tip="The Taj Mahal is CLOSED every Friday for prayers."
                )
            ],
            culinary_highlights=[
                CulinaryHighlight(
                    name="Agra Petha",
                    type="Iconic Mughal Sweet",
                    description="Translucent crystallized candy crafted from white ash gourd pumpkin, available in classic kesar, paan, and anguri flavors.",
                    recommended_locality="Panchi Petha (look for authentic original outlets near Sadar Bazaar)",
                    dietary="Pure Vegetarian"
                ),
                CulinaryHighlight(
                    name="Bedai & Jalebi",
                    type="Agra Breakfast",
                    description="Puffed crispy pooris stuffed with spiced urad dal paste, accompanied by spicy potato curry and warm syrup jalebis.",
                    recommended_locality="Deviram Sweets, Pratap Pura",
                    dietary="Pure Vegetarian"
                )
            ],
            transit_guidance=[
                TransitGuidance(
                    mode="Vande Bharat / Gatimaan Express",
                    tip="The fastest, cleanest connection between Delhi (Hazrat Nizamuddin) and Agra Cantt in just 90-100 minutes with included breakfast.",
                    payment_method="IRCTC online booking in advance"
                )
            ],
            useful_phrases=[
                UsefulPhrase(phrase="Taj Mahal ka rasta kahan hai?", meaning="Where is the way to the Taj Mahal?", pronunciation="Taaj Ma-hal kaa raas-taa ka-haan hai?"),
                UsefulPhrase(phrase="Shukriya", meaning="Thank you", pronunciation="Shook-ree-yaa")
            ],
            emergency_contacts=contacts
        )

    def _mumbai_guide(self, trip_id: str, dest_name: str, contacts: Dict[str, str]) -> HeritageGuideResponse:
        return HeritageGuideResponse(
            trip_id=trip_id,
            destination=dest_name,
            overview="Mumbai, India's financial capital and artistic melting pot, dazzles with Victorian Gothic architecture, historic Irani cafes, and lively Arabian Sea promenades.",
            etiquette_rules=[
                CulturalEtiquetteRule(
                    category="Urban Decorum",
                    title="Commuter Queue Discipline",
                    description="Mumbai's local train and BEST bus commuters respect quick boarding queues. Allow passengers to disembark before boarding.",
                    is_strict=True
                )
            ],
            culinary_highlights=[
                CulinaryHighlight(
                    name="Vada Pav & Pav Bhaji",
                    type="Street Food Legend",
                    description="Spicy deep-fried potato patty inside soft pav bread with dry garlic chutney, and spiced vegetable mash with dollops of Amul butter.",
                    recommended_locality="Aram Vada Pav (CST) and Cannon Pav Bhaji",
                    dietary="Pure Vegetarian"
                ),
                CulinaryHighlight(
                    name="Irani Bun Maska & Chai",
                    type="Heritage Cafe Specialty",
                    description="Crusty soft bun slathered with salted butter, dipped into hot sweet spiced Irani tea.",
                    recommended_locality="Kyani & Co. (Marine Lines) or Britannia & Co. (Ballard Estate)",
                    dietary="Vegetarian"
                )
            ],
            transit_guidance=[
                TransitGuidance(
                    mode="Black-and-Yellow (Kaali-Peeli) Cabs & Mumbai Metro",
                    tip="In South Mumbai, Kaali-Peeli taxis strictly run by electronic digital meter without haggling. The new Mumbai Metro Line 3 provides rapid underground transit.",
                    payment_method="Meter Cash / UPI"
                )
            ],
            useful_phrases=[
                UsefulPhrase(phrase="Kasa kay?", meaning="How are you? (Marathi)", pronunciation="Ka-saa kaa-e?"),
                UsefulPhrase(phrase="Kitna hua meter se?", meaning="How much on the meter?", pronunciation="Kit-naa hu-aa mee-ter se?")
            ],
            emergency_contacts=contacts
        )

    def _general_india_guide(self, trip_id: str, dest_name: str, contacts: Dict[str, str]) -> HeritageGuideResponse:
        return HeritageGuideResponse(
            trip_id=trip_id,
            destination=dest_name,
            overview=f"Comprehensive cultural, culinary, and navigation guidance for exploring {dest_name}.",
            etiquette_rules=[
                CulturalEtiquetteRule(
                    category="Temple & Spiritual Sanctum",
                    title="Shoe Removal and Sacred Respect",
                    description="Always remove shoes before entering temples, shrines, mosques, and private Indian homes. Respect local custom by dressing modestly.",
                    is_strict=True
                ),
                CulturalEtiquetteRule(
                    category="Social Greetings",
                    title="Traditional Namaste Greeting",
                    description="Place hands together at chest level and bow slightly with 'Namaste'. It is a universally respected and warm greeting across all communities.",
                    is_strict=False
                )
            ],
            culinary_highlights=[
                CulinaryHighlight(
                    name="Regional Thali Experience",
                    type="Complete Balanced Meal",
                    description="A platter of balanced seasonal curries, lentils (dal), artisan flatbreads (roti/naan), rice, pickles, and traditional dessert.",
                    dietary="Vegetarian / Non-Vegetarian"
                )
            ],
            transit_guidance=[
                TransitGuidance(
                    mode="UPI Digital Payments",
                    tip="Virtually 98% of shops, cafes, and taxis accept UPI QR code payments (Google Pay, PhonePe, Paytm). Very little physical cash is needed for day-to-day transactions.",
                    payment_method="UPI QR Code / Cash"
                )
            ],
            useful_phrases=[
                UsefulPhrase(phrase="Namaste", meaning="Hello / Greetings of respect", pronunciation="Na-mas-tay"),
                UsefulPhrase(phrase="Dhanyavaad", meaning="Thank you", pronunciation="Dhan-ya-vaad")
            ],
            emergency_contacts=contacts
        )
