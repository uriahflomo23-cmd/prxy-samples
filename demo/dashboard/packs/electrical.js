/* PRXY Command Center demo: made-up sample data for a electrical business. Every person, number and address is invented. */
(window.NL = window.NL || {}).PACK = {
 "types": [
  [
   "Panel Upgrade",
   2500,
   4800
  ],
  [
   "EV Charger Install",
   800,
   2200
  ],
  [
   "Electrical Repair",
   150,
   600
  ],
  [
   "Whole House Rewire",
   12000,
   28000
  ],
  [
   "Standby Generator",
   7000,
   16000
  ],
  [
   "Lighting Installation",
   400,
   1800
  ]
 ],
 "winter": [
  4,
  3,
  5,
  1,
  6,
  2
 ],
 "summer": [
  5,
  5,
  3,
  4,
  2,
  5
 ],
 "base": [
  42000,
  45000,
  52000,
  65000,
  78000,
  85000,
  92000,
  88000,
  75000,
  68000,
  55000,
  48000
 ],
 "leads": {
  "L1": [
   "Electrical Repair",
   450,
   "Sparking outlet in the kitchen after the microwave was used. Using a different circuit for now."
  ],
  "L2": [
   "Panel Upgrade",
   4200,
   "Storm damage to the service mast. City inspector coming {day:3} at 10:30. Wants an electrician there too."
  ],
  "L3": [
   "Whole House Rewire",
   19500,
   "1940s home, knob and tube wiring throughout. Wants a quote before winter. Chatted on the website at 9 PM."
  ],
  "L4": [
   "EV Charger Install",
   1400,
   "Level 2 charger install in a detached garage."
  ],
  "L5": [
   "Electrical Repair",
   550,
   "Main breaker tripped and won't reset, garage has no power."
  ],
  "L6": [
   "Panel Upgrade",
   3400,
   "Found us on Google. Old Federal Pacific panel needs replacement for insurance compliance."
  ],
  "L7": [
   "Whole House Rewire",
   22500,
   "Referred by the Bergstroms (rewire in September). Wants all new switches and dimmers included."
  ],
  "L8": [
   "Electrical Repair",
   850,
   "Flickering lights in the master bedroom and bath. Prefers calls after 4 PM."
  ],
  "L9": [
   "Lighting Installation",
   5800,
   "Full exterior soffit lighting and landscape LED package. Getting 3 bids."
  ],
  "L10": [
   "Panel Upgrade",
   2800,
   "Surge protector blew during the wind storm. Left a voicemail once."
  ],
  "L11": [
   "EV Charger Install",
   1100,
   "Running a dedicated line for a new hot tub on the back deck."
  ],
  "L12": [
   "Whole House Rewire",
   26500,
   "Big two-story, plaster walls. Comparing us with one other electrician."
  ],
  "L13": [
   "Panel Upgrade",
   3900,
   "Wants the service upgrade done before the holidays if possible."
  ],
  "L14": [
   "Standby Generator",
   12500,
   "Whole home backup generator with automatic transfer switch."
  ],
  "L15": [
   "Panel Upgrade",
   4800,
   "Asked to add a whole-home surge protector to the panel quote."
  ],
  "L16": [
   "EV Charger Install",
   2100,
   "Dual Tesla Wall Connectors in a three-car garage."
  ],
  "L17": [
   "Whole House Rewire",
   21000,
   "Three-day project. Deposit paid. Clear access to the basement and attic on install days."
  ],
  "L18": [
   "Electrical Repair",
   275,
   "Faulty GFI in the bathroom. Fixed and paid."
  ],
  "L19": [
   "Lighting Installation",
   1650,
   "Ten recessed LED cans in the basement. Deposit invoice sent."
  ],
  "L20": [
   "Panel Upgrade",
   3200,
   "Service mast repair done. Says the check is in the mail."
  ],
  "L21": [
   "Lighting Installation",
   9400,
   "Full warehouse LED retrofit, paid in full."
  ],
  "L22": [
   "Whole House Rewire",
   17500,
   "Went with a cheaper bid."
  ],
  "L23": [
   "Electrical Repair",
   250,
   "Rental unit inspection. The landlord is handling it."
  ],
  "L24": [
   "EV Charger Install",
   1350,
   "No reply after three follow-ups."
  ]
 },
 "jobs": {
  "J1": "Recessed lighting install",
  "J2": "Rewire estimate",
  "J7": "Emergency power restoration",
  "J3": "Troubleshooting visit",
  "J4": "Whole house rewire, day 1 of 3",
  "J5": "Whole house rewire, day 2 of 3",
  "J6": "Code inspection with city official",
  "J10": "Go over lighting layout",
  "J9": "EV charger estimate",
  "J12": "Fix flickering circuit",
  "J8": "Circuit diagnostic",
  "J11": "Panel safety inspection",
  "J13": "Charger load calculation"
 },
 "calls": {
  "C1": {
   "caller": "Brian Okafor",
   "lead": "L2",
   "summary": "Service mast damage from last week's storm. City inspector is coming {day:3} at 10:30. Booked a {BIZ} technician at the same time so an electrician is there. Wants a call before then.",
   "transcript": [
    [
     "caller",
     "Hi, a tree limb hit our power line. The city inspector is coming out and I'd like an electrician here too."
    ],
    [
     "ai",
     "We can definitely help with that. When is the inspector scheduled?"
    ],
    [
     "caller",
     "{day:3} at 10:30."
    ],
    [
     "ai",
     "I can book a technician for {day:3} at 10:30. What's your name and address?"
    ],
    [
     "caller",
     "Brian Okafor, 3310 Ferncliff Avenue in Coon Rapids."
    ],
    [
     "ai",
     "Thanks, Brian. You're booked for {day:3} at 10:30 AM. You'll get a text confirmation, and Erik will call you before then."
    ],
    [
     "caller",
     "Perfect, thanks."
    ]
   ]
  },
  "C2": {
   "caller": "Karen Voss",
   "lead": "L1",
   "summary": "Sparking outlet in the kitchen. Booked a repair visit for tomorrow 8:00 AM. Circuit is off for now; not an emergency tonight.",
   "transcript": [
    [
     "caller",
     "Hi, I have an outlet in my kitchen that started sparking when I plugged in the toaster."
    ],
    [
     "ai",
     "I'm sorry to hear that. Have you turned off the breaker to that room?"
    ],
    [
     "caller",
     "Yes, I flipped the switch in the basement."
    ],
    [
     "ai",
     "What day and time works best for you?"
    ],
    [
     "caller",
     "Tomorrow at 8:00 AM."
    ],
    [
     "ai",
     "I have an opening tomorrow at 8:00 AM. Does that work?"
    ],
    [
     "caller",
     "Yes, please."
    ],
    [
     "ai",
     "Can I get your name, address and best phone number?"
    ],
    [
     "caller",
     "Karen Voss, 1428 Juniper Ridge Road in Anoka. This number is fine."
    ],
    [
     "ai",
     "You're booked for tomorrow at 8:00 AM, Karen. Erik or Tony will be there."
    ]
   ]
  },
  "C3": {
   "caller": "Megan Pruitt",
   "lead": "L5",
   "summary": "Missed call before the office opened. Text-back went out in 1 minute. Megan replied about a garage power outage and booked a time by text.",
   "transcript": []
  },
  "C4": {
   "caller": "Unknown caller",
   "lead": null,
   "summary": "Asked if {BIZ} does aluminum wire remediation. AI said yes (alumiconn and purple wire nuts) and offered a free estimate. Caller will think about it. Didn't leave a name.",
   "transcript": [
    [
     "caller",
     "Do you guys do aluminum wire remediation?"
    ],
    [
     "ai",
     "Yes. {BIZ} performs aluminum wire remediation using Alumiconn connectors. Would you like a free estimate?"
    ],
    [
     "caller",
     "Not yet, just looking around. Thanks."
    ],
    [
     "ai",
     "No problem. You can call or text this number any time."
    ]
   ]
  },
  "C5": {
   "caller": "Janet Moore",
   "lead": null,
   "summary": "Asked about payment plans after hours. AI said the office can go over financing options and offered a callback. She said she'd look at the website first.",
   "transcript": [
    [
     "caller",
     "Do you offer any kind of payment plan for a full house rewire?"
    ],
    [
     "ai",
     "The office can walk you through our financing options. Would you like Erik to call you tomorrow?"
    ],
    [
     "caller",
     "Maybe. I'll look at your website first."
    ],
    [
     "ai",
     "Sounds good. Our website has a booking page for a free estimate whenever you're ready."
    ]
   ]
  },
  "C6": {
   "caller": "Steve Mattson",
   "lead": "L8",
   "summary": "Wants to know when the crew can fix the flickering master bed lights. Prefers a call after 4 PM.",
   "transcript": [
    [
     "caller",
     "It's Steve Mattson. When can you guys get out here for these flickering lights?"
    ],
    [
     "ai",
     "I'll pass that to Erik. Is there a best time to call you?"
    ],
    [
     "caller",
     "After 4."
    ],
    [
     "ai",
     "Got it. Erik will call after 4 PM."
    ]
   ]
  },
  "C7": {
   "caller": "Heather Sundberg",
   "lead": "L17",
   "summary": "Asked what time the crew arrives tomorrow. AI confirmed 10:00 AM and reminded her to keep the basement access clear.",
   "transcript": [
    [
     "caller",
     "What time is the crew coming tomorrow for the rewire?"
    ],
    [
     "ai",
     "The team will arrive tomorrow at 10:00 AM. Please ensure the basement and attic access points are clear."
    ],
    [
     "caller",
     "Great, thank you."
    ]
   ]
  },
  "C8": {
   "caller": "Unknown caller",
   "lead": null,
   "summary": "Missed call after hours. Text-back sent in 1 minute. No reply yet.",
   "transcript": []
  },
  "C9": {
   "caller": "Steve Mattson",
   "lead": "L8",
   "summary": "Lights flickering in the bedroom after the last storm. Booked a diagnostic visit and added him as a new lead.",
   "transcript": [
    [
     "caller",
     "I've got lights flickering in the master bedroom after that storm."
    ],
    [
     "ai",
     "Sorry to hear it. What day and time works best for you?"
    ],
    [
     "caller",
     "{day:-1} at 9:00 AM."
    ],
    [
     "ai",
     "I have an opening {day:-1} at 9:00 AM. Does that work?"
    ],
    [
     "caller",
     "Yes."
    ],
    [
     "ai",
     "Name and address, please?"
    ],
    [
     "caller",
     "Steve Mattson, 618 Larkspur Lane, Anoka."
    ],
    [
     "ai",
     "You're all set, Steve. You'll get a text confirmation."
    ]
   ]
  },
  "C10": {
   "caller": "Dave (parts supplier)",
   "lead": null,
   "summary": "Supplier: the panel and breaker delivery for the Sundberg job moved to tomorrow morning.",
   "transcript": [
    [
     "caller",
     "This is Dave at the supply yard. The Sundberg panel and breaker drop moved to the morning before the rewire."
    ],
    [
     "ai",
     "Thanks, Dave. I'll pass that to Erik and the crew."
    ]
   ]
  },
  "C11": {
   "caller": "Chris Bauer",
   "lead": "L16",
   "summary": "Needs EV chargers in the garage for two cars. Booked an estimate. Interested in load management.",
   "transcript": [
    [
     "caller",
     "I need two EV chargers installed in my garage. I'm worried about the panel capacity."
    ],
    [
     "ai",
     "We can perform a load calculation and provide an estimate. Want to book that?"
    ],
    [
     "caller",
     "Sure."
    ],
    [
     "ai",
     "Booked. You'll get a confirmation text with the time."
    ]
   ]
  },
  "C12": {
   "caller": "Unknown caller",
   "lead": null,
   "summary": "Missed call after hours. Text-back sent. They replied: \"Just checking panel prices, I'll call tomorrow.\"",
   "transcript": []
  },
  "C13": {
   "caller": "Pam Rudd",
   "lead": null,
   "summary": "Asked if {BIZ} works in Elk River. AI said yes, all of Anoka County and nearby towns, and offered a free estimate.",
   "transcript": [
    [
     "caller",
     "Do you work in Elk River?"
    ],
    [
     "ai",
     "Yes. {BIZ} covers Anoka County and nearby towns, including Elk River."
    ],
    [
     "caller",
     "Okay, good to know."
    ]
   ]
  },
  "C14": {
   "caller": "Linda Carver",
   "lead": "L15",
   "summary": "Asked if her quote includes surge protection. AI said it covers the panel upgrade only and offered to add a surge protector estimate. She said yes. Flagged for Erik.",
   "transcript": [
    [
     "caller",
     "Does my quote include the whole-home surge protection?"
    ],
    [
     "ai",
     "Your quote covers the panel upgrade. Would you like a surge protector added to the estimate?"
    ],
    [
     "caller",
     "Yes, please."
    ],
    [
     "ai",
     "Done. Erik will update your quote."
    ]
   ]
  },
  "C15": {
   "caller": "Kevin Reyes",
   "lead": "L20",
   "summary": "Says he mailed the check for the mast repair invoice on Monday.",
   "transcript": [
    [
     "caller",
     "Just letting you know I mailed the check for my service mast repair."
    ],
    [
     "ai",
     "Thank you, Kevin. I'll let the office know to watch for it."
    ]
   ]
  },
  "C16": {
   "caller": "Mark Ellison",
   "lead": "L12",
   "summary": "Wants a full rewire quote on a large two-story. Booked an estimate visit.",
   "transcript": [
    [
     "caller",
     "I need a quote on a full house rewire."
    ],
    [
     "ai",
     "Happy to help. I can book a free estimate visit."
    ]
   ]
  },
  "C17": {
   "caller": "Kevin Reyes",
   "lead": "L20",
   "summary": "Service mast pulled away from the house after the wind storm. Booked a repair visit.",
   "transcript": [
    [
     "caller",
     "The wind pulled the electrical mast right off the side of the house."
    ],
    [
     "ai",
     "Let's get someone out. I can book a repair visit."
    ]
   ]
  },
  "C18": {
   "caller": "Heather Sundberg",
   "lead": "L17",
   "summary": "Old wiring, wants a full house rewire quote. Booked an estimate.",
   "transcript": [
    [
     "caller",
     "I think it's time for a full rewire."
    ],
    [
     "ai",
     "I can book a free estimate visit for you."
    ]
   ]
  }
 },
 "chat": [
  "erik: Panel and breakers for the Sundberg rewire land tomorrow morning. Tony, can you check the drop spot?",
  "tony: Will do. Driveway is tight, we'll need to stage in the garage.",
  "jake: Done at Mattson. Loose neutral in the junction box, photos are in the job. Needs a proper circuit split, not just a tighten.",
  "erik: Thanks. Quoted it. Put it on the board for next week.",
  "ai: New job booked by the AI receptionist. Customer got a confirmation text.",
  "erik: Tony, Karen Voss tomorrow at 8 is yours before Sundberg. Quick outlet swap.",
  "tony: Got it. I'll bring the circuit analyzer.",
  "ai: New job booked by the AI receptionist. The city inspector will be there too.",
  "maria: Kevin Reyes says the check is in the mail for the mast repair. I'll watch for it.",
  "erik: Thanks. If it's not here by {day:2}, resend the payment link.",
  "ai: Missed call from Megan Pruitt at 5:48 AM was texted back. She booked a time by text.",
  "maria: Dana Whitfield from the website chat booked an estimate today at 3:30. Erik, that one's yours."
 ],
 "tl": {
  "L1": "AI booked a Troubleshooting visit for tomorrow at 8:00 AM",
  "L2": "AI booked an Electrical inspection for {day:3} at 10:30 AM",
  "L3": "Dana Whitfield chatted on the website: \"Need a rewire quote.\" AI booked today 3:30 PM.",
  "L5reply": "Main breaker tripped and won't reset. Garage has no power. Can someone come out?",
  "L5booked": "AI asked Megan by text what time works for her. She picked today 1:00 PM. Emergency power restoration booked."
 },
 "service": {
  "Sparking": [
   "Electrical Repair",
   350
  ],
  "No Power": [
   "Electrical Repair",
   450
  ],
  "EV Charger": [
   "EV Charger Install",
   1200
  ],
  "Panel Upgrade": [
   "Panel Upgrade",
   3800
  ],
  "Lighting": [
   "Lighting Installation",
   800
  ]
 },
 "defaultType": [
  "Electrical Repair",
  250
 ],
 "visit": "Service call",
 "sims": [
  {
   "caller": "Laura Benson",
   "type": "Lighting Installation",
   "value": 1200,
   "outcome": "booked",
   "title": "Kitchen lighting estimate",
   "summary": "Wants under-cabinet lighting and three pendants installed. Booked tomorrow 3:00 PM.",
   "transcript": [
    [
     "caller",
     "I'm looking for an estimate on some kitchen lighting."
    ],
    [
     "ai",
     "We can help with that. What day and time works best for you?"
    ],
    [
     "caller",
     "Tomorrow at 3:00 PM. I'm in Andover."
    ],
    [
     "ai",
     "I have an opening tomorrow at 3:00 PM. Does that work?"
    ],
    [
     "caller",
     "That works perfectly."
    ],
    [
     "ai",
     "Great, I'll get you on the schedule for tomorrow."
    ]
   ]
  },
  {
   "caller": "Ed Novotny",
   "type": "Standby Generator",
   "value": 14000,
   "outcome": "message",
   "summary": "Asking about generator lead times for the winter. Left a message for a callback.",
   "transcript": [
    [
     "caller",
     "Hi, I'm calling to see what your lead time is for a whole-home generator install in Ramsey."
    ],
    [
     "ai",
     "Erik can give you an exact timeline. Would you like a callback?"
    ],
    [
     "caller",
     "Yes, please have him call me tomorrow."
    ]
   ]
  },
  {
   "caller": "Sophie Tran",
   "type": "Panel Upgrade",
   "value": 3500,
   "outcome": "booked",
   "title": "Panel upgrade estimate",
   "summary": "Needs to upgrade to 200 amp service in Champlin. Booked for {day:2} at 11:00 AM.",
   "transcript": [
    [
     "caller",
     "I need to upgrade my panel to 200 amps for a hot tub."
    ],
    [
     "ai",
     "We do panel upgrades frequently. What day and time works best for you?"
    ],
    [
     "caller",
     "In two days at 11:00 AM."
    ],
    [
     "ai",
     "I have an opening in two days at 11:00 AM. Does that work?"
    ],
    [
     "caller",
     "Yes, that works for me."
    ],
    [
     "ai",
     "Perfect, you're all set Sophie."
    ]
   ]
  }
 ],
 "searchWord": "panel",
 "gary": [
  "Panel Upgrade",
  3450
 ]
};
