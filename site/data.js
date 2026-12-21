window.ledger=[
 {
  "x": {
   "ticket": "SD-101",
   "item": "Backdrop rental",
   "vendor": "North",
   "amount": 520,
   "quotes": 1,
   "minutes": 70,
   "prior": 0,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "70 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$520 with 1 quote",
    "stop": true,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$0 + $520 = $520 · unsigned",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Quotes",
  "ms": 970,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:27:51.634000+00:00",
   "2026-12-21 01:27:51.963000+00:00",
   "2026-12-21 01:27:52.278000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-102",
   "item": "Haze fluid",
   "vendor": "Vale",
   "amount": 310,
   "quotes": 1,
   "minutes": 70,
   "prior": 465,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "70 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$310 with 1 quote",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$465 + $310 = $775 · unsigned",
    "stop": true,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Sign off",
  "ms": 759,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:29:41.927000+00:00",
   "2026-12-21 01:29:42.270000+00:00",
   "2026-12-21 01:29:42.969000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-103",
   "item": "Chorus scarves",
   "vendor": "Hatch",
   "amount": 500,
   "quotes": 1,
   "minutes": 30,
   "prior": 250,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "30 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$500 with 1 quote",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$250 + $500 = $750 · unsigned",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Release",
  "ms": 696,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:29:45.630000+00:00",
   "2026-12-21 01:29:45.961000+00:00",
   "2026-12-21 01:29:46.648000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-104",
   "item": "Ticket paper",
   "vendor": "Type",
   "amount": 110,
   "quotes": 1,
   "minutes": 26,
   "prior": 0,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "26 min before curtain",
    "stop": true,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 4 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$110 with 1 quote",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$0 + $110 = $110 · unsigned",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Delivery",
  "ms": 687,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:29:49.146000+00:00",
   "2026-12-21 01:29:49.479000+00:00",
   "2026-12-21 01:29:50.168000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-105",
   "item": "Spare headset",
   "vendor": "North",
   "amount": 590,
   "quotes": 2,
   "minutes": 42,
   "prior": 0,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "42 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$590 with 2 quotes",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$0 + $590 = $590 · unsigned",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Release",
  "ms": 729,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:29:52.339000+00:00",
   "2026-12-21 01:29:52.693000+00:00",
   "2026-12-21 01:29:53.352000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-106",
   "item": "Light gels",
   "vendor": "Vale",
   "amount": 380,
   "quotes": 1,
   "minutes": 30,
   "prior": 465,
   "sign": true
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "30 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$380 with 1 quote",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$465 + $380 = $845 · signed",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Release",
  "ms": 680,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:29:55.228000+00:00",
   "2026-12-21 01:29:55.552000+00:00",
   "2026-12-21 01:29:56.247000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-107",
   "item": "Rolling riser",
   "vendor": "Lift",
   "amount": 745,
   "quotes": 2,
   "minutes": 16,
   "prior": 210,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "16 min before curtain",
    "stop": true,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 14 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$745 with 2 quotes",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$210 + $745 = $955 · unsigned",
    "stop": true,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Delivery",
  "ms": 970,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:29:58.645000+00:00",
   "2026-12-21 01:29:59.020000+00:00",
   "2026-12-21 01:29:59.685000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-108",
   "item": "Music stands",
   "vendor": "Loop",
   "amount": 501,
   "quotes": 1,
   "minutes": 30,
   "prior": 0,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "30 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$501 with 1 quote",
    "stop": true,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$0 + $501 = $501 · unsigned",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Quotes",
  "ms": 734,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:30:01.721000+00:00",
   "2026-12-21 01:30:02.047000+00:00",
   "2026-12-21 01:30:02.398000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-109",
   "item": "Wardrobe repair",
   "vendor": "Hatch",
   "amount": 289,
   "quotes": 1,
   "minutes": 88,
   "prior": 500,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "88 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$289 with 1 quote",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$500 + $289 = $789 · unsigned",
    "stop": true,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Sign off",
  "ms": 685,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:30:04.709000+00:00",
   "2026-12-21 01:30:05.029000+00:00",
   "2026-12-21 01:30:05.697000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-110",
   "item": "Paint touch-up",
   "vendor": "North",
   "amount": 40,
   "quotes": 1,
   "minutes": 39,
   "prior": 700,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "39 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$40 with 1 quote",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$700 + $40 = $740 · unsigned",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Release",
  "ms": 688,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:30:07.633000+00:00",
   "2026-12-21 01:30:07.976000+00:00",
   "2026-12-21 01:30:08.673000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-111",
   "item": "Flooring",
   "vendor": "Lift",
   "amount": 612,
   "quotes": 2,
   "minutes": 31,
   "prior": 196,
   "sign": true
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "31 min before curtain",
    "stop": false,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 0 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$612 with 2 quotes",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$196 + $612 = $808 · signed",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Release",
  "ms": 682,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:30:10.629000+00:00",
   "2026-12-21 01:30:11.352000+00:00",
   "2026-12-21 01:30:11.681000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 },
 {
  "x": {
   "ticket": "SD-112",
   "item": "Seat numbers",
   "vendor": "Type",
   "amount": 82,
   "quotes": 1,
   "minutes": 28,
   "prior": 110,
   "sign": false
  },
  "trace": [
   {
    "desk": "Stage manager",
    "policy": "STAGE07-LEAD | Supplies must be delivered at least 30 minutes before curtain. A delivery at exactly 30 minutes is on time.",
    "seen": "28 min before curtain",
    "stop": true,
    "reason": "The crew needs 30 minutes to set up.",
    "next": "Bring delivery forward by 2 minutes."
   },
   {
    "desk": "Buyer",
    "policy": "STAGE07-CAP | Show night. A single purchase over $500 needs two independent quotes. At exactly $500 one quote is sufficient.",
    "seen": "$82 with 1 quote",
    "stop": false,
    "reason": "Orders above $500 need two quotes.",
    "next": "Collect one more independent quote."
   },
   {
    "desk": "Producer",
    "policy": "STAGE07-SPLIT | Add prior purchases for the same vendor and show. Above $750 total, require a producer sign-off. Splitting invoices never resets the total.",
    "seen": "$110 + $82 = $192 · unsigned",
    "stop": false,
    "reason": "Spending above $750 per vendor for this show needs a producer signature.",
    "next": "Get producer sign-off on the combined amount."
   }
  ],
  "result": "Delivery",
  "ms": 747,
  "quality": "mid",
  "recorded": [
   "2026-12-21 01:30:13.986000+00:00",
   "2026-12-21 01:30:15.238000+00:00",
   "2026-12-21 01:30:15.542000+00:00"
  ],
  "tools": [
   "conversation_create",
   "context_search",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_add_message",
   "conversation_get"
  ]
 }
]