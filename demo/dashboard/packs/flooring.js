/* PRXY Command Center demo: made-up sample data for a floor coating business. Every customer, number and address is invented. */
(window.NL = window.NL || {}).PACK = {
 "types": [
  [
   "1-car flake garage",
   1800,
   3200
  ],
  [
   "2-car flake garage",
   3200,
   5800
  ],
  [
   "3-car flake garage",
   4800,
   8500
  ],
  [
   "Basement coating",
   2500,
   6000
  ],
  [
   "Commercial epoxy",
   8000,
   40000
  ],
  [
   "Crack & spall repair",
   300,
   1200
  ]
 ],
 "winter": [
  1,
  3,
  1,
  3,
  4,
  2
 ],
 "summer": [
  3,
  6,
  3,
  2,
  3,
  2
 ],
 "base": [
  38000,
  36000,
  52000,
  78000,
  96000,
  104000,
  108000,
  102000,
  94000,
  82000,
  61000,
  44000
 ],
 "leads": {
  "L1": [
   "2-car flake garage",
   4200,
   "Old paint is peeling off the garage floor. Wants a flake floor that holds up to winter salt."
  ],
  "L2": [
   "Crack & spall repair",
   900,
   "Front of the slab is pitted from road salt. Selling the house in spring, wants it fixed and coated."
  ],
  "L3": [
   "3-car flake garage",
   7400,
   "New build, never coated. Wants a grey blend with a cove base. Chatted on the website at 9 PM."
  ],
  "L4": [
   "Basement coating",
   3800,
   "Unfinished basement, wants it coated before turning it into a gym."
  ],
  "L5": [
   "2-car flake garage",
   4600,
   "Floor is cracked and dusty, wants it done before the holidays. Missed call at 5:48 AM."
  ],
  "L6": [
   "Commercial epoxy",
   18500,
   "Found us on Google. 3,000 sq ft auto shop, needs chemical-resistant epoxy. Measured on site."
  ],
  "L7": [
   "2-car flake garage",
   5100,
   "Referred by the Bergstroms (blue flake floor in September). Wants the same look."
  ],
  "L8": [
   "Crack & spall repair",
   450,
   "Hairline cracks came back through an old DIY epoxy kit. Prefers calls after 4 PM."
  ],
  "L9": [
   "Commercial epoxy",
   26000,
   "Warehouse floor, 6,000 sq ft. Getting 3 bids."
  ],
  "L10": [
   "1-car flake garage",
   2600,
   "Small detached garage. Left a voicemail once."
  ],
  "L11": [
   "Basement coating",
   4200,
   "Wants a metallic look in the basement bar area."
  ],
  "L12": [
   "3-car flake garage",
   8200,
   "Big garage plus a shop bay. Comparing us with one other coating company."
  ],
  "L13": [
   "2-car flake garage",
   4900,
   "Wants it done before snow so the floor is ready for winter."
  ],
  "L14": [
   "Commercial epoxy",
   14200,
   "Restaurant kitchen floor, needs a non-slip finish and a weekend install."
  ],
  "L15": [
   "2-car flake garage",
   5300,
   "Asked to add a cove base up the walls to the quote."
  ],
  "L16": [
   "Basement coating",
   3400,
   "Basement gets damp in spring. Asked about moisture testing first."
  ],
  "L17": [
   "3-car flake garage",
   7900,
   "Full grind and flake install. Deposit paid. Cars must be out of the garage for 2 days."
  ],
  "L18": [
   "Crack & spall repair",
   380,
   "Crack fill and patch done. Paid."
  ],
  "L19": [
   "2-car flake garage",
   4400,
   "Standard 2-car flake package. Deposit invoice sent."
  ],
  "L20": [
   "1-car flake garage",
   2400,
   "Done last week. Says the check is in the mail."
  ],
  "L21": [
   "Commercial epoxy",
   21500,
   "Shop floor finished, paid in full."
  ],
  "L22": [
   "2-car flake garage",
   4700,
   "Went with a cheaper DIY kit."
  ],
  "L23": [
   "Basement coating",
   3000,
   "Renting. The landlord said no."
  ],
  "L24": [
   "1-car flake garage",
   2200,
   "No reply after three follow-ups."
  ]
 },
 "jobs": {
  "J1": "Crack fill and patch",
  "J2": "Garage floor estimate",
  "J7": "Moisture test",
  "J3": "Spalled slab inspection",
  "J4": "Flake install, day 1 of 2 (grind + base)",
  "J5": "Flake install, day 2 of 2 (top coat)",
  "J6": "Slab repair estimate before home sale",
  "J10": "Pick flake blend with customer",
  "J9": "Basement coating estimate",
  "J12": "Cove base touch-up",
  "J8": "Crack repair check",
  "J11": "Final walkthrough",
  "J13": "Commercial site measure"
 },
 "calls": {
  "C1": {
   "caller": "Brian Okafor",
   "lead": "L2",
   "summary": "Garage slab is pitted from road salt and the house goes on the market in spring. Booked a slab repair estimate for {day:3} at 10:30.",
   "transcript": [
    [
     "caller",
     "Hi, the front of my garage floor is all chipped up from salt. We're selling in spring."
    ],
    [
     "ai",
     "We can fix that. {BIZ} repairs the spalled spots and can coat the whole floor so it looks new for buyers. Want a free estimate?"
    ],
    [
     "caller",
     "Yes. Can someone come {day:3}?"
    ],
    [
     "ai",
     "I have {day:3} at 10:30. What's your name and address?"
    ],
    [
     "caller",
     "Brian Okafor, 3310 Ferncliff Avenue in Coon Rapids."
    ],
    [
     "ai",
     "Thanks, Brian. You're booked for {day:3} at 10:30 AM. You'll get a text confirmation."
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
   "summary": "Old garage paint is peeling. Wants a flake floor. Booked an estimate for tomorrow 8:00 AM.",
   "transcript": [
    [
     "caller",
     "Hi, the paint on my garage floor is peeling everywhere. I want something that lasts."
    ],
    [
     "ai",
     "A full flake floor is ground into the concrete, so it won't peel like paint. How big is the garage?"
    ],
    [
     "caller",
     "Two cars."
    ],
    [
     "ai",
     "What day and time works for a free estimate?"
    ],
    [
     "caller",
     "Tomorrow at 8:00 AM."
    ],
    [
     "ai",
     "We have tomorrow at 8:00 AM open. Can I get your name and address?"
    ],
    [
     "caller",
     "Karen Voss, 1428 Juniper Ridge Road in Maple Grove."
    ],
    [
     "ai",
     "You're booked, Karen. We'll bring flake samples so you can pick a color."
    ]
   ]
  },
  "C3": {
   "caller": "Megan Pruitt",
   "lead": "L5",
   "summary": "Missed call before 6 AM. Text-back went out in 1 minute. Megan replied about a cracked garage floor and booked a time by text.",
   "transcript": []
  },
  "C4": {
   "caller": "Unknown caller",
   "lead": null,
   "summary": "Asked if {BIZ} does metallic epoxy. AI said the owner can talk options at a free estimate. Caller will think about it.",
   "transcript": [
    [
     "caller",
     "Do you guys do the metallic epoxy look?"
    ],
    [
     "ai",
     "Great question. The owner can go over finishes and show samples at a free estimate. Want me to book one?"
    ],
    [
     "caller",
     "Not yet, just looking. Thanks."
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
   "summary": "Asked after hours how long until she can park on a new floor. AI said the owner gives exact cure times at the estimate and offered a callback.",
   "transcript": [
    [
     "caller",
     "How long before I can park in the garage after you coat it?"
    ],
    [
     "ai",
     "It depends on the coating and the weather. The owner will give you exact times at the free estimate. Want a callback tomorrow?"
    ],
    [
     "caller",
     "Maybe. I'll look at your website first."
    ],
    [
     "ai",
     "Sounds good. You can book an estimate right on the website."
    ]
   ]
  },
  "C6": {
   "caller": "Steve Mattson",
   "lead": "L8",
   "summary": "Wants to know when someone can look at the cracks coming through his old DIY coating. Prefers a call after 4 PM.",
   "transcript": [
    [
     "caller",
     "It's Steve Mattson. When can you look at those cracks?"
    ],
    [
     "ai",
     "I'll pass that on. Is there a best time to call you?"
    ],
    [
     "caller",
     "After 4."
    ],
    [
     "ai",
     "Got it. You'll get a call after 4 PM."
    ]
   ]
  },
  "C7": {
   "caller": "Heather Sundberg",
   "lead": "L17",
   "summary": "Asked what time the crew arrives tomorrow. AI confirmed 8:00 AM and reminded her the cars need to be out for 2 days.",
   "transcript": [
    [
     "caller",
     "What time is the crew coming tomorrow?"
    ],
    [
     "ai",
     "Your floor install starts tomorrow at 8:00 AM. Please have the cars and anything on the floor moved out before then."
    ],
    [
     "caller",
     "Will do, thanks."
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
   "summary": "Cracks showing through his old floor kit. Booked a repair check and added him as a lead.",
   "transcript": [
    [
     "caller",
     "I put one of those store-bought epoxy kits down and it's cracking and lifting."
    ],
    [
     "ai",
     "That happens a lot with kits. I can book a repair check. What day and time works?"
    ],
    [
     "caller",
     "{day:-1} at 9:00 AM works for me."
    ],
    [
     "ai",
     "You're booked for {day:-1} at 9:00 AM. Name and address?"
    ],
    [
     "caller",
     "Steve Mattson, 618 Larkspur Lane, Plymouth."
    ],
    [
     "ai",
     "You're all set, Steve. You'll get a text confirmation."
    ]
   ]
  },
  "C10": {
   "caller": "Dave (supplier)",
   "lead": null,
   "summary": "Supplier: the flake and top coat for the Sundberg job are ready for pickup tomorrow morning.",
   "transcript": [
    [
     "caller",
     "This is Dave at the supply house. The Sundberg flake and top coat are ready tomorrow morning."
    ],
    [
     "ai",
     "Thanks, Dave. I'll pass that on to the crew."
    ]
   ]
  },
  "C11": {
   "caller": "Chris Bauer",
   "lead": "L16",
   "summary": "Basement gets damp in spring. Booked a moisture test and coating estimate.",
   "transcript": [
    [
     "caller",
     "Our basement floor gets a little damp in spring. Can you still coat it?"
    ],
    [
     "ai",
     "We'd test the moisture first, then recommend the right system. Want a free estimate?"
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
   "summary": "Missed call after hours. Text-back sent. They replied: \"Just checking prices for a 2-car garage, I'll call tomorrow.\"",
   "transcript": []
  },
  "C13": {
   "caller": "Pam Rudd",
   "lead": null,
   "summary": "Asked if {BIZ} works in Elk River. AI said yes, all over the Twin Cities, and offered a free estimate.",
   "transcript": [
    [
     "caller",
     "Do you work in Elk River?"
    ],
    [
     "ai",
     "Yes. {BIZ} works all over the Twin Cities, including Elk River."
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
   "summary": "Asked if her quote includes a cove base. AI said no and offered to add it. She said yes. Flagged for the owner.",
   "transcript": [
    [
     "caller",
     "Does my quote include the cove base up the walls?"
    ],
    [
     "ai",
     "Your quote covers the floor. Would you like the cove base added?"
    ],
    [
     "caller",
     "Yes, please."
    ],
    [
     "ai",
     "Done. You'll get an updated quote."
    ]
   ]
  },
  "C15": {
   "caller": "Kevin Reyes",
   "lead": "L20",
   "summary": "Says he mailed the check for his 1-car garage floor on Monday.",
   "transcript": [
    [
     "caller",
     "Just letting you know I mailed the check for my garage floor."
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
   "summary": "Wants a quote for a 3-car garage plus shop bay. Booked an estimate visit.",
   "transcript": [
    [
     "caller",
     "I need a quote on a big garage and a shop bay."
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
   "summary": "Small detached garage, wants flake. Booked an estimate.",
   "transcript": [
    [
     "caller",
     "I've got a one-stall garage I want coated."
    ],
    [
     "ai",
     "Let's get you a free estimate. I can book a visit."
    ]
   ]
  },
  "C18": {
   "caller": "Heather Sundberg",
   "lead": "L17",
   "summary": "Wants her 3-car garage done. Booked an estimate.",
   "transcript": [
    [
     "caller",
     "I want my garage floor done, three stalls."
    ],
    [
     "ai",
     "I can book a free estimate visit for you."
    ]
   ]
  }
 },
 "chat": [
  "erik: Flake and top coat for Sundberg are ready at the supply house tomorrow AM. Tony, can you grab them?",
  "tony: Will do. Their driveway is steep, I'll back the trailer in.",
  "jake: Done grinding at Mattson. Old kit came right up, photos are in the job. Two cracks need filling.",
  "erik: Thanks. Quoted the crack fill. Put it on the board for next week.",
  "ai: New job booked by the AI receptionist. Customer got a confirmation text.",
  "erik: Tony, Karen Voss tomorrow at 8 is yours before Sundberg. Bring the flake samples.",
  "tony: Got it. I'll bring the grey and blue chips.",
  "ai: New estimate booked by the AI receptionist for a slab repair before a home sale.",
  "maria: Kevin Reyes says the check is in the mail for his garage floor. I'll watch for it.",
  "erik: Thanks. If it's not here by {day:2}, resend the payment link.",
  "ai: Missed call from Megan Pruitt at 5:48 AM was texted back. She booked a time by text.",
  "maria: Dana Whitfield from the website chat booked an estimate today at 3:30. Emil, that one's yours."
 ],
 "tl": {
  "L1": "AI booked a garage floor estimate for Karen Voss tomorrow at 8:00 AM.",
  "L2": "AI booked a slab repair estimate for {day:3} at 10:30 AM.",
  "L3": "AI booked a 3-car garage estimate from a website chat request.",
  "L5reply": "Garage floor is cracked and dusty. Want it done before the holidays. Can someone come look?",
  "L5booked": "AI asked Megan by text what time works for her. She picked today 1:00 PM. Garage floor estimate booked."
 },
 "service": {
  "Garage floor": [
   "2-car flake garage",
   4500
  ],
  "Basement": [
   "Basement coating",
   3800
  ],
  "Shop / commercial": [
   "Commercial epoxy",
   15000
  ],
  "Cracks / repair": [
   "Crack & spall repair",
   600
  ],
  "Not sure": [
   "2-car flake garage",
   4500
  ]
 },
 "defaultType": [
  "2-car flake garage",
  4500
 ],
 "visit": "Free estimate",
 "sims": [
  {
   "caller": "Laura Benson",
   "type": "2-car flake garage",
   "value": 4500,
   "outcome": "booked",
   "title": "Garage Floor Estimate (Laura Benson)",
   "summary": "Wants a flake floor before spring. Booked tomorrow 3:00 PM.",
   "transcript": [
    [
     "caller",
     "I'd like a quote on a flake garage floor."
    ],
    [
     "ai",
     "Sure, what day and time works best for a free estimate?"
    ],
    [
     "caller",
     "Tomorrow at 3:00 PM works for me."
    ],
    [
     "ai",
     "We have tomorrow at 3:00 PM open. Does that work?"
    ],
    [
     "caller",
     "Yes, that's perfect."
    ]
   ]
  },
  {
   "caller": "Ed Novotny",
   "type": "Crack & spall repair",
   "value": 0,
   "outcome": "message",
   "summary": "Asked which flake color hides dirt best. Left a message for the owner.",
   "transcript": [
    [
     "caller",
     "Which color hides dirt the best?"
    ],
    [
     "ai",
     "Good question. I'll have the owner call you with a few picks. Can I get your name?"
    ],
    [
     "caller",
     "Ed Novotny in Ramsey. Just call me back."
    ]
   ]
  },
  {
   "caller": "Sophie Tran",
   "type": "Basement coating",
   "value": 3800,
   "outcome": "booked",
   "title": "Basement Estimate (Sophie Tran)",
   "summary": "Turning the basement into a gym and wants it coated. Booked in two days at 11:00 AM.",
   "transcript": [
    [
     "caller",
     "I want my basement floor coated for a home gym."
    ],
    [
     "ai",
     "Sure, what day and time works best?"
    ],
    [
     "caller",
     "{day:2} at 11:00 AM works for me."
    ],
    [
     "ai",
     "We have {day:2} at 11:00 AM open. Does that work?"
    ],
    [
     "caller",
     "That works for me."
    ]
   ]
  }
 ],
 "searchWord": "garage",
 "gary": [
  "2-car flake garage",
  4400
 ],
 "team": {
  "erik": [
   "Emil Garcia",
   "Owner",
   "EG"
  ]
 }
};
