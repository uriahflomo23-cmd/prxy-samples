/* PRXY Command Center demo: made-up sample data for a hvac business. Every person, number and address is invented. */
(window.NL = window.NL || {}).PACK = {
 "types": [
  [
   "Annual tune-up",
   99,
   189
  ],
  [
   "Furnace repair",
   150,
   1500
  ],
  [
   "Ac repair",
   150,
   1200
  ],
  [
   "System replacement",
   6500,
   18000
  ],
  [
   "Duct cleaning",
   400,
   900
  ],
  [
   "Boiler service",
   200,
   1800
  ]
 ],
 "winter": [
  1,
  5,
  1,
  4,
  2,
  4
 ],
 "summer": [
  4,
  1,
  5,
  4,
  2,
  1
 ],
 "base": [
  115000,
  98000,
  72000,
  65000,
  105000,
  135000,
  142000,
  128000,
  85000,
  78000,
  95000,
  120000
 ],
 "leads": {
  "L1": [
   "Furnace repair",
   650,
   "No heat in the house after the power flickered. Using space heaters for now."
  ],
  "L2": [
   "Ac repair",
   3200,
   "AC condenser damaged by large hail. Insurance adjuster coming {day:3} at 10:30. Needs a technician there to verify the coil damage."
  ],
  "L3": [
   "System replacement",
   14500,
   "22-year-old furnace and AC, AC is leaking refrigerant. Wants a quote for a full system before winter. Chatted on the website at 9 PM."
  ],
  "L4": [
   "Duct cleaning",
   750,
   "Full duct cleaning and whole-home humidifier install on a two-story house."
  ],
  "L5": [
   "Furnace repair",
   450,
   "Furnace making a loud banging noise, house is getting cold."
  ],
  "L6": [
   "System replacement",
   11200,
   "Found us on Google. Inspection done; heat exchanger is cracked, unit is unsafe to run."
  ],
  "L7": [
   "System replacement",
   16800,
   "Referred by the Bergstroms (new AC in September). Wants a high-efficiency furnace and heat pump combo."
  ],
  "L8": [
   "Furnace repair",
   350,
   "Thermostat screen is blank and furnace won't kick on. Prefers calls after 4 PM."
  ],
  "L9": [
   "Boiler service",
   9800,
   "Old boiler is leaking from the section seals. Looking for replacement options. Getting 3 bids."
  ],
  "L10": [
   "Ac repair",
   850,
   "AC fan motor stopped spinning after the wind storm. Left a voicemail once."
  ],
  "L11": [
   "Duct cleaning",
   550,
   "Dryer vent and main trunk lines need cleaning. Dust is everywhere."
  ],
  "L12": [
   "System replacement",
   19500,
   "Large home, needs zoned system replacement. Comparing us with one other HVAC company."
  ],
  "L13": [
   "System replacement",
   13400,
   "Wants the new furnace installed before the holidays if possible."
  ],
  "L14": [
   "Boiler service",
   7200,
   "New combi-boiler for in-floor heat and domestic hot water."
  ],
  "L15": [
   "Ac repair",
   1200,
   "Asked to add a whole-home air purifier to the repair quote."
  ],
  "L16": [
   "Duct cleaning",
   850,
   "Wants UV light installation too. Family has bad allergies."
  ],
  "L17": [
   "System replacement",
   15200,
   "Full furnace and AC install. Deposit paid. Clear the basement path on install days."
  ],
  "L18": [
   "Furnace repair",
   280,
   "Flame sensor cleaned. Fixed and paid."
  ],
  "L19": [
   "Duct cleaning",
   600,
   "Standard duct cleaning package. Deposit invoice sent."
  ],
  "L20": [
   "Ac repair",
   450,
   "Capacitor replacement done. Says the check is in the mail."
  ],
  "L21": [
   "Boiler service",
   11500,
   "Full boiler replacement, paid in full."
  ],
  "L22": [
   "System replacement",
   12500,
   "Went with a cheaper bid."
  ],
  "L23": [
   "Annual tune-up",
   149,
   "Renting. The landlord is handling the annual furnace safety check."
  ],
  "L24": [
   "Duct cleaning",
   450,
   "No reply after three follow-ups."
  ]
 },
 "jobs": {
  "J1": "Duct cleaning service",
  "J2": "HVAC system estimate",
  "J7": "Emergency furnace repair",
  "J3": "No heat inspection",
  "J4": "System replacement, day 1 of 2",
  "J5": "System replacement, day 2 of 2",
  "J6": "AC damage inspection with adjuster",
  "J10": "Review equipment options",
  "J9": "Humidifier install estimate",
  "J12": "Thermostat wiring repair",
  "J8": "Thermostat diagnostic",
  "J11": "Furnace safety inspection",
  "J13": "UV light and filter walk-through"
 },
 "calls": {
  "C1": {
   "caller": "Brian Okafor",
   "lead": "L2",
   "summary": "AC damage from last week's hail storm. Insurance adjuster is coming {day:3} at 10:30. Booked a {BIZ} technician to be there at the same time. Wants a call before then.",
   "transcript": [
    [
     "caller",
     "Hi, our AC unit got hit by hail last week. Insurance is sending an adjuster and I'd like a tech there too."
    ],
    [
     "ai",
     "Sorry about the storm. We can definitely have a technician meet the adjuster. When are they coming?"
    ],
    [
     "caller",
     "{day:3} at 10:30."
    ],
    [
     "ai",
     "I can book a service call for {day:3} at 10:30. What's your name and address?"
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
   "summary": "Furnace stopped working after the snow started melting. Booked a diagnostic for tomorrow 8:00 AM. Using space heaters for now; not an emergency tonight.",
   "transcript": [
    [
     "caller",
     "Hi, my furnace isn't kicking on and the house is getting cold."
    ],
    [
     "ai",
     "I'm sorry. Is the furnace making any noise, or is it completely silent?"
    ],
    [
     "caller",
     "Completely silent. I've got space heaters running."
    ],
    [
     "ai",
     "Sure, what day and time works best for you?"
    ],
    [
     "caller",
     "Tomorrow at 8:00 AM."
    ],
    [
     "ai",
     "We have an opening tomorrow at 8:00 AM. Does that work?"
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
     "You're booked for tomorrow at 8:00 AM, Karen. If it gets dangerously cold tonight, call back and press 1 for emergency service."
    ]
   ]
  },
  "C3": {
   "caller": "Megan Pruitt",
   "lead": "L5",
   "summary": "Missed call before the office opened. Text-back went out in 1 minute. Megan replied about a furnace banging noise and booked a time by text.",
   "transcript": []
  },
  "C4": {
   "caller": "Unknown caller",
   "lead": null,
   "summary": "Asked if {BIZ} installs electric heat pumps. AI said yes (central and ductless systems) and offered a free estimate. Caller will think about it. Didn't leave a name.",
   "transcript": [
    [
     "caller",
     "Do you guys install electric heat pumps?"
    ],
    [
     "ai",
     "Yes. {BIZ} installs both central air-source heat pumps and ductless mini-splits. Would you like a free estimate?"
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
   "summary": "Asked about financing for a new furnace after hours. AI said the office can go over options and offered a callback. She said she'd look at the website first.",
   "transcript": [
    [
     "caller",
     "Do you offer any kind of financing for a new furnace?"
    ],
    [
     "ai",
     "The office can walk you through our financing and payment options. Would you like Erik to call you tomorrow?"
    ],
    [
     "caller",
     "Maybe. I'll look at your website first."
    ],
    [
     "ai",
     "Sounds good. The website has a booking page for a free system estimate whenever you're ready."
    ]
   ]
  },
  "C6": {
   "caller": "Steve Mattson",
   "lead": "L8",
   "summary": "Wants to know when the tech can fix the thermostat wiring. Prefers a call after 4 PM.",
   "transcript": [
    [
     "caller",
     "It's Steve Mattson. When can you guys get out here to finish the thermostat wiring?"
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
   "summary": "Asked what time the crew arrives tomorrow. AI confirmed 10:00 AM and reminded her to clear the path to the furnace.",
   "transcript": [
    [
     "caller",
     "What time is the crew coming tomorrow?"
    ],
    [
     "ai",
     "Your system replacement starts tomorrow at 10:00 AM. Please make sure the basement path is clear before then."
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
   "summary": "Furnace won't turn on after the power surge. Booked a diagnostic and added him as a new lead.",
   "transcript": [
    [
     "caller",
     "My furnace won't turn on after that storm."
    ],
    [
     "ai",
     "Sorry to hear it. I can book a diagnostic visit. Sure, what day and time works best for you?"
    ],
    [
     "caller",
     "{day:-1} at 9:00 AM works for me."
    ],
    [
     "ai",
     "We have an opening {day:-1} at 9:00 AM. Does that work?"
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
   "summary": "Supplier: the furnace and coil delivery for the Sundberg job moved to tomorrow morning.",
   "transcript": [
    [
     "caller",
     "This is Dave at the supply house. The Sundberg furnace and coil drop moved to the morning before the install."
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
   "summary": "House is dusty, family has allergies. Booked a duct cleaning estimate. Interested in UV air purifiers.",
   "transcript": [
    [
     "caller",
     "Our house is always dusty and the kids are sneezing. I think the ducts are dirty."
    ],
    [
     "ai",
     "Duct cleaning and UV purifiers help a lot with allergies. Want a free estimate?"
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
   "summary": "Missed call after hours. Text-back sent. They replied: \"Just checking tune-up prices, I'll call tomorrow.\"",
   "transcript": []
  },
  "C13": {
   "caller": "Pam Rudd",
   "lead": null,
   "summary": "Asked if {BIZ} works in Elk River. AI said yes, all of Anoka County and nearby towns, and offered a free system estimate.",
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
   "summary": "Asked if her quote includes the air purifier. AI said it covers the AC repair only and offered to add an air purifier estimate. She said yes. Flagged for Erik.",
   "transcript": [
    [
     "caller",
     "Does my quote include the air purifier?"
    ],
    [
     "ai",
     "Your quote covers the AC repair. Would you like an air purifier estimate added?"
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
   "summary": "Says he mailed the check for the AC capacitor repair on Monday.",
   "transcript": [
    [
     "caller",
     "Just letting you know I mailed the check for my AC repair."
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
   "summary": "Wants a full system replacement quote for a large home. Booked an estimate visit.",
   "transcript": [
    [
     "caller",
     "I need a quote on a new furnace and AC."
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
   "summary": "AC stopped working after the power surge. Booked a repair visit.",
   "transcript": [
    [
     "caller",
     "The AC isn't turning on after that storm."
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
   "summary": "Old furnace, wants a replacement quote. Booked an estimate.",
   "transcript": [
    [
     "caller",
     "I think it's time for a new furnace."
    ],
    [
     "ai",
     "I can book a free estimate visit for you."
    ]
   ]
  }
 },
 "chat": [
  "erik: Furnace and coil for the Sundberg job land tomorrow morning. Tony, can you check the drop spot?",
  "tony: Will do. Basement stairs are narrow, we'll need the side door.",
  "jake: Done at Mattson. Control board is fried, photos are in the job. Needs a new board, not just a fuse.",
  "erik: Thanks. Quoted it. Put it on the board for next week.",
  "ai: New job booked by the AI receptionist. Customer got a confirmation text.",
  "erik: Tony, Karen Voss tomorrow at 8 is yours before Sundberg. Quick diagnostic.",
  "tony: Got it. I'll bring the multimeter and extra igniters.",
  "ai: New job booked by the AI receptionist. The insurance adjuster will be there too.",
  "maria: Kevin Reyes says the check is in the mail for the AC repair. I'll watch for it.",
  "erik: Thanks. If it's not here by {day:2}, resend the payment link.",
  "ai: Missed call from Megan Pruitt at 5:48 AM was texted back. She booked a time by text.",
  "maria: Dana Whitfield from the website chat booked an estimate today at 3:30. Erik, that one's yours."
 ],
 "tl": {
  "L1": "AI booked a Furnace Repair for Karen Voss tomorrow at 8:00 AM.",
  "L2": "AI booked an AC damage inspection with the insurance adjuster for {day:3} at 10:30 AM.",
  "L3": "AI booked a System Replacement estimate from a website chat request.",
  "L5reply": "Furnace is banging and the house is getting cold. Can someone come out today?",
  "L5booked": "AI asked Megan by text what time works for her. She picked today 1:00 PM. Emergency furnace repair booked."
 },
 "service": {
  "No heat": [
   "Furnace repair",
   450
  ],
  "AC not cooling": [
   "Ac repair",
   550
  ],
  "Strange noise": [
   "Furnace repair",
   300
  ],
  "New system quote": [
   "System replacement",
   12500
  ],
  "Annual tune-up": [
   "Annual tune-up",
   129
  ]
 },
 "defaultType": [
  "Furnace repair",
  189
 ],
 "visit": "Service call",
 "sims": [
  {
   "caller": "Laura Benson",
   "type": "Annual tune-up",
   "value": 129,
   "outcome": "booked",
   "title": "AC Tune-up (Laura Benson)",
   "summary": "Wants to get the AC ready for summer. Booked tomorrow 3:00 PM.",
   "transcript": [
    [
     "caller",
     "I'd like to schedule a tune-up for my AC."
    ],
    [
     "ai",
     "Sure, what day and time works best for you?"
    ],
    [
     "caller",
     "Tomorrow at 3:00 PM works for me."
    ],
    [
     "ai",
     "We have an opening tomorrow at 3:00 PM. Does that work?"
    ],
    [
     "caller",
     "Yes, that's perfect."
    ]
   ]
  },
  {
   "caller": "Ed Novotny",
   "type": "Furnace repair",
   "value": 0,
   "outcome": "message",
   "summary": "Called to ask what size furnace filter he needs. Left a message for the office.",
   "transcript": [
    [
     "caller",
     "Hi, I'm trying to remember what size filter my furnace takes."
    ],
    [
     "ai",
     "I can have Maria look that up for you. Can I get your address?"
    ],
    [
     "caller",
     "It's Ed Novotny in Ramsey. Just call me back."
    ]
   ]
  },
  {
   "caller": "Sophie Tran",
   "type": "Furnace repair",
   "value": 250,
   "outcome": "booked",
   "title": "Thermostat Install (Sophie Tran)",
   "summary": "Bought a new smart thermostat and wants it professionally installed. Booked in two days at 11:00 AM.",
   "transcript": [
    [
     "caller",
     "I have a new thermostat I need installed."
    ],
    [
     "ai",
     "Sure, what day and time works best for you?"
    ],
    [
     "caller",
     "{day:2} at 11:00 AM works for me."
    ],
    [
     "ai",
     "We have an opening {day:2} at 11:00 AM. Does that work?"
    ],
    [
     "caller",
     "That works for me."
    ]
   ]
  }
 ],
 "searchWord": "furnace",
 "gary": [
  "Furnace repair",
  480
 ]
};
