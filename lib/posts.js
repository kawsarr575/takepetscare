export const categories=[
 {slug:'pet-food',name:'Cat Food',desc:'What to feed, how much, and how to read the label — without the guesswork.'},
 {slug:'health-and-wellness',name:'Cat Health',desc:'Everyday health basics for indoor cats, with clear signs for when to call the vet.'},
 {slug:'pet-entertainment',name:'Toys & Enrichment',desc:'Play routines and boredom fixes for cats who live indoors.'},
 {slug:'traveling-with-pets',name:'Travel',desc:'Carriers, car rides and vet trips made calmer.'},
];
export const posts=[
 {slug:'indoor-cat-care-checklist-apartment-owners',title:'Indoor Cat Care Checklist for Apartment Owners: Daily, Weekly and Monthly Tasks',cat:'health-and-wellness',date:'December 13, 2026',read:'8 min read',emoji:'🐱',hue:'#0f766e',excerpt:'A simple daily, weekly and monthly routine that keeps an indoor cat healthy in a small apartment — litter, food, play, grooming and vet checks in one place.',body:['Indoor cats do not need a big home. They need a predictable routine: fresh water, a clean litter box, two short play sessions, and a quiet place to sleep.','Start with the daily basics, add the weekly checks, and put the monthly tasks on your calendar. Small, steady care beats occasional big efforts every time.']},
 {slug:'how-many-litter-boxes-one-cat-small-apartment',title:'How Many Litter Boxes Does One Indoor Cat Really Need in a Small Apartment?',cat:'health-and-wellness',date:'December 13, 2026',read:'6 min read',emoji:'🧺',hue:'#e2725b',excerpt:'The “one per cat plus one” rule is hard in a studio. Here is what actually works when space is tight.',body:['For one cat, two boxes is the comfortable ideal — but one large, well-placed box that you scoop twice a day beats two neglected ones.','Placement matters more than count: quiet corner, easy access, away from food and water.']},
 {slug:'where-to-put-litter-box-in-studio-apartment',title:'Where to Put a Litter Box in a Studio Apartment Without the Smell Taking Over',cat:'health-and-wellness',date:'December 14, 2026',read:'6 min read',emoji:'🏠',hue:'#0f766e',excerpt:'Bathroom, closet or corner? The spots that control odor without stressing your cat.',body:['Cats want privacy without feeling trapped. A corner with two escape routes works better than a closed closet.','Scoop daily, use unscented clumping litter, and keep a small mat in front to catch tracked litter.']},
 {slug:'covered-vs-uncovered-litter-box',title:'Covered vs Uncovered Litter Box: Which Do Indoor Cats Actually Prefer?',cat:'health-and-wellness',date:'December 14, 2026',read:'5 min read',emoji:'📦',hue:'#e2725b',excerpt:'Covered boxes hide the mess from you — but trap odor for your cat. What the evidence says.',body:['Most cats prefer an open box: better airflow, easier entry, and a clear view of the room.','If you keep a cover for looks, make it large, remove the door flap, and scoop more often.']},
 {slug:'how-often-scoop-change-cat-litter',title:'How Often Should You Scoop and Fully Change Cat Litter? A Simple Schedule by Litter Type',cat:'health-and-wellness',date:'December 15, 2026',read:'7 min read',emoji:'🗓️',hue:'#0f766e',excerpt:'Clumping, crystal or pine — a clear scoop-and-change schedule for each litter type.',body:['Scoop clumping litter once or twice a day and fully change it every 2–4 weeks, washing the box with mild soap.','Crystal and pine litters follow different rhythms; the table in this guide keeps it simple.']},
 {slug:'cat-treat-calories-10-lb-cat',title:'Cat Treat Calories: How Many Treats Can a 10 lb Cat Have a Day?',cat:'pet-food',date:'December 22, 2026',read:'5 min read',emoji:'🍪',hue:'#e2725b',excerpt:'Treats should stay under 10% of daily calories. Here is the math for a typical 10 lb indoor cat.',body:['A 10 lb indoor cat needs roughly 200–250 calories a day, so treats should stay around 20 calories.','Check the kcal per treat on the bag — some “small” treats are 5 calories each.']},
 {slug:'kitchen-foods-cats-should-never-eat',title:'Kitchen Foods Cats Should Never Eat',cat:'pet-food',date:'December 22, 2026',read:'6 min read',emoji:'🚫',hue:'#0f766e',excerpt:'Onion, garlic, grapes, chocolate and more — the common kitchen foods that are dangerous for cats.',body:['Onion and garlic damage red blood cells in cats, even cooked and even in small amounts.','Keep chocolate, grapes, raisins, alcohol and xylitol-sweetened foods well out of reach.']},
 {slug:'indoor-cat-bored-signs-daily-play-routine',title:'Is Your Indoor Cat Bored? 7 Signs and a Simple Daily Play Routine',cat:'pet-entertainment',date:'Coming soon',read:'6 min read',emoji:'🎾',hue:'#e2725b',excerpt:'Over-grooming, night zoomies and ankle attacks can all mean one thing: your cat needs a job.',body:['Two 10-minute play sessions a day — one morning, one evening — fix most boredom behavior.','End play with a small meal to complete the hunt-catch-eat cycle.']},
];
export const catName=s=>categories.find(c=>c.slug===s)?.name||s;

/* Pagination: 6 posts per page */
export const PER_PAGE=6;
export const totalPagesFor=list=>Math.max(1,Math.ceil(list.length/PER_PAGE));
export const pageSlice=(list,page)=>list.slice((page-1)*PER_PAGE,page*PER_PAGE);

export const SITE='https://takepetscare.com';
/* Featured image: real optimized photo first, SVG placeholder as fallback
   (webp files are uploaded to the server / may be missing in a fresh clone). */
export const postImage=p=>`/images/${p.slug}.webp`;
export const postImageFallback=p=>`/images/${p.slug}.svg`;
export const isoDate=p=>{const d=new Date(p.date);return isNaN(d)?'2026-12-13':d.toISOString().slice(0,10);};
