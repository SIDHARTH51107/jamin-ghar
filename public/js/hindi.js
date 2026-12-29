/* Hindi version. English text on the left, Hindi on the right.
   The screen is translated as it is drawn; what people type is left as it is. */
(function () {
  const D = {
    "Jamin Ghar": "जमीन घर", "Homelayer Infra": "होमलेयर इन्फ्रा", "Master": "मास्टर", "Seller": "विक्रेता", "Office": "ऑफिस",
    "Danapur–Bihta executive": "दानापुर–बिहटा एग्जीक्यूटिव", "Nagar Nigam executive": "नगर निगम एग्जीक्यूटिव", "Area executive": "एरिया एग्जीक्यूटिव",
    /* menu */
    "Map": "नक्शा", "Add": "जोड़ें", "Verify": "जांच", "My work": "मेरा काम", "Buyers": "खरीदार", "Areas": "एरिया", "Team": "टीम", "Sell property": "प्रॉपर्टी बेचें", "My property": "मेरी प्रॉपर्टी", "Log in": "लॉगिन", "Log out": "लॉगआउट",
    "Land": "जमीन", "Homes": "घर", "All": "सभी", "Not verified": "जांच बाकी", "Sketch map": "सांकेतिक नक्शा", "Property map": "प्रॉपर्टी का नक्शा", "Loading…": "खुल रहा है…",
    "Preview. Anything you type here stays on this device.": "यह ट्रायल है। यहां जो लिखेंगे वह इसी फोन/कंप्यूटर पर रहेगा।", "Reset": "रीसेट",
    /* login */
    "Verified land and homes in Patna district": "पटना जिले में जांची हुई जमीन और घर", "Mobile number": "मोबाइल नंबर", "Send OTP": "OTP भेजें", "Change number": "नंबर बदलें", "Try it as": "ऐसे देखें", "Demo OTP is 123456. No SMS is sent.": "ट्रायल OTP 123456 है। कोई SMS नहीं जाता।",
    "See verified property without login": "बिना लॉगिन जांची हुई प्रॉपर्टी देखें", "Want to sell? Log in with your mobile number and send your plot, flat or bungalow with its location.": "बेचना है? मोबाइल नंबर से लॉगिन करें और अपने प्लॉट, फ्लैट या बंगले की लोकेशन के साथ जानकारी भेजें।",
    "Enter a correct 10-digit mobile number.": "सही 10 अंकों का मोबाइल नंबर डालें।", "Wrong OTP. In this demo the OTP is always 123456.": "OTP गलत है। इस ट्रायल में OTP हमेशा 123456 है।", "Wrong OTP. Please check and enter again.": "OTP गलत है। देखकर फिर डालें।", "This OTP has expired. Send a new one.": "OTP का समय खत्म हो गया। नया OTP भेजें।", "Too many tries. Please wait some time and try again.": "बहुत बार कोशिश हुई। थोड़ी देर बाद फिर करें।",
    /* list */
    "Search": "खोजें", "Search place, project or khesra": "जगह, प्रोजेक्ट या खेसरा खोजें", "Search place or project": "जगह या प्रोजेक्ट खोजें", "Area": "एरिया", "Type": "प्रकार", "Highest price": "अधिकतम कीमत", "Status": "स्थिति", "All Patna district": "पूरा पटना जिला", "My areas": "मेरे एरिया", "Any type": "कोई भी प्रकार", "Any price": "कोई भी कीमत", "Any status": "कोई भी स्थिति", "Clear filters": "फिल्टर हटाएं", "Download list": "लिस्ट डाउनलोड करें",
    "Fully verified": "पूरी तरह सत्यापित", "Verified": "सत्यापित", "Location verified": "लोकेशन सत्यापित", "Papers verified": "कागज सत्यापित", "Location not verified": "लोकेशन जांच बाकी", "Papers not verified": "कागज जांच बाकी",
    "Waiting for check": "जांच का इंतजार", "Sent back": "सुधार के लिए लौटाया", "Available": "उपलब्ध", "On hold": "होल्ड पर", "Sold": "बिक गया", "Price on request": "कीमत पूछें",
    "No property matches. Clear a filter to see more.": "कोई प्रॉपर्टी नहीं मिली। और देखने के लिए फिल्टर हटाएं।", "No property matches. New property appears here after it is verified.": "अभी कोई प्रॉपर्टी नहीं है। जांच पूरी होने के बाद प्रॉपर्टी यहां दिखेगी।", "Showing the latest 200. Use a filter to see others.": "सबसे नई 200 दिख रही हैं। बाकी के लिए फिल्टर लगाएं।",
    /* types and fields */
    "Land and plots": "जमीन और प्लॉट", "Flats and bungalows": "फ्लैट और बंगला", "Plot, parcel, large plot, plotting": "प्लॉट, जमीन, बड़ा प्लॉट, प्लॉटिंग", "Flat, bungalow, duplex, house": "फ्लैट, बंगला, डुप्लेक्स, मकान",
    "Residential plot": "आवासीय प्लॉट", "Land parcel": "जमीन का टुकड़ा", "Large plot": "बड़ा प्लॉट", "Plotting development": "प्लॉटिंग", "Commercial plot": "व्यावसायिक प्लॉट", "Apartment flat": "अपार्टमेंट फ्लैट", "Bungalow": "बंगला", "Duplex / villa": "डुप्लेक्स / विला", "Independent house": "स्वतंत्र मकान", "Builder floor": "बिल्डर फ्लोर",
    "East": "पूरब", "West": "पश्चिम", "North": "उत्तर", "South": "दक्षिण", "North-East": "उत्तर-पूरब", "North-West": "उत्तर-पश्चिम", "South-East": "दक्षिण-पूरब", "South-West": "दक्षिण-पश्चिम", "Not noted": "नहीं लिखा",
    "Mauza / village": "मौजा / गांव", "Thana no.": "थाना नं.", "Khata no.": "खाता नं.", "Khesra / plot no.": "खेसरा / प्लॉट नं.", "Front on road (ft)": "सड़क पर चौड़ाई (फुट)", "Depth (ft)": "गहराई (फुट)", "Road width (ft)": "सड़क की चौड़ाई (फुट)", "Facing": "मुख", "Land use": "जमीन का उपयोग", "Residential": "आवासीय", "Commercial": "व्यावसायिक", "Agricultural": "कृषि", "Industrial": "औद्योगिक", "Mixed": "मिश्रित", "Boundary wall": "चारदीवारी", "Complete": "पूरी", "Part": "अधूरी", "None": "नहीं है",
    "Total plots in layout": "कुल प्लॉट", "Plots available": "बचे हुए प्लॉट", "Plot sizes available": "उपलब्ध प्लॉट साइज", "For example 1200, 1361 and 1800 sq ft": "जैसे 1200, 1361 और 1800 वर्ग फुट",
    "Project / building name": "प्रोजेक्ट / बिल्डिंग का नाम", "Bedrooms (BHK)": "बेडरूम (BHK)", "Carpet area (sq ft)": "कारपेट एरिया (वर्ग फुट)", "Land under the house": "मकान की जमीन", "For bungalow, duplex or house": "बंगला, डुप्लेक्स या मकान के लिए", "Floor": "मंजिल", "For example 4 of 7, or G+1": "जैसे 7 में से 4, या G+1", "Age / possession": "कितना पुराना / कब्जा", "Ready, 3 years old, or under construction": "तैयार, 3 साल पुराना, या बन रहा है", "Parking": "पार्किंग", "Furnishing": "फर्निशिंग", "Unfurnished": "बिना फर्नीचर", "Semi-furnished": "आधा फर्निश्ड", "Furnished": "पूरा फर्निश्ड", "Lift": "लिफ्ट", "Yes": "हां", "No": "नहीं", "RERA Bihar number": "RERA बिहार नंबर",
    "katha": "कट्ठा", "dhur": "धुर", "decimal": "डिसमिल", "bigha": "बीघा", "acre": "एकड़", "sq ft": "वर्ग फुट", "Whole property only": "पूरी प्रॉपर्टी",
    /* checks */
    "Registered deed (kewala) seen": "रजिस्टर्ड केवाला देखा", "Owner's ID matches the deed": "मालिक की ID केवाला से मिलती है", "Dakhil-kharij / jamabandi in owner's name": "दाखिल-खारिज / जमाबंदी मालिक के नाम पर", "Current lagan receipt seen": "चालू लगान रसीद देखी", "Not government, acquired or disputed land": "सरकारी, अधिग्रहित या विवादित जमीन नहीं", "Site visited, map location matches": "साइट देखी, नक्शे की लोकेशन सही है", "LPC (land possession certificate)": "LPC (भूमि दखल प्रमाण पत्र)", "Measured by amin, boundary marked": "अमीन से नापी, सीमा पर निशान", "Encumbrance certificate": "भार-मुक्त प्रमाण पत्र (EC)",
    "Registered deed or builder agreement seen": "रजिस्टर्ड डीड या बिल्डर एग्रीमेंट देखा", "Owner's ID matches the papers": "मालिक की ID कागज से मिलती है", "Approved building plan seen": "पास किया हुआ नक्शा देखा", "RERA Bihar number checked, or not applicable": "RERA बिहार नंबर जांचा, या लागू नहीं", "No loan on it, or bank NOC available": "कोई लोन नहीं, या बैंक का NOC है", "Flat or house seen from inside": "फ्लैट या मकान अंदर से देखा", "Occupancy / completion certificate": "ऑक्यूपेंसी / कंप्लीशन सर्टिफिकेट", "Society and holding tax dues clear": "सोसाइटी और होल्डिंग टैक्स बकाया नहीं", "(optional)": "(जरूरी नहीं)", "Seen by entry person": "एंट्री करने वाले ने देखा", "Needed": "जरूरी",
    /* one property */
    "Back to list": "लिस्ट पर वापस", "This property is not open for viewing": "यह प्रॉपर्टी अभी नहीं दिखाई जा सकती", "It may be sold, removed or still being verified.": "यह बिक गई, हटाई गई या अभी जांच में हो सकती है।", "Drawing only. No photo added yet.": "यह सिर्फ चित्र है। फोटो अभी नहीं डाली गई।", "Size": "साइज", "Place": "जगह", "Price": "कीमत", "Details": "जानकारी", "Property no.": "प्रॉपर्टी नं.", "Location": "लोकेशन", "Entered by": "एंट्री की", "Open in Google Maps": "Google Maps में खोलें", "Directions": "रास्ता देखें", "Share on WhatsApp": "WhatsApp पर भेजें", "Copy details": "जानकारी कॉपी करें", "Sharing opens after location and papers are both verified.": "लोकेशन और कागज दोनों सत्यापित होने के बाद शेयर कर सकेंगे।",
    "Taken on site by GPS": "साइट पर GPS से ली गई", "From a shared location": "भेजी गई लोकेशन से", "Placed on the map by hand": "नक्शे पर हाथ से लगाई गई", "Rate is tentative.": "रेट अनुमानित है।",
    "Interested in this property?": "यह प्रॉपर्टी पसंद है?", "Your name": "आपका नाम", "Message": "संदेश", "Send enquiry": "पूछताछ भेजें", "Enquiry sent": "पूछताछ भेज दी गई", "Our executive for this area will call you.": "इस एरिया का हमारा एग्जीक्यूटिव आपको फोन करेगा।",
    "Owner (never shown to public)": "मालिक (आम लोगों को नहीं दिखता)", "Owner": "मालिक", "Family member": "परिवार का सदस्य", "Power of attorney": "पावर ऑफ अटॉर्नी", "Broker": "ब्रोकर", "Builder": "बिल्डर", "Papers": "कागज", "No photos of papers added.": "कागज की फोटो नहीं डाली गई।", "Noted at entry": "एंट्री के समय लिखा गया",
    "Front, depth, road width, khata, khesra and papers still to be added.": "चौड़ाई, गहराई, सड़क, खाता, खेसरा और कागज अभी जोड़ने हैं।",
    "Location verification": "लोकेशन की जांच", "Papers verification": "कागज की जांच", "Mark location verified": "लोकेशन सत्यापित करें", "Mark papers verified": "कागज सत्यापित करें", "Remove this verification": "यह सत्यापन हटाएं", "Remove this verification?": "यह सत्यापन हटाएं?", "Buyers will not see this property until it is verified again.": "दोबारा सत्यापित होने तक यह प्रॉपर्टी खरीदारों को नहीं दिखेगी।",
    "Reason, if sending back": "लौटाने का कारण", "Send back to correct": "सुधार के लिए लौटाएं", "Sale status": "बिक्री की स्थिति", "Buyer name": "खरीदार का नाम", "Final price (₹)": "अंतिम कीमत (₹)", "Token received (₹)": "मिला हुआ टोकन (₹)", "Save status": "स्थिति सेव करें", "Edit details": "जानकारी बदलें", "Delete": "डिलीट करें", "WhatsApp": "WhatsApp",
    /* form */
    "Add property": "प्रॉपर्टी जोड़ें", "Sell your property": "अपनी प्रॉपर्टी बेचें", "Clear form": "फॉर्म खाली करें", "Use my current location": "मेरी अभी की लोकेशन लें", "Ask owner to send location": "मालिक से लोकेशन मंगाएं", "Or paste a shared location": "या भेजी हुई लोकेशन यहां डालें", "WhatsApp or Google Maps link, or 25.6123, 85.1012": "WhatsApp या Google Maps लिंक, या 25.6123, 85.1012", "Stand on the plot when using current location. You can also tap the map or drag the pin.": "अभी की लोकेशन लेते समय प्लॉट पर खड़े रहें। नक्शे पर दबाकर या पिन खिसकाकर भी लगा सकते हैं।", "No location yet.": "लोकेशन अभी नहीं डाली।",
    "Choose area": "एरिया चुनें", "Locality / mohalla": "मोहल्ला / इलाका", "Title": "शीर्षक", "Short line buyers will see, such as “Corner plot near Saguna More”": "छोटी लाइन जो खरीदार देखेंगे, जैसे “सगुना मोड़ के पास कॉर्नर प्लॉट”", "Super built-up area": "सुपर बिल्ट-अप एरिया", "Unit": "इकाई", "Description": "विवरण", "Shown to buyers. Do not write the owner's name or number here.": "यह खरीदारों को दिखेगा। यहां मालिक का नाम या नंबर न लिखें।", "Rate (₹)": "रेट (₹)", "Rate is per": "रेट किस पर", "Total price (₹)": "कुल कीमत (₹)", "Blank shows “Price on request”": "खाली छोड़ने पर “कीमत पूछें” दिखेगा", "Leave blank to show the rate only": "सिर्फ रेट दिखाने के लिए खाली छोड़ें",
    "Photos": "फोटो", "Up to 8. Buyers see these.": "8 तक। ये खरीदारों को दिखेंगी।", "Add photos": "फोटो जोड़ें", "Owner and papers": "मालिक और कागज", "Only your office can see this part.": "यह हिस्सा सिर्फ ऑफिस देख सकता है।", "Owner / seller name": "मालिक / विक्रेता का नाम", "Owner mobile": "मालिक का मोबाइल", "Who is this": "ये कौन हैं", "Tick what you have": "जो आपके पास है उस पर टिक करें", "Tick what you have seen": "जो आपने देखा है उस पर टिक करें", "Photos of papers, up to 6.": "कागज की फोटो, 6 तक।", "Add papers": "कागज जोड़ें", "Office notes": "ऑफिस नोट",
    "Send for verification": "जांच के लिए भेजें", "Save and send for check": "सेव करके जांच के लिए भेजें", "It shows to buyers only after the master verifies location and papers.": "मास्टर के लोकेशन और कागज सत्यापित करने के बाद ही खरीदारों को दिखेगी।", "It leaves the public map until verified again.": "दोबारा सत्यापित होने तक यह खरीदारों के नक्शे से हट जाएगी।", "Remove": "हटाएं",
    "Location set": "लोकेशन लग गई", "This is outside Patna district.": "यह पटना जिले से बाहर है।", "Finding your location…": "आपकी लोकेशन खोज रहे हैं…", "Location permission is off.": "लोकेशन की अनुमति बंद है।", "Allow location for this app in phone settings, then try again.": "फोन की सेटिंग में इस ऐप को लोकेशन की अनुमति दें, फिर कोशिश करें।", "Could not get your location.": "आपकी लोकेशन नहीं मिली।", "Go outdoors and try again, or tap the map.": "खुले में जाकर फिर कोशिश करें, या नक्शे पर दबाएं।", "This preview page cannot read GPS.": "यह ट्रायल पेज GPS नहीं ले सकता।", "The live app does. Here, tap the map or paste a location.": "असली ऐप में चलेगा। यहां नक्शे पर दबाएं या लोकेशन डालें।", "This device has no GPS access.": "इस फोन/कंप्यूटर पर GPS नहीं मिल रहा।", "Tap the map or paste a location.": "नक्शे पर दबाएं या लोकेशन डालें।", "Opening the short link…": "छोटा लिंक खोल रहे हैं…", "No location found in this text.": "इसमें लोकेशन नहीं मिली।", "Paste the full link or the two numbers.": "पूरा लिंक या दोनों नंबर डालें।", "This short link could not be read here.": "यह छोटा लिंक यहां नहीं खुल सका।", "Open it": "इसे खोलें", ", hold on the pin, copy the numbers like 25.6123, 85.1012 and paste them.": ", पिन पर दबाए रखें, 25.6123, 85.1012 जैसे नंबर कॉपी करके यहां डालें।",
    "Set the location: use current location, paste a shared one, or tap the map.": "लोकेशन लगाएं: अभी की लोकेशन लें, भेजी हुई डालें, या नक्शे पर दबाएं।", "The location is outside Patna district. Move the pin, or ask the master to add this town in Areas.": "लोकेशन पटना जिले से बाहर है। पिन ठीक करें, या मास्टर से यह शहर एरिया में जुड़वाएं।", "Choose the area.": "एरिया चुनें।", "Write a title.": "शीर्षक लिखें।", "Enter the size.": "साइज डालें।", "Enter the owner or seller name.": "मालिक या विक्रेता का नाम डालें।", "Enter a correct 10-digit owner mobile number.": "मालिक का सही 10 अंकों का मोबाइल नंबर डालें।", "Is this the same plot?": "क्या यह वही प्लॉट है?", "It is different, save": "यह अलग है, सेव करें", "You cannot edit this property.": "आप यह प्रॉपर्टी नहीं बदल सकते।",
    /* other pages */
    "Verify property": "प्रॉपर्टी की जांच", "Waiting for master's check": "मास्टर की जांच का इंतजार", "Sent back for correction": "सुधार के लिए लौटाई गई", "Sent back to you": "आपको लौटाई गई", "Nothing is waiting.": "कोई जांच बाकी नहीं।", "Nothing sent back.": "कुछ नहीं लौटाया गया।", "Nothing to correct.": "कोई सुधार बाकी नहीं।", "You have not sent any property yet.": "आपने अभी कोई प्रॉपर्टी नहीं भेजी।",
    "Add buyer": "खरीदार जोड़ें", "Edit buyer": "खरीदार बदलें", "No buyers yet.": "अभी कोई खरीदार नहीं।", "No match yet": "अभी कोई मेल नहीं", "Enquiry from app": "ऐप से पूछताछ", "Added by office": "ऑफिस ने जोड़ा", "Asked about": "इसके बारे में पूछा:", "Edit": "बदलें", "Name": "नाम", "Mobile": "मोबाइल", "Wants": "क्या चाहिए", "Flat or bungalow": "फ्लैट या बंगला", "Budget (₹)": "बजट (₹)", "Smallest size (sq ft)": "कम से कम साइज (वर्ग फुट)", "Stage": "चरण", "New": "नया", "Called": "फोन किया", "Site visit": "साइट विजिट", "Negotiation": "मोलभाव", "Token paid": "टोकन दिया", "Closed": "सौदा पूरा", "Not interested": "रुचि नहीं", "Note": "नोट", "Save": "सेव करें", "Cancel": "रद्द करें", "Close": "बंद करें", "Home": "घर",
    "Add town or area": "शहर या एरिया जोड़ें", "Edit area": "एरिया बदलें", "To check": "जांच बाकी", "Executive": "एग्जीक्यूटिव", "Nobody yet": "अभी कोई नहीं", "Under": "किसके अंदर", "Centre of the area": "एरिया का बीच", "Google Maps link, or numbers like 25.6123, 85.1012": "Google Maps लिंक, या 25.6123, 85.1012 जैसे नंबर", "Open for new entries": "नई एंट्री के लिए चालू",
    "Sales team": "सेल्स टीम", "Add executive": "एग्जीक्यूटिव जोड़ें", "Edit executive": "एग्जीक्यूटिव बदलें", "Each person logs in with their own mobile number and OTP. They can enter property only in the areas you give them.": "हर व्यक्ति अपने मोबाइल नंबर और OTP से लॉगिन करता है। वे सिर्फ उन्हीं एरिया में एंट्री कर सकते हैं जो आप देंगे।", "Active": "चालू", "Stopped": "बंद", "No areas given": "कोई एरिया नहीं दिया", "No executives yet.": "अभी कोई एग्जीक्यूटिव नहीं।", "Mobile for login": "लॉगिन मोबाइल", "Login allowed": "लॉगिन की अनुमति", "Remove from team?": "टीम से हटाएं?",
    /* messages */
    "Location verified. Papers are still to be verified.": "लोकेशन सत्यापित हुई। कागज की जांच बाकी है।", "Papers verified. Location is still to be verified.": "कागज सत्यापित हुए। लोकेशन की जांच बाकी है।", "Fully verified. Buyers can see it now.": "दोनों सत्यापित। अब खरीदार इसे देख सकते हैं।", "Saved. Check the papers to verify it.": "सेव हो गया। अब लोकेशन और कागज जांचें।", "Sent for verification.": "जांच के लिए भेज दिया।", "Sent back.": "लौटा दिया।", "Write the reason first, so they know what to correct.": "पहले कारण लिखें, ताकि वे सुधार सकें।", "Sale status saved.": "बिक्री की स्थिति सेव हुई।", "Buyer saved.": "खरीदार सेव हुआ।", "Executive saved.": "एग्जीक्यूटिव सेव हुआ।", "Area saved.": "एरिया सेव हुआ।", "Deleted.": "डिलीट हो गया।", "Delete this property?": "यह प्रॉपर्टी डिलीट करें?", "Copied. Paste it anywhere.": "कॉपी हो गया। कहीं भी पेस्ट करें।", "Copy is blocked here.": "यहां कॉपी नहीं हो सकता।", "Your unfinished entry is back. Please add photos again.": "आपकी अधूरी एंट्री वापस आ गई। फोटो फिर से जोड़ें।", "Not saved: the mobile number is not correct.": "सेव नहीं हुआ: मोबाइल नंबर सही नहीं है।", "Not saved: the centre location could not be read.": "सेव नहीं हुआ: लोकेशन नहीं पढ़ी जा सकी।", "This number is already in the team.": "यह नंबर पहले से टीम में है।", "Enter a correct 10-digit number.": "सही 10 अंकों का नंबर डालें।", "Not allowed for this login.": "इस लॉगिन से अनुमति नहीं है।", "This login is not allowed to see that data.": "इस लॉगिन से यह जानकारी नहीं देख सकते।", "Something went wrong": "कुछ गड़बड़ हुई", "Preview reset.": "ट्रायल रीसेट हुआ।", "Reset this preview?": "ट्रायल रीसेट करें?", "Everything typed on this device will be removed. Property added by the office stays.": "इस फोन/कंप्यूटर पर लिखा सब हट जाएगा। ऑफिस की डाली प्रॉपर्टी रहेगी।", "Open WhatsApp": "WhatsApp खोलें",
    /* areas */
    "Patna Nagar Nigam": "पटना नगर निगम", "Patna Metropolitan Area": "पटना महानगर क्षेत्र", "Rest of Patna District": "पटना जिले का बाकी हिस्सा", "Other towns and districts": "दूसरे शहर और जिले", "Ganga": "गंगा",
    "Patliputra Circle": "पाटलिपुत्र अंचल", "New Capital Circle": "नूतन राजधानी अंचल", "Bankipur Circle": "बांकीपुर अंचल", "Kankarbagh Circle": "कंकड़बाग अंचल", "Azimabad Circle": "अजीमाबाद अंचल", "Patna City Circle": "पटना सिटी अंचल", "Patliputra": "पाटलिपुत्र", "New Capital": "नूतन राजधानी", "Bankipur": "बांकीपुर", "Kankarbagh": "कंकड़बाग", "Azimabad": "अजीमाबाद", "Patna City": "पटना सिटी",
    "Danapur": "दानापुर", "Khagaul": "खगौल", "Phulwari Sharif": "फुलवारी शरीफ", "Maner": "मनेर", "Bihta": "बिहटा", "Naubatpur": "नौबतपुर", "Sampatchak": "संपतचक", "Fatuha": "फतुहा", "Punpun": "पुनपुन", "Masaurhi": "मसौढ़ी", "Dhanarua": "धनरुआ", "Khusrupur": "खुसरूपुर", "Daniyawan": "दनियावां", "Patna Rural": "पटना ग्रामीण", "Bikram": "बिक्रम", "Dulhin Bazar": "दुल्हिन बाजार", "Paliganj": "पालीगंज", "Bakhtiyarpur": "बख्तियारपुर", "Athmalgola": "अथमलगोला", "Barh": "बाढ़", "Belchhi": "बेलछी", "Pandarak": "पंडारक", "Mokama": "मोकामा", "Ghoswari": "घोसवरी"
  };
  const MON = { Jan: "जनवरी", Feb: "फरवरी", Mar: "मार्च", Apr: "अप्रैल", May: "मई", Jun: "जून", Jul: "जुलाई", Aug: "अगस्त", Sep: "सितंबर", Sept: "सितंबर", Oct: "अक्टूबर", Nov: "नवंबर", Dec: "दिसंबर" };
  const N = "([\\d.,]+)", UN = "(katha|dhur|decimal|bigha|acre|sq ft)", MONEY = "(₹[\\d.,]+(?: lakh| crore)?)";
  const each = (s, sep, j = sep) => s.split(sep).map(tr).join(j);
  const P = [
    [/^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec) (\d{4})$/, (m, d, k, y) => `${d} ${MON[k]} ${y}`],
    [new RegExp(`^${N} ${UN}$`), (m, n, u) => `${n} ${D[u]}`],
    [new RegExp(`^${N} ${UN} \\(${N} ${UN}\\)$`), (m, n, u, n2, u2) => `${n} ${D[u]} (${n2} ${D[u2]})`],
    [new RegExp(`^= ${N} ${UN}$`), (m, n, u) => `= ${n} ${D[u]}`],
    [/^(₹[\d.,]+) (lakh|crore)$/, (m, n, u) => `${n} ${u === "lakh" ? "लाख" : "करोड़"}`],
    [new RegExp(`^${MONEY} per ${UN}$`), (m, a, u) => `${tr(a)} प्रति ${D[u]}`],
    [new RegExp(`^${MONEY} per ${UN}, about (₹[\\d.,]+) per sq ft$`), (m, a, u, b) => `${tr(a)} प्रति ${D[u]}, लगभग ${b} प्रति वर्ग फुट`],
    [/^about (₹[\d.,]+) per sq ft$/, "लगभग $1 प्रति वर्ग फुट"],
    [new RegExp(`^Up to ${MONEY}$`), (m, a) => `${tr(a)} तक`],
    [/^(\d+) (?:property|properties)$/, "$1 प्रॉपर्टी"], [/^(\d+) land$/, "$1 जमीन"], [/^(\d+) homes?$/, "$1 घर"], [/^(\d+) matching$/, "$1 मेल खाती प्रॉपर्टी"],
    [/^All of (.+)$/, (m, a) => `पूरा ${tr(a)}`],
    [/^OTP sent to (.+)$/, "$1 पर OTP भेजा गया"], [/^Edit (L\w+|H\w+)$/, "$1 बदलें"], [/^Call (\d+)$/, "$1 पर फोन करें"],
    [/^(\d+) needed points? still to tick\.$/, "अभी $1 जरूरी टिक बाकी हैं।"],
    [/^Sent back: ?(.*)$/, "लौटाने का कारण: $1"], [/^Reason: ?(.*)$/, "कारण: $1"],
    [/^(.+), within ([\d,]+) m$/, (m, a, n) => `${tr(a)}, ${n} मीटर के अंदर`],
    [/^Accuracy now (\d+) m…$/, "अभी सटीकता $1 मीटर…"],
    [/^([\d.]+), ([\d.]+)\. (Taken on site by GPS|From a shared location|Placed on the map by hand)(?:, within ([\d,]+) m)?\.( Accuracy is weak: move to open sky and try again\.)?$/, (m, a, b, t, n, w) => `${a}, ${b}। ${tr(t)}${n ? `, ${n} मीटर के अंदर` : ""}।${w ? " सटीकता कम है: खुले में जाकर फिर कोशिश करें।" : ""}`],
    [/^Nearest: (.+)\. Please confirm\.$/, (m, a) => `सबसे पास: ${tr(a)}। कृपया देख लें।`], [/^Nearest is (.+), which is not in your areas\.$/, (m, a) => `सबसे पास ${tr(a)} है, जो आपके एरिया में नहीं है।`],
    [/^Entered by (.+), (\d+ \w+ \d+)\. ?(.*)\.$/, (m, a, d, t) => `एंट्री: ${tr(a)}, ${tr(d)}। ${tr(t)}।`],
    [/^(Land|Home) in (.+?)(?:, up to (₹.+?))?(?:, ([\d,]+) sq ft or more)?$/, (m, w, a, b, s) => `${tr(a)} में ${tr(w)}${b ? `, ${tr(b)} तक` : ""}${s ? `, ${s} वर्ग फुट या ज्यादा` : ""}`],
    [/^(Enquiry from app|Added by office), (.+)$/, (m, a, d) => `${tr(a)}, ${tr(d)}`],
    [/^(\d+) verified, (\d+) waiting in these areas$/, "इन एरिया में $1 सत्यापित, $2 जांच बाकी"],
    [/^(.+) \(optional\)$/, (m, a) => `${tr(a)} (जरूरी नहीं)`],
    [/^(.+) \(off\)$/, (m, a) => `${tr(a)} (बंद)`],
    [/^(✓|–) (.+)$/, (m, a, b) => `${a} ${tr(b)}`],
    [/^Photo (\d+)$/, "फोटो $1"], [/^Paper (\d+)$/, "कागज $1"], [/^Only (\d+) allowed\.$/, "सिर्फ $1 डाल सकते हैं।"], [/^Plot shape.*$/, "प्लॉट का आकार"],
    [/^(.+) will no longer be able to enter or see office data\. Property already entered stays\.$/, "$1 अब एंट्री नहीं कर सकेंगे और ऑफिस की जानकारी नहीं देख सकेंगे। पहले की एंट्री बनी रहेगी।"],
    [/^(.+) with its photos and papers will be deleted\. This cannot be undone\.$/, "$1 फोटो और कागज के साथ डिलीट हो जाएगी। इसे वापस नहीं लाया जा सकता।"],
    [/^(.+) is already entered at this place or with the same khesra number\.$/, "$1 इसी जगह या इसी खेसरा नंबर से पहले से दर्ज है।"],
    [/^(.+): (\d+) land, (\d+) homes$/, (m, a, l, h) => `${tr(a)}: ${l} जमीन, ${h} घर`],
    [/^, (.+)$/, (m, a) => ", " + tr(a)], [/^(.+),$/, (m, a) => tr(a) + ","]
  ];
  function tr(s) {
    if (Object.hasOwn(D, s)) return D[s];
    for (const [re, to] of P) if (re.test(s)) return s.replace(re, to);
    if (s.includes(", ")) { const a = s.split(", "); if (a.every(x => Object.hasOwn(D, x))) return each(s, ", "); }
    return s;
  }
  const H = { on: true, tr, dict: D };
  try { H.on = (localStorage.getItem("hl-lang") || window.HL_CONFIG.lang || "hi") === "hi"; } catch (e) { H.on = window.HL_CONFIG.lang !== "en"; }
  window.T = s => H.on ? tr(String(s)) : String(s);

  const src = new WeakMap(), ATTR = ["placeholder", "aria-label", "title", "alt", "data-l"];
  function text(n) {
    const now = n.nodeValue, was = src.get(n), en = was && was.out === now ? was.en : now, core = en.trim();
    if (!core || !/[A-Za-z]/.test(core) && en === now) return;
    const out = H.on ? en.replace(core, () => tr(core)) : en;
    src.set(n, { en, out }); if (out !== now) n.nodeValue = out;
  }
  function attrs(el) {
    const m = src.get(el) || {};
    for (const a of ATTR) {
      const now = el.getAttribute(a); if (!now) continue;
      const en = m[a] && m[a].out === now ? m[a].en : now, out = H.on ? tr(en) : en;
      m[a] = { en, out }; if (out !== now) el.setAttribute(a, out);
    }
    src.set(el, m);
  }
  function walk(n) {
    if (n.nodeType === 3) { if (!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName)) text(n); return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.nodeName)) return;
    attrs(n); n.childNodes.forEach(walk);
  }
  const all = () => { document.documentElement.lang = H.on ? "hi" : "en"; document.title = T("Jamin Ghar"); walk(document.body); };
  H.set = on => { H.on = on; try { localStorage.setItem("hl-lang", on ? "hi" : "en"); } catch (e) { /* storage off */ } all(); };
  window.HINDI = H; all();
  new MutationObserver(list => { for (const m of list) { if (m.type === "characterData") walk(m.target); else if (m.type === "attributes") attrs(m.target); else m.addedNodes.forEach(walk); } })
    .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
})();
