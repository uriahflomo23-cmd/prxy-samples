/* PRXY Command Center demo: made-up sample data for a plumbing business. Every person, number and address is invented. */
(window.NL = window.NL || {}).PACK = {
 "types": [
  [
   "Leak repair",
   250,
   1200
  ],
  [
   "Drain cleaning",
   150,
   800
  ],
  [
   "Water heater",
   1200,
   5000
  ],
  [
   "Sewer line",
   3000,
   15000
  ],
  [
   "Fixture install",
   150,
   3000
  ],
  [
   "Whole house repipe",
   8000,
   30000
  ]
 ],
 "winter": [
  30,
  20,
  25,
  5,
  10,
  10
 ],
 "summer": [
  15,
  15,
  10,
  30,
  10,
  20
 ],
 "base": [
  42000,
  45000,
  52000,
  60000,
  68000,
  72000,
  70000,
  65000,
  62000,
  58000,
  55000,
  48000
 ],
 "leads": {
  "L1": [
   "Leak repair",
   850,
   "Water coming through the kitchen ceiling from the upstairs bathroom. Bucket under it for now."
  ],
  "L2": [
   "Sewer line",
   4800,
   "Main line backing up. Home inspector coming {day:3} at 10:30. Needs a plumber there for the scope."
  ],
  "L3": [
   "Whole house repipe",
   16500,
   "50-year-old galvanized pipes, low pressure. Wants a price before winter. Chatted on the website at 9 PM."
  ],
  "L4": [
   "Water heater",
   2400,
   "New 50-gallon power vent unit and expansion tank."
  ],
  "L5": [
   "Drain cleaning",
   650,
   "Main drain clogged, sewage in the basement utility room."
  ],
  "L6": [
   "Whole house repipe",
   12800,
   "Found us on Google. Inspection done; old copper is pin-holing everywhere."
  ],
  "L7": [
   "Whole house repipe",
   19200,
   "Referred by the Bergstroms (repipe in September). Wants all PEX and new shut-offs."
  ],
  "L8": [
   "Leak repair",
   1100,
   "Leak around the main shut-off valve. Prefers calls after 4 PM."
  ],
  "L9": [
   "Whole house repipe",
   11800,
   "Rusty water in the tub, wants a color change to PEX. Getting 3 bids."
  ],
  "L10": [
   "Sewer line",
   3600,
   "Floor drain backing up after the heavy rain. Left a voicemail once."
  ],
  "L11": [
   "Fixture install",
   1900,
   "Kitchen faucet and garbage disposal leaking and spraying everywhere."
  ],
  "L12": [
   "Whole house repipe",
   21400,
   "Big two-story, three bathrooms. Comparing us with one other plumber."
  ],
  "L13": [
   "Whole house repipe",
   14900,
   "Wants the job done before the holidays if possible."
  ],
  "L14": [
   "Whole house repipe",
   9800,
   "Copper in the basement, PEX for the rest of the house."
  ],
  "L15": [
   "Sewer line",
   5200,
   "Asked to add a garbage disposal estimate to the quote."
  ],
  "L16": [
   "Drain cleaning",
   3100,
   "Wants a camera scope too. Has a lot of oak tree roots in the line."
  ],
  "L17": [
   "Whole house repipe",
   17600,
   "Two-day repipe. Deposit paid. Clear out under all sinks before install days."
  ],
  "L18": [
   "Leak repair",
   950,
   "P-trap leak under the master vanity. Fixed and paid."
  ],
  "L19": [
   "Fixture install",
   2650,
   "New high-end shower fixtures and valves. Deposit invoice sent."
  ],
  "L20": [
   "Sewer line",
   4300,
   "Root cutting done. Says the check is in the mail."
  ],
  "L21": [
   "Whole house repipe",
   12400,
   "Full repipe job, paid in full."
  ],
  "L22": [
   "Whole house repipe",
   15800,
   "Went with a cheaper bid."
  ],
  "L23": [
   "Drain cleaning",
   300,
   "Renting. The landlord is handling it."
  ],
  "L24": [
   "Water heater",
   2200,
   "No reply after three follow-ups."
  ]
 },
 "jobs": {
  "J1": "Fixture install",
  "J2": "Repipe estimate",
  "J7": "Drain cleaning",
  "J3": "Leak inspection",
  "J4": "Whole house repipe, day 1 of 2",
  "J5": "Whole house repipe, day 2 of 2",
  "J6": "Sewer scope with home inspector",
  "J10": "Go over fixture finishes",
  "J9": "Water heater estimate",
  "J12": "Main shut-off valve repair",
  "J8": "Main stack leak inspection",
  "J11": "Plumbing inspection",
  "J13": "Hydro-jetting walk-through"
 },
 "calls": {
  "C1": {
   "caller": "Brian Okafor",
   "lead": "L2",
   "summary": "Main line backing up. Home inspector is coming {day:3} at 10:30. Booked a {BIZ} inspection at the same time so a plumber is there for the scope. Wants a call before then.",
   "transcript": [
    [
     "caller",
     "Hi, we have a sewer backup. A home inspector is coming and I'd like a plumber there too."
    ],
    [
     "ai",
     "Sorry about the backup. We can do that. When is the inspector coming?"
    ],
    [
     "caller",
     "{day:3} at 10:30."
    ],
    [
     "ai",
     "I can book an inspection {day:3} at 10:30 at the same time. What's your name and address?"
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
   "summary": "Water coming through the kitchen ceiling from the upstairs bathroom. Booked a leak inspection for tomorrow 8:00 AM. Bucket under it for now; not an emergency tonight.",
   "transcript": [
    [
     "caller",
     "Hi, I have water dripping through my kitchen ceiling. I think it's a pipe leak."
    ],
    [
     "ai",
     "I'm sorry. Is it a steady stream, or dripping?"
    ],
    [
     "caller",
     "Dripping. I put a bucket under it."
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
     "You're booked for tomorrow at 8:00 AM, Karen. If it gets worse tonight, call back and press 1 for emergency shut-off help."
    ]
   ]
  },
  "C3": {
   "caller": "Megan Pruitt",
   "lead": "L5",
   "summary": "Missed call before the office opened. Text-back went out in 1 minute. Megan replied about a drain backup in the basement and booked a time by text.",
   "transcript": []
  },
  "C4": {
   "caller": "Unknown caller",
   "lead": null,
   "summary": "Asked if {BIZ} does tankless water heaters. AI said yes and offered a free estimate. Caller will think about it. Didn't leave a name.",
   "transcript": [
    [
     "caller",
     "Do you guys do tankless water heaters?"
    ],
    [
     "ai",
     "Yes. {BIZ} installs tankless and standard water heaters. Would you like a free estimate?"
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
   "summary": "Asked about payment plans after hours. AI said the office can go over options and offered a callback. She said she'd look at the website first.",
   "transcript": [
    [
     "caller",
     "Do you offer any kind of payment plan for a whole house repipe?"
    ],
    [
     "ai",
     "The office can walk you through payment options. Would you like Erik to call you tomorrow?"
    ],
    [
     "caller",
     "Maybe. I'll look at your website first."
    ],
    [
     "ai",
     "Sounds good. The website has a booking page for a free inspection whenever you're ready."
    ]
   ]
  },
  "C6": {
   "caller": "Steve Mattson",
   "lead": "L8",
   "summary": "Wants to know when the crew can fix the main shut-off valve. Prefers a call after 4 PM.",
   "transcript": [
    [
     "caller",
     "It's Steve Mattson. When can you guys fix my main shut-off valve?"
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
   "summary": "Asked what time the crew arrives tomorrow. AI confirmed 10:00 AM and reminded her to clear out under the sinks.",
   "transcript": [
    [
     "caller",
     "What time is the crew coming tomorrow?"
    ],
    [
     "ai",
     "Your whole house repipe starts tomorrow at 10:00 AM. Please move items out from under the sinks before then."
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
   "summary": "Leak around the main stack after the heavy rain. Booked an inspection and added him as a new lead.",
   "transcript": [
    [
     "caller",
     "I've got a leak by my main stack after that rain."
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
   "summary": "Supplier: the water heater delivery for the Sundberg job moved to tomorrow morning.",
   "transcript": [
    [
     "caller",
     "This is Dave at the supply yard. The Sundberg water heater drop moved to the morning before install."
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
   "summary": "Drains backing up, lots of oak tree roots. Booked a drain estimate. Interested in a camera scope.",
   "transcript": [
    [
     "caller",
     "My drains keep backing up. Lots of oak tree roots in the yard."
    ],
    [
     "ai",
     "A camera scope and hydro-jetting help a lot with roots. Want a free estimate?"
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
   "summary": "Missed call after hours. Text-back sent. They replied: \"Just checking prices, I'll call tomorrow.\"",
   "transcript": []
  },
  "C13": {
   "caller": "Pam Rudd",
   "lead": null,
   "summary": "Asked if {BIZ} works in Elk River. AI said yes, all of Anoka County and nearby towns, and offered a free inspection.",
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
   "summary": "Asked if her quote includes a garbage disposal. AI said it covers the sewer repair only and offered to add a disposal estimate. She said yes. Flagged for Erik.",
   "transcript": [
    [
     "caller",
     "Does my quote include the garbage disposal?"
    ],
    [
     "ai",
     "Your quote covers the sewer repair. Would you like a disposal estimate added?"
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
   "summary": "Says he mailed the check for the sewer repair invoice on Monday.",
   "transcript": [
    [
     "caller",
     "Just letting you know I mailed the check for my sewer repair."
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
   "summary": "Wants a full repipe quote on a big two-story. Booked an estimate visit.",
   "transcript": [
    [
     "caller",
     "I need a quote on a whole house repipe."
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
   "summary": "Sewer backing up into the floor drain after the rain. Booked a repair visit.",
   "transcript": [
    [
     "caller",
     "The sewer is backing up into the floor drain."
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
   "summary": "Old pipes, wants a repipe quote. Booked an estimate.",
   "transcript": [
    [
     "caller",
     "I think it's time for a whole house repipe."
    ],
    [
     "ai",
     "I can book a free estimate visit for you."
    ]
   ]
  }
 },
 "chat": [
  "erik: Water heater for the Sundberg job lands tomorrow morning. Tony, can you check the garage space?",
  "tony: Will do. Driveway is tight, we'll need the street side for the truck.",
  "jake: Done at Mattson. The valve is shot, photos are in the job. Needs a real fix, not just a washer.",
  "erik: Thanks. Quoted it. Put it on the board for next week.",
  "ai: New job booked by the AI receptionist. Customer got a confirmation text.",
  "erik: Tony, Karen Voss tomorrow at 8 is yours before Sundberg. Quick leak check.",
  "tony: Got it. I'll bring the leak detector.",
  "ai: New job booked by the AI receptionist. The home inspector will be there too.",
  "maria: Kevin Reyes says the check is in the mail for the sewer repair. I'll watch for it.",
  "erik: Thanks. If it's not here by {day:2}, resend the payment link.",
  "ai: Missed call from Megan Pruitt at 5:48 AM was texted back. She booked a time by text.",
  "maria: Dana Whitfield from the website chat booked an estimate today at 3:30. Erik, that one's yours."
 ],
 "tl": {
  "L1": "Leak inspection booked for tomorrow 8:00 AM.",
  "L2": "Sewer scope booked for {day:3} 10:30 AM.",
  "L3": "Repipe estimate booked for today 3:30 PM.",
  "L5reply": "Main drain is backed up and there's water in the basement. Can someone come today?",
  "L5booked": "AI asked Megan by text what time works for her. She picked today 1:00 PM. Drain cleaning booked."
 },
 "service": {
  "Leak": [
   "Leak repair",
   450
  ],
  "Drain clog": [
   "Drain cleaning",
   350
  ],
  "No hot water": [
   "Water heater",
   2200
  ],
  "Sewer backup": [
   "Sewer line",
   4500
  ],
  "Pipe burst": [
   "Leak repair",
   850
  ]
 },
 "defaultType": [
  "Leak repair",
  350
 ],
 "visit": "Service call",
 "sims": [
  {
   "caller": "Laura Benson",
   "type": "Leak repair",
   "value": 350,
   "outcome": "booked",
   "title": "Leak inspection",
   "summary": "Drip under the bathroom sink in Andover. Booked for tomorrow at 3:00 PM.",
   "transcript": [
    [
     "caller",
     "I have a slow leak under my bathroom vanity."
    ],
    [
     "ai",
     "We can help with that. What day and time works best for you?"
    ],
    [
     "caller",
     "Tomorrow at 3:00 PM."
    ],
    [
     "ai",
     "We have an opening tomorrow at 3:00 PM. Does that work?"
    ],
    [
     "caller",
     "Yes, that's fine. I'm in Andover."
    ],
    [
     "ai",
     "Perfect. See you tomorrow at 3:00 PM."
    ]
   ]
  },
  {
   "caller": "Ed Novotny",
   "type": "Water heater",
   "value": 2200,
   "outcome": "message",
   "summary": "Calling from Ramsey. Water heater is making a knocking sound. Wants a callback after 5:00 PM.",
   "transcript": [
    [
     "caller",
     "My water heater is making a loud knocking sound. I'm in Ramsey."
    ],
    [
     "ai",
     "That usually means sediment buildup. Would you like a callback to schedule an estimate?"
    ],
    [
     "caller",
     "Yes, but call me after 5:00."
    ]
   ]
  },
  {
   "caller": "Sophie Tran",
   "type": "Drain cleaning",
   "value": 195,
   "outcome": "booked",
   "title": "Drain cleaning",
   "summary": "Shower is draining very slowly in Champlin. Booked for {day:2} at 11:00 AM.",
   "transcript": [
    [
     "caller",
     "My shower drain is almost completely stopped up."
    ],
    [
     "ai",
     "I can get a technician out to Champlin. What day and time works best for you?"
    ],
    [
     "caller",
     "{day:2} at 11:00 AM."
    ],
    [
     "ai",
     "We have an opening {day:2} at 11:00 AM. Does that work?"
    ],
    [
     "caller",
     "Yes, that works."
    ]
   ]
  }
 ],
 "searchWord": "leak",
 "gary": [
  "Leak repair",
  450
 ]
};
