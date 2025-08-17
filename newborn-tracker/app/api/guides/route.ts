import { NextRequest, NextResponse } from 'next/server'

export interface Guide {
  id: string
  slug: string
  title: string
  subtitle?: string
  category: string
  subcategory?: string
  content: string
  excerpt?: string
  coverImage?: string
  author?: string
  reviewedBy?: string
  publishedAt?: string
  lastReviewedAt?: string
  version: number
  minAgeMonths?: number
  maxAgeMonths?: number
  tags: string[]
  difficulty?: string
  readTime?: number
  priority: number
  featured: boolean
  views: number
  likes: number
  shares: number
  createdAt: string
  updatedAt: string
  sections: GuideSection[]
  resources: GuideResource[]
  faqs: GuideFAQ[]
}

export interface GuideSection {
  id: string
  title: string
  content: string
  order: number
  type: 'TEXT' | 'VIDEO' | 'IMAGE' | 'CHECKLIST' | 'QUIZ' | 'INTERACTIVE'
}

export interface GuideResource {
  id: string
  title: string
  type: 'PDF' | 'VIDEO' | 'WEBSITE' | 'APP' | 'BOOK' | 'TOOL'
  url: string
  description?: string
  trusted: boolean
}

export interface GuideFAQ {
  id: string
  question: string
  answer: string
  order: number
  helpful: number
}

// In-memory storage with default guides
export let guides: Guide[] = [
  {
    id: '1',
    slug: 'understanding-feeding-cues',
    title: "Understanding Your Baby's Feeding Cues",
    subtitle: 'Learn to recognize when your baby is hungry or full',
    category: 'FEEDING',
    subcategory: 'feeding_basics',
    content: `# Understanding Your Baby's Feeding Cues

Learning to recognize your baby's feeding cues is essential for successful feeding, whether you're breastfeeding or bottle-feeding.

## Early Hunger Cues
- Stirring and increased activity
- Mouth opening and closing
- Turning head side to side (rooting)
- Sucking on hands or fingers

## Active Hunger Cues
- Stretching
- Increased physical movement
- Putting hand to mouth repeatedly
- Making sucking noises

## Late Hunger Cues
- Crying (this is a late sign!)
- Agitated body movements
- Turning red

## Fullness Cues
- Turning head away from breast or bottle
- Closing mouth
- Relaxed hands and arms
- Falling asleep
- Pushing breast or bottle away`,
    excerpt: 'Learn to recognize early, active, and late hunger cues, plus signs that your baby is full.',
    coverImage: '/images/feeding-cues.jpg',
    author: 'Dr. Sarah Johnson',
    reviewedBy: 'Pediatric Nutrition Team',
    publishedAt: '2024-01-15T00:00:00Z',
    lastReviewedAt: '2024-12-01T00:00:00Z',
    version: 2,
    minAgeMonths: 0,
    maxAgeMonths: 12,
    tags: ['feeding', 'newborn', 'hunger-cues', 'breastfeeding', 'bottle-feeding'],
    difficulty: 'BEGINNER',
    readTime: 5,
    priority: 1,
    featured: true,
    views: 1542,
    likes: 234,
    shares: 89,
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-12-01T00:00:00Z',
    sections: [
      {
        id: 's1',
        title: 'Why Feeding Cues Matter',
        content: 'Responding to feeding cues helps establish a healthy feeding relationship and supports optimal growth.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Video: Recognizing Hunger Cues',
        content: 'https://example.com/hunger-cues-video',
        order: 2,
        type: 'VIDEO'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'AAP Feeding Guidelines',
        type: 'WEBSITE',
        url: 'https://www.aap.org/feeding',
        description: 'Official feeding guidelines from the American Academy of Pediatrics',
        trusted: true
      },
      {
        id: 'r2',
        title: 'Feeding Log Template',
        type: 'PDF',
        url: '/downloads/feeding-log.pdf',
        description: 'Printable feeding log to track your baby\'s feeding patterns',
        trusted: true
      }
    ],
    faqs: [
      {
        id: 'f1',
        question: 'How often should my newborn eat?',
        answer: 'Newborns typically eat 8-12 times in 24 hours. Feed on demand when you see hunger cues.',
        order: 1,
        helpful: 45
      },
      {
        id: 'f2',
        question: 'Is crying always a sign of hunger?',
        answer: 'No, crying is actually a late hunger cue. Babies cry for many reasons including tiredness, discomfort, or needing a diaper change.',
        order: 2,
        helpful: 38
      }
    ]
  },
  {
    id: '2',
    slug: 'safe-sleep-guidelines',
    title: 'Safe Sleep Guidelines',
    subtitle: 'Essential practices for reducing SIDS risk',
    category: 'SLEEP',
    subcategory: 'safe_sleep',
    content: `# Safe Sleep Guidelines

Following safe sleep practices is crucial for reducing the risk of SIDS and ensuring your baby sleeps safely.

## The ABCs of Safe Sleep

### A - Alone
- Baby should sleep in their own sleep space
- No bed-sharing
- Room-sharing without bed-sharing is recommended

### B - Back
- Always place baby on their back to sleep
- For every sleep - naps and nighttime
- Once baby can roll both ways, they can stay in the position they roll to

### C - Crib
- Use a firm sleep surface
- Safety-approved crib, bassinet, or play yard
- No soft bedding, pillows, or toys

## Additional Safety Tips
- Keep room at comfortable temperature
- Offer a pacifier at sleep time
- Avoid smoke exposure
- Breastfeed if possible`,
    excerpt: 'Learn the ABCs of safe sleep and how to create the safest sleep environment for your baby.',
    coverImage: '/images/safe-sleep.jpg',
    author: 'Dr. Michael Chen',
    reviewedBy: 'Sleep Safety Committee',
    publishedAt: '2024-01-20T00:00:00Z',
    lastReviewedAt: '2024-11-15T00:00:00Z',
    version: 3,
    minAgeMonths: 0,
    maxAgeMonths: 12,
    tags: ['sleep', 'safety', 'SIDS-prevention', 'newborn', 'crib-safety'],
    difficulty: 'BEGINNER',
    readTime: 7,
    priority: 1,
    featured: true,
    views: 2891,
    likes: 567,
    shares: 234,
    createdAt: '2024-01-20T00:00:00Z',
    updatedAt: '2024-11-15T00:00:00Z',
    sections: [
      {
        id: 's3',
        title: 'Setting Up the Sleep Environment',
        content: 'Step-by-step guide to creating a safe sleep space',
        order: 1,
        type: 'CHECKLIST'
      }
    ],
    resources: [
      {
        id: 'r3',
        title: 'Safe Sleep Checklist',
        type: 'PDF',
        url: '/downloads/safe-sleep-checklist.pdf',
        description: 'Printable checklist for safe sleep setup',
        trusted: true
      }
    ],
    faqs: [
      {
        id: 'f3',
        question: 'When can my baby sleep with a blanket?',
        answer: 'Wait until at least 12 months old before introducing blankets. Use sleep sacks or wearable blankets instead.',
        order: 1,
        helpful: 89
      }
    ]
  },
  {
    id: '3',
    slug: 'developmental-milestones-0-3-months',
    title: 'Developmental Milestones: 0-3 Months',
    subtitle: 'What to expect in your baby\'s first three months',
    category: 'DEVELOPMENT',
    subcategory: 'milestones',
    content: `# Developmental Milestones: 0-3 Months

Understanding typical developmental milestones helps you track your baby's growth and know when to consult your pediatrician.

## Month 1
### Physical
- Reflexive movements
- Brings hands near face
- Strong grasp reflex

### Cognitive
- Focuses on faces
- Recognizes parent's voice
- Prefers black and white patterns

## Month 2
### Physical
- Holds head up briefly
- Smoother movements
- Opens and closes hands

### Social/Emotional
- Social smiles begin
- Coos and makes gurgling sounds
- Briefly calms self

## Month 3
### Physical
- Raises head and chest when on tummy
- Opens and closes hands
- Brings hands to mouth

### Cognitive
- Follows moving objects
- Recognizes familiar objects
- Begins to imitate sounds`,
    excerpt: 'Track your baby\'s physical, cognitive, and social development in the first three months.',
    coverImage: '/images/milestones.jpg',
    author: 'Dr. Emily Rodriguez',
    reviewedBy: 'Child Development Specialists',
    publishedAt: '2024-02-01T00:00:00Z',
    lastReviewedAt: '2024-11-01T00:00:00Z',
    version: 2,
    minAgeMonths: 0,
    maxAgeMonths: 3,
    tags: ['development', 'milestones', 'newborn', 'growth', 'cognitive'],
    difficulty: 'BEGINNER',
    readTime: 6,
    priority: 2,
    featured: false,
    views: 1234,
    likes: 189,
    shares: 67,
    createdAt: '2024-02-01T00:00:00Z',
    updatedAt: '2024-11-01T00:00:00Z',
    sections: [],
    resources: [],
    faqs: []
  },
  {
    id: '4',
    slug: 'common-newborn-health-concerns',
    title: 'Common Newborn Health Concerns',
    subtitle: 'When to worry and when to wait',
    category: 'HEALTH',
    subcategory: 'common_illnesses',
    content: `# Common Newborn Health Concerns

Learn about common health issues in newborns and when to contact your healthcare provider.

## Jaundice
- Common in first week
- Yellow tinting of skin and eyes
- Usually resolves on its own
- Call doctor if it worsens or persists

## Diaper Rash
- Red, irritated skin
- Change diapers frequently
- Use barrier cream
- Air dry when possible

## Cradle Cap
- Scaly patches on scalp
- Harmless and common
- Gently massage with oil
- Usually clears by 12 months

## When to Call the Doctor
- Fever over 100.4°F (38°C)
- Difficulty breathing
- Not eating well
- Excessive crying
- Lethargy`,
    excerpt: 'Identify and manage common health concerns in newborns, plus warning signs to watch for.',
    coverImage: '/images/health.jpg',
    author: 'Dr. James Wilson',
    reviewedBy: 'Pediatric Health Team',
    publishedAt: '2024-02-10T00:00:00Z',
    lastReviewedAt: '2024-10-15T00:00:00Z',
    version: 2,
    minAgeMonths: 0,
    maxAgeMonths: 6,
    tags: ['health', 'newborn', 'medical', 'symptoms', 'when-to-call-doctor'],
    difficulty: 'INTERMEDIATE',
    readTime: 8,
    priority: 1,
    featured: false,
    views: 987,
    likes: 145,
    shares: 56,
    createdAt: '2024-02-10T00:00:00Z',
    updatedAt: '2024-10-15T00:00:00Z',
    sections: [],
    resources: [],
    faqs: []
  },
  {
    id: '5',
    slug: 'baby-proofing-basics',
    title: 'Baby Proofing Basics',
    subtitle: 'Creating a safe environment as your baby grows',
    category: 'SAFETY',
    subcategory: 'baby_proofing',
    content: `# Baby Proofing Basics

Start baby proofing early to create a safe environment as your baby becomes more mobile.

## When to Start
- Begin before baby is mobile (around 4-6 months)
- Add more safety measures as baby develops

## Essential Safety Measures

### Kitchen
- Lock cabinets with cleaning supplies
- Secure sharp objects
- Use stove guards
- Keep hot items out of reach

### Living Areas
- Cover electrical outlets
- Secure TV and furniture to walls
- Remove choking hazards
- Use safety gates

### Bathroom
- Lock medicine cabinets
- Never leave baby unattended in bath
- Set water heater to 120°F
- Use toilet locks

### Nursery
- Lower crib mattress as baby grows
- Remove mobiles once baby can sit
- Secure cords and blinds
- Anchor furniture`,
    excerpt: 'Step-by-step guide to baby proofing your home for each developmental stage.',
    coverImage: '/images/baby-proofing.jpg',
    author: 'Safety Expert Team',
    reviewedBy: 'Home Safety Council',
    publishedAt: '2024-02-15T00:00:00Z',
    lastReviewedAt: '2024-09-01T00:00:00Z',
    version: 2,
    minAgeMonths: 3,
    maxAgeMonths: 24,
    tags: ['safety', 'baby-proofing', 'home-safety', 'prevention'],
    difficulty: 'INTERMEDIATE',
    readTime: 10,
    priority: 2,
    featured: false,
    views: 765,
    likes: 98,
    shares: 34,
    createdAt: '2024-02-15T00:00:00Z',
    updatedAt: '2024-09-01T00:00:00Z',
    sections: [],
    resources: [],
    faqs: []
  },
  // New Timeline Guides
  {
    id: '4',
    slug: 'bringing-baby-home-first-week',
    title: 'First 48 Hours & First Week: Bringing Baby Home Checklist',
    category: 'SAFETY',
    subcategory: 'HEALTH',
    content: `# Bringing Baby Home: First Week Checklist

## What to Expect in the First Week

The first week home with your newborn is a period of adjustment for everyone. Your baby is adapting to life outside the womb, and you're learning to care for this tiny person. Here's what's normal:

- Frequent feeding (8-12 times in 24 hours)
- Lots of sleeping (16-17 hours per day, but not all at once!)
- Crying periods, especially in the evening
- Weight loss of up to 10% of birth weight (should regain by 2 weeks)
- Changing diapers 6-8 times per day

## Safe Sleep Setup Checklist

✓ Baby sleeps on their BACK for every sleep
✓ Firm sleep surface (crib or bassinet meeting safety standards)
✓ No blankets, pillows, bumpers, or toys in sleep space
✓ Room-sharing without bed-sharing for at least 6 months
✓ Keep room at comfortable temperature (68-72°F)
✓ No smoke exposure
✓ Offer pacifier for sleep (after breastfeeding is established)

## Jaundice Signs and Monitoring

Jaundice is common in newborns but needs monitoring:

**Watch for:**
- Yellow tinting of skin and whites of eyes
- Sleepiness or difficulty waking for feeds
- Poor feeding
- Dark urine or pale stools

**When to call immediately:**
- Jaundice appearing in first 24 hours
- Rapid increase in yellowing
- Baby is difficult to wake or won't feed
- High-pitched crying

## Feeding Frequency and Volume Basics

**Breastfed babies:**
- Feed on demand, usually 8-12 times in 24 hours
- Sessions may last 10-45 minutes
- Watch for swallowing and satisfaction cues

**Formula-fed babies:**
- Start with 1-3 oz every 2-3 hours
- Gradually increase as baby grows
- Don't force baby to finish bottles

## When to Call the Pediatrician

**Call immediately for:**
- Rectal temperature over 100.4°F or under 97.5°F
- Difficulty breathing or blue coloring
- Lethargy or difficulty waking
- No wet diaper in 24 hours
- Projectile vomiting
- Blood in stool or vomit
- Signs of dehydration (dry mouth, no tears, sunken soft spot)

**Schedule appointment for:**
- Excessive crying (more than 3 hours)
- Poor feeding or weight gain concerns
- Unusual rashes or skin changes
- Eye discharge or redness
- Concerns about umbilical cord`,
    excerpt: 'Practical checklist for the first 48 hours to first week at home: safe sleep setup, jaundice watch, feeding expectations, diaper norms, when to call the pediatrician.',
    minAgeMonths: 0,
    maxAgeMonths: 0.25,
    tags: ['first_week', 'safe_sleep', 'jaundice', 'feeding_basics', 'newborn', 'safety'],
    priority: 1,
    featured: true,
    readTime: 8,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'What to Expect in the First Week',
        content: 'Normal patterns for feeding, sleeping, crying, and diaper changes.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Home/Sleep Setup Checklist',
        content: 'ABCs of safe sleep and room preparation.',
        order: 2,
        type: 'CHECKLIST'
      },
      {
        id: 's3',
        title: 'Jaundice Signs and Monitoring',
        content: 'How to recognize and respond to newborn jaundice.',
        order: 3,
        type: 'TEXT'
      },
      {
        id: 's4',
        title: 'Feeding Frequency Basics',
        content: 'Expected feeding patterns for breast and formula.',
        order: 4,
        type: 'TEXT'
      },
      {
        id: 's5',
        title: 'When to Call the Pediatrician',
        content: 'Red flags requiring immediate medical attention.',
        order: 5,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: "AAP: Your Newborn's First Week",
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org/English/ages-stages/prenatal/delivery-beyond/Pages/Bringing-Baby-Home.aspx',
        trusted: true
      },
      {
        id: 'r2',
        title: 'AAP: Jaundice FAQs',
        type: 'WEBSITE',
        url: 'https://www.aap.org/family/jaundicefaq',
        trusted: true
      },
      {
        id: 'r3',
        title: 'NHS: Early Days After Birth',
        type: 'WEBSITE',
        url: 'https://www.nhs.uk/pregnancy/labour-and-birth/after-the-birth/early-days/',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '5',
    slug: 'first-week-feeding-basics',
    title: 'Feeding in the First Week: Amounts, Frequency, Cues',
    category: 'FEEDING',
    content: `# First Week Feeding Guide

## Hunger vs. Fullness Cues

### Hunger Cues (Time to Feed!)
**Early cues (best time to start):**
- Stirring, mouth opening
- Turning head, seeking/rooting
- Putting hands to mouth
- Sucking motions or sounds

**Late cues (baby is very hungry):**
- Crying
- Agitated movements
- Turning red

### Fullness Cues (Baby is Satisfied)
- Turning away from breast/bottle
- Closing mouth
- Relaxed hands and body
- Falling asleep
- Pushing away

## Typical Feeding Frequency and Volumes

### Breastfeeding
- **Frequency:** 8-12 times in 24 hours
- **Duration:** 10-45 minutes per session
- **Pattern:** May cluster feed (several feeds close together)
- **Supply building:** Frequent feeding helps establish milk supply

### Formula Feeding
- **Day 1-3:** 0.5-1 oz per feed, every 2-3 hours
- **Day 4-7:** 1-2 oz per feed, every 2-3 hours
- **By end of week 1:** 2-3 oz per feed
- **Total daily:** About 16-24 oz by day 7

## Understanding Cluster Feeding

Cluster feeding is normal and doesn't mean low milk supply:
- Common in evenings
- Baby feeds frequently for several hours
- Often occurs during growth spurts
- Helps increase milk production
- Can last 2-3 hours

**Normal patterns:**
- Several short feeds close together
- Fussiness between feeds
- More alert and active
- Usually followed by longer sleep

## When to Seek Support

### Contact Lactation Consultant for:
✓ Painful latching or feeding
✓ Concerns about milk supply
✓ Baby not latching properly
✓ Cracked or bleeding nipples
✓ Engorgement issues

### Call Healthcare Provider for:
✓ Baby not feeding for 4+ hours repeatedly
✓ Fewer than 6 wet diapers by day 4
✓ No bowel movements by day 4
✓ Excessive weight loss (>10% of birth weight)
✓ Signs of dehydration
✓ Persistent vomiting after feeds`,
    excerpt: 'How often babies feed, typical volumes, recognizing hunger/fullness cues, cluster feeding, when to seek help.',
    minAgeMonths: 0,
    maxAgeMonths: 0.25,
    tags: ['feeding_cues', 'first_week', 'breastfeeding', 'formula', 'cluster_feeding'],
    priority: 1,
    featured: false,
    readTime: 7,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Hunger vs. Fullness Cues',
        content: 'Recognizing when baby is hungry or satisfied.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Typical Feeding Patterns',
        content: 'Expected frequency and amounts for breast and formula.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Cluster Feeding Explained',
        content: 'Understanding and managing cluster feeding periods.',
        order: 3,
        type: 'TEXT'
      },
      {
        id: 's4',
        title: 'Support Checklist',
        content: 'When to seek lactation or medical support.',
        order: 4,
        type: 'CHECKLIST'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'CDC: Breastfeeding Guidance',
        type: 'WEBSITE',
        url: 'https://www.cdc.gov/breastfeeding/php/guidelines-recommendations/index.html',
        trusted: true
      },
      {
        id: 'r2',
        title: 'WHO: Exclusive Breastfeeding',
        type: 'WEBSITE',
        url: 'https://www.emro.who.int/nutrition/breastfeeding/exclusively-breastfeed-for-6-months.html',
        trusted: true
      },
      {
        id: 'r3',
        title: 'NHS: Bottle Feeding Advice',
        type: 'WEBSITE',
        url: 'https://www.nhs.uk/baby/breastfeeding-and-bottle-feeding/bottle-feeding/advice/',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '6',
    slug: 'first-week-diapers-whats-normal',
    title: "Diapers in the First Week: What's Normal",
    category: 'HEALTH',
    content: `# First Week Diaper Guide

## Day-by-Day Expectations

### Day 1-2: Meconium
- **Appearance:** Black, tarry, sticky
- **Frequency:** At least 1-2 diapers
- **Wet diapers:** 1-2 per day

### Day 3-4: Transitional Stools
- **Appearance:** Greenish-brown, looser
- **Frequency:** 3-4 stools
- **Wet diapers:** 3-4 per day

### Day 5-7: Regular Patterns Establish
**Breastfed babies:**
- **Appearance:** Yellow, seedy, mustard-like
- **Frequency:** 3-4+ stools daily
- **Wet diapers:** 6-8 per day

**Formula-fed babies:**
- **Appearance:** Yellow to tan, paste-like
- **Frequency:** 1-4 stools daily
- **Wet diapers:** 6-8 per day

## Wet and Dirty Diaper Counts

**Minimum expectations by day:**
- Day 1: 1 wet, 1 dirty
- Day 2: 2 wet, 2 dirty
- Day 3: 3 wet, 3 dirty
- Day 4: 4 wet, 3 dirty
- Day 5+: 6-8 wet, 3-4 dirty (varies)

**What counts as "wet":**
- Diaper feels heavier
- 3-4 tablespoons of liquid
- Use tissue test if unsure

## Normal vs. Concerning

### Normal Variations:
- Orange/pink crystals in first few days (urate crystals)
- Frequent small stools (breastfed)
- One stool every few days (formula-fed after week 1)
- Grunting or straining (if stool is soft)
- Color variations from yellow to green

### When to Call the Pediatrician:
- No wet diaper in 24 hours
- No stool in 48 hours (first week)
- Blood in stool (not just a streak)
- White, gray, or pale stools
- Black stools after meconium clears
- Very watery diarrhea multiple times
- Hard, pellet-like stools
- Signs of pain during bowel movements`,
    excerpt: 'From meconium to transitional stools, wet/dirty diaper counts, what color/consistency is normal, when to be concerned.',
    minAgeMonths: 0,
    maxAgeMonths: 0.25,
    tags: ['diapers', 'first_week', 'stool_patterns', 'newborn_health'],
    priority: 2,
    featured: false,
    readTime: 6,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Day-by-Day Expectations',
        content: 'What to expect from day 1 through day 7.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Diaper Count Guidelines',
        content: 'Minimum wet and dirty diapers by day.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Warning Signs',
        content: 'When to contact your pediatrician.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'NHS: Early Days (Poo/Wee)',
        type: 'WEBSITE',
        url: 'https://www.nhs.uk/pregnancy/labour-and-birth/after-the-birth/early-days/',
        trusted: true
      },
      {
        id: 'r2',
        title: 'AAP: Well-Child Visit Schedule',
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org/English/family-life/health-management/Pages/Well-Child-Care-A-Check-Up-for-Success.aspx',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '7',
    slug: 'weeks-1-2-sleep-soothing',
    title: 'Weeks 1-2: Sleep and Soothing Basics',
    category: 'SLEEP',
    subcategory: 'PARENTING',
    content: `# Sleep and Soothing in the First Two Weeks

## Safe Sleep 101: The ABCs

### Always Remember:
- **A**lone: Baby sleeps alone in their space
- **B**ack: Always place baby on their back
- **C**rib: Use a safety-approved crib or bassinet

### Safe Sleep Environment:
✓ Firm mattress with tight-fitting sheet
✓ No blankets, pillows, or stuffed animals
✓ No bumper pads or sleep positioners
✓ Room temperature 68-72°F
✓ Sleep sack or swaddle for warmth
✓ Room-share without bed-sharing

## Day/Night Confusion

Newborns often have days and nights mixed up. Help them adjust:

**During the Day:**
- Keep rooms bright, even during naps
- Normal household noise is fine
- Interact during awake periods
- Feed in well-lit areas

**During the Night:**
- Keep lights dim for feeds and changes
- Minimize talking and stimulation
- Use white noise machine
- Return baby to bed drowsy but awake

## Soothing Strategies

### The 5 S's (Dr. Harvey Karp):
1. **Swaddle:** Snug wrapping mimics the womb
2. **Side/Stomach:** Hold baby on side or stomach (never for sleep)
3. **Shush:** White noise or shushing sounds
4. **Swing:** Gentle rhythmic movement
5. **Suck:** Pacifier or finger sucking

### Additional Soothing Techniques:
- Skin-to-skin contact
- Gentle bouncing or walking
- Warm bath (after umbilical cord falls off)
- Change of scenery
- Check for basic needs (hungry, wet, hot/cold)

## Normal Crying Patterns

**Typical crying amounts:**
- Newborns cry 1-4 hours per day
- Peak crying at 6-8 weeks
- "Witching hour" common in evening

**Purple Crying (Normal but Challenging):**
- **P**eak pattern (increases then decreases)
- **U**nexpected timing
- **R**esists soothing sometimes
- **P**ain-like expression
- **L**ong bouts (up to hours)
- **E**vening clustering

## When to Seek Help

**Call your pediatrician if:**
- Crying more than 3 hours continuously
- High-pitched or painful sounding cry
- Crying with fever or lethargy
- Not consolable with usual methods
- You're feeling overwhelmed or angry

**Remember:** It's okay to put baby in a safe place and take a 5-minute break if you need to calm down.`,
    excerpt: 'Safe sleep basics, day/night confusion, soothing strategies, normal crying patterns, when to seek help.',
    minAgeMonths: 0.25,
    maxAgeMonths: 0.5,
    tags: ['safe_sleep', 'soothing', 'crying', 'newborn_sleep', 'purple_crying'],
    priority: 1,
    featured: true,
    readTime: 7,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Safe Sleep ABCs',
        content: 'Essential safe sleep guidelines.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Day/Night Patterns',
        content: 'Helping baby distinguish day from night.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Soothing Techniques',
        content: 'Proven methods to calm your baby.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'AAP: Safe Sleep Articles',
        type: 'WEBSITE',
        url: 'https://www.aap.org/en/patient-care/safe-sleep/healthy-children-safe-sleep-articles/',
        trusted: true
      },
      {
        id: 'r2',
        title: 'NHS: Soothing a Crying Baby',
        type: 'WEBSITE',
        url: 'https://www.nhs.uk/baby/caring-for-a-newborn/soothing-a-crying-baby/',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '8',
    slug: 'one-month-visit',
    title: '1-Month Wellness Visit: What to Expect',
    category: 'HEALTH',
    subcategory: 'DEVELOPMENT',
    content: `# Your Baby's 1-Month Checkup

## What to Bring and Ask

### Bring to the Appointment:
✓ Diaper bag with supplies
✓ Feeding log or app data
✓ List of questions/concerns
✓ Insurance card
✓ Immunization record
✓ Comfort items (pacifier, small toy)

### Questions to Ask:
✓ Is baby's weight gain on track?
✓ Are feeding amounts appropriate?
✓ When should we start tummy time?
✓ What vaccines are coming up?
✓ Any concerns about development?
✓ Sleep safety reminders?
✓ When to call between visits?

## Growth and Development Expectations

### Physical Growth:
- Weight gain: 5-7 oz per week
- Length increase: About 1 inch from birth
- Head circumference: Increasing steadily

### Developmental Milestones:
- Focuses on faces 8-12 inches away
- Responds to sound
- Makes jerky arm movements
- Brings hands near face
- Strong reflex movements

### What Doctor Checks:
- Weight, length, head circumference
- Heart and lung sounds
- Hip stability
- Eye tracking
- Primitive reflexes
- Umbilical healing
- Skin conditions

## Starting Tummy Time

### Benefits:
- Prevents flat spots on head
- Strengthens neck and shoulder muscles
- Promotes motor development
- Provides sensory stimulation

### How to Start:
- Begin with 3-5 minutes, 2-3 times daily
- Place on firm surface when awake
- Get down at baby's eye level
- Use toys or mirrors for interest
- Never leave unattended

### Making It Enjoyable:
- Start after diaper change when alert
- Try chest-to-chest tummy time
- Roll up towel under chest for support
- Sing or talk to baby
- Gradually increase duration

## Vitamin D Supplementation

**For breastfed babies:**
- 400 IU vitamin D daily
- Start within first few days of life
- Continue until weaning to vitamin D-fortified formula/milk

**For formula-fed babies:**
- Usually not needed if taking 32+ oz formula daily
- Formula is fortified with vitamin D

## Vaccine Status

**Already received (if on schedule):**
- Hepatitis B (1st dose at birth, 2nd at 1-2 months)

**Coming at 2-month visit:**
- DTaP (Diphtheria, Tetanus, Pertussis)
- IPV (Polio)
- Hib (Haemophilus influenzae type b)
- PCV13 (Pneumococcal)
- RV (Rotavirus)`,
    excerpt: 'Growth checks, tummy time, vitamin D if advised, questions to ask, vaccine status.',
    minAgeMonths: 0.75,
    maxAgeMonths: 1.5,
    tags: ['well_visit', 'tummy_time', 'vaccines', 'growth_check', 'development'],
    priority: 2,
    featured: false,
    readTime: 6,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Appointment Checklist',
        content: 'What to bring and questions to ask.',
        order: 1,
        type: 'CHECKLIST'
      },
      {
        id: 's2',
        title: 'Growth Expectations',
        content: 'Normal growth and development at 1 month.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Starting Tummy Time',
        content: 'How to begin tummy time safely.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'AAP: Well-Child Visit Schedule',
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org/English/family-life/health-management/Pages/Well-Child-Care-A-Check-Up-for-Success.aspx',
        trusted: true
      },
      {
        id: 'r2',
        title: 'CDC: Parents - Infants',
        type: 'WEBSITE',
        url: 'https://www.cdc.gov/parents/infants/index.html',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '9',
    slug: 'tummy-time-basics',
    title: 'Tummy Time Basics (0-6 Months)',
    category: 'DEVELOPMENT',
    content: `# Complete Guide to Tummy Time

## Why Tummy Time Matters

### Benefits:
- **Motor Development:** Strengthens neck, shoulders, arms, and core
- **Prevents Flat Spots:** Reduces risk of positional plagiocephaly
- **Visual Development:** Different perspective helps eye development
- **Sensory Input:** New textures and positions
- **Milestone Preparation:** Essential for rolling, sitting, crawling

### Safety First:
- Always supervise - never leave alone
- Only when baby is awake and alert
- Use firm, flat surface
- Clear area of blankets and toys that could cover face
- Stop if baby becomes very upset

## How Much and How Often by Age

### Newborn (0-1 month):
- **Duration:** 3-5 minutes per session
- **Frequency:** 2-3 times daily
- **Total daily:** 15 minutes minimum
- **Position:** Can start on chest/lap

### 1-2 Months:
- **Duration:** 5-10 minutes per session
- **Frequency:** 3-4 times daily
- **Total daily:** 20-30 minutes
- **Progress:** Lifting head briefly

### 2-3 Months:
- **Duration:** 10-15 minutes per session
- **Frequency:** 3-4 times daily
- **Total daily:** 30-60 minutes
- **Progress:** Holding head up, pushing up on arms

### 4-6 Months:
- **Duration:** 15-20 minutes per session
- **Frequency:** Multiple times daily
- **Total daily:** 60-90 minutes
- **Progress:** Reaching, pivoting, preparing to roll

## Making Tummy Time Fun

### For Reluctant Babies:
- Start with chest-to-chest position
- Use rolled towel under chest/armpits
- Try football hold or lap position
- Keep sessions short and positive
- Try after diaper change when alert

### Engagement Ideas:
- **Mirrors:** Unbreakable mirror at baby's level
- **Toys:** Colorful items just out of reach
- **Sounds:** Rattles, music, your voice
- **Movement:** Slowly move toys side to side
- **Company:** Get down at baby's level
- **Variety:** Change locations and surfaces

### Alternative Positions:
1. **Chest-to-Chest:** Baby on your chest while you recline
2. **Lap Soothe:** Baby across your lap
3. **Carry Position:** "Superman" hold
4. **Side-Lying:** Supported on side (supervised)

## Preventing and Addressing Flat Spots

### Prevention:
- Consistent tummy time when awake
- Alternate head position during sleep
- Limit time in car seats/bouncers when not traveling
- Carry baby in arms or carrier
- Change positions during feeding

### If You Notice Flattening:
- Increase tummy time
- Consult pediatrician
- May need positioning therapy
- Severe cases might need helmet therapy`,
    excerpt: 'Why tummy time matters, how much/how often, making it enjoyable and safe, preventing flat spots.',
    minAgeMonths: 0,
    maxAgeMonths: 6,
    tags: ['tummy_time', 'milestones', 'motor_development', 'plagiocephaly'],
    priority: 2,
    featured: false,
    readTime: 7,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Benefits and Safety',
        content: 'Why tummy time is essential and how to do it safely.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Age-Based Guidelines',
        content: 'How much tummy time by age.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Making It Fun',
        content: 'Tips and tricks for reluctant babies.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'CDC: Milestones',
        type: 'WEBSITE',
        url: 'https://www.cdc.gov/ncbddd/actearly/milestones/index.html',
        trusted: true
      },
      {
        id: 'r2',
        title: 'Mayo Clinic: Infant Development',
        type: 'WEBSITE',
        url: 'https://www.mayoclinic.org/healthy-lifestyle/infant-and-toddler-health/in-depth/infant-development/art-20048012',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '10',
    slug: 'two-month-visit-and-vaccines',
    title: '2-Month Visit & Vaccines',
    category: 'HEALTH',
    content: `# 2-Month Checkup and Vaccinations

## Questions and Comfort Tips

### Questions to Ask Your Pediatrician:
✓ How is baby's growth tracking?
✓ Any concerns with development?
✓ Feeding amount recommendations?
✓ Sleep pattern questions
✓ Vaccine side effects to expect?
✓ When to introduce vitamin D?
✓ Tummy time progress?

### Comfort During Vaccines:
✓ Breastfeed or bottle-feed during/after
✓ Bring favorite pacifier
✓ Swaddle or hold close
✓ Speak calmly and soothingly
✓ Skin-to-skin contact after
✓ Ask about sweet solution (sucrose)
✓ Plan quiet day after appointment

## Vaccine Overview at 2 Months

### Vaccines Given:
1. **DTaP** - Protects against:
   - Diphtheria
   - Tetanus
   - Pertussis (whooping cough)

2. **IPV** - Protects against:
   - Polio

3. **Hib** - Protects against:
   - Haemophilus influenzae type b

4. **PCV13** - Protects against:
   - Pneumococcal disease

5. **RV** - Protects against:
   - Rotavirus (oral vaccine)

6. **HepB** - Second dose if not given at 1 month

### What to Expect After:
- Mild fever (under 102°F)
- Fussiness for 24-48 hours
- Soreness at injection sites
- Increased sleepiness
- Decreased appetite temporarily

### When to Call Doctor:
- High fever (over 104°F)
- Crying for more than 3 hours
- Seizure or convulsion
- Severe allergic reaction (rare)
- Limpness or unresponsiveness

## Growth and Development Checks

### Physical Measurements:
- Weight (expect 1.5-2 lbs gain from 1 month)
- Length (about 1 inch growth)
- Head circumference

### Developmental Milestones at 2 Months:
- Smiles at people
- Coos, makes gurgling sounds
- Turns head toward sounds
- Follows objects with eyes
- Holds head up during tummy time
- Smoother arm and leg movements

### What Doctor Evaluates:
- Muscle tone and reflexes
- Hip stability
- Heart and lung sounds
- Eye tracking and focus
- Response to stimuli
- Feeding and sleep patterns`,
    excerpt: 'Vaccines (DTaP, IPV, Hib, PCV, Rotavirus), growth/development, what to expect post-shots.',
    minAgeMonths: 2,
    maxAgeMonths: 3,
    tags: ['vaccines', 'well_visit', 'infant_health', 'immunizations'],
    priority: 2,
    featured: false,
    readTime: 6,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Questions and Comfort Tips',
        content: 'Preparing for the appointment.',
        order: 1,
        type: 'CHECKLIST'
      },
      {
        id: 's2',
        title: 'Vaccine Overview',
        content: 'What vaccines are given and why.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Development Checks',
        content: 'Growth and milestone expectations.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'AAP: Well-Child Visits',
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org/English/family-life/health-management/Pages/Well-Child-Care-A-Check-Up-for-Success.aspx',
        trusted: true
      },
      {
        id: 'r2',
        title: 'CDC: Infant Immunizations',
        type: 'WEBSITE',
        url: 'https://www.cdc.gov/parents/infants/index.html',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '11',
    slug: 'introducing-solids-6-months',
    title: 'Introducing Solids at ~6 Months',
    category: 'FEEDING',
    content: `# Starting Solid Foods: Complete Guide

## Readiness Signs

### Your Baby is Ready When They:
✓ Can sit up with minimal support
✓ Has good head and neck control
✓ Shows interest in your food
✓ Opens mouth when spoon approaches
✓ Can move food to back of mouth to swallow
✓ Has doubled birth weight (usually)
✓ Still hungry after milk feeds

### Not Readiness Signs:
- Chewing on hands (normal development)
- Waking more at night (many causes)
- Watching you eat (curiosity)

## Allergen Introduction and Safety

### Early Introduction Benefits:
Research shows introducing allergens between 4-6 months may reduce allergy risk.

### Top Allergens to Introduce:
1. **Peanut:** Smooth peanut butter thinned with water/milk
2. **Egg:** Well-cooked, start with yolk
3. **Dairy:** Yogurt or cheese (not cow's milk as drink until 12 months)
4. **Tree nuts:** Almond butter, cashew butter
5. **Wheat:** Cereal, pasta, bread
6. **Soy:** Tofu, soy yogurt
7. **Fish:** Well-cooked, deboned
8. **Shellfish:** If family eats it
9. **Sesame:** Tahini, hummus

### How to Introduce Allergens:
- One new allergen every 3-5 days
- Morning introduction to monitor for reactions
- Start with small amount (1/4 teaspoon)
- Gradually increase over days
- Continue regular exposure once tolerated

### Signs of Allergic Reaction:
**Mild:** Rash, hives, slight swelling
**Severe:** Difficulty breathing, severe swelling, vomiting
**Action:** Call 911 for severe reactions

## Textures and Progression

### Stage 1 (6 months):
- Smooth purees
- Single ingredients
- Thin consistency
- Examples: rice cereal, pureed fruits/vegetables

### Stage 2 (7-8 months):
- Thicker purees
- Combined flavors
- Mashed textures
- Examples: mashed banana, avocado

### Stage 3 (8-10 months):
- Soft chunks
- Finger foods
- Mixed textures
- Examples: soft cooked vegetables, scrambled eggs

### Stage 4 (10-12 months):
- Table foods
- Varied textures
- Self-feeding focus
- Examples: small pieces of family meals

## Continuing Milk Feeds

### Milk Remains Primary Nutrition:
- Continue breast/formula as main nutrition source
- Solids complement, don't replace milk until 12 months
- Typical pattern: milk feed, wait 30-60 minutes, offer solids

### Feeding Schedule Example (6-8 months):
- Morning: Milk feed → Breakfast solids
- Mid-morning: Milk feed
- Lunch: Milk feed → Lunch solids
- Afternoon: Milk feed
- Evening: Dinner solids → Milk feed
- Night: Milk feed as needed

### Amount Guidelines:
- Start: 1-2 teaspoons once daily
- 6-7 months: 2-3 tablespoons twice daily
- 8-9 months: 3-4 tablespoons three times daily
- Continue increasing based on baby's appetite`,
    excerpt: 'Readiness signs, first foods, allergen introduction, textures, continued milk feeds.',
    minAgeMonths: 5,
    maxAgeMonths: 9,
    tags: ['solids', 'allergens', 'complementary_feeding', 'baby_led_weaning'],
    priority: 1,
    featured: true,
    readTime: 9,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Readiness Signs',
        content: 'How to know your baby is ready for solids.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Allergen Introduction',
        content: 'Safe introduction of common allergens.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Texture Progression',
        content: 'Stages of food textures by age.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'WHO: Complementary Feeding',
        type: 'WEBSITE',
        url: 'https://www.who.int/health-topics/complementary-feeding',
        trusted: true
      },
      {
        id: 'r2',
        title: 'AAP: Breastfeeding Policy',
        type: 'WEBSITE',
        url: 'https://publications.aap.org/pediatrics/article/150/1/e2022057988/188347/Policy-Statement-Breastfeeding-and-the-Use-of',
        trusted: true
      },
      {
        id: 'r3',
        title: 'CDC: Breastfeeding Guidance',
        type: 'WEBSITE',
        url: 'https://www.cdc.gov/breastfeeding/php/guidelines-recommendations/index.html',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '12',
    slug: 'babyproofing-essentials',
    title: 'Babyproofing Essentials (6-12 Months)',
    category: 'SAFETY',
    content: `# Complete Babyproofing Guide

## Home Safety Walk-Through Checklist

### Kitchen:
✓ Install cabinet locks (especially under sink)
✓ Use stove knob covers
✓ Lock away sharp objects
✓ Secure refrigerator
✓ Move appliances from counter edges
✓ Store plastic bags out of reach
✓ Install drawer stops

### Living Areas:
✓ Cover electrical outlets
✓ Secure TV and furniture to walls
✓ Pad sharp corners
✓ Remove or secure loose cords
✓ Move breakable items up high
✓ Block fireplace access
✓ Secure window blind cords

### Bathroom:
✓ Lock medicine cabinets
✓ Use toilet locks
✓ Store razors/medications up high
✓ Non-slip bath mats
✓ Set water heater to 120°F
✓ Lock cleaning products
✓ Keep small appliances unplugged

### Bedroom/Nursery:
✓ Lower crib mattress
✓ Remove crib mobiles when baby can sit
✓ Anchor tall furniture
✓ Keep cords 3+ feet from crib
✓ Remove small objects
✓ Secure window locks
✓ Check toy safety

### Stairs and Doors:
✓ Install safety gates (top and bottom)
✓ Use door knob covers
✓ Install door stops
✓ Check for finger pinch areas
✓ Secure sliding doors

## Choking Prevention

### High-Risk Foods to Avoid:
- Whole grapes (cut lengthwise)
- Hot dogs (cut lengthwise then pieces)
- Nuts and seeds
- Popcorn
- Hard candy
- Raw carrots (cook until soft)
- Apple chunks (grate or cook)
- Peanut butter (thin it out)
- Marshmallows
- Chewing gum

### Choking Hazards Around Home:
- Coins
- Button batteries
- Magnets
- Marbles
- Small toy parts
- Balloons (uninflated or popped)
- Jewelry
- Pet food

### Safe Eating Practices:
- Always supervise eating
- Baby sits upright
- No eating while crawling/walking
- Cut food appropriately
- Avoid distractions during meals

## Water and Burn Safety

### Bath Safety:
- Never leave alone in bath (not even briefly)
- Fill tub with 2-3 inches water
- Check temperature with elbow
- Have everything ready before starting
- Drain immediately after bath

### Burn Prevention:
- Set water heater to 120°F maximum
- Test bath water before baby enters
- Keep hot drinks away from baby
- Don't hold baby while cooking
- Turn pot handles inward
- Use back burners when possible
- Check car seat temperature in summer

### Pool/Water Safety:
- Constant supervision near any water
- Empty buckets and tubs immediately
- Fence pools with self-closing gates
- Learn infant CPR
- No bath seats without supervision`,
    excerpt: 'Home hazards, cords and outlets, anchoring furniture, choking hazards, water safety basics.',
    minAgeMonths: 6,
    maxAgeMonths: 12,
    tags: ['safety', 'babyproofing', 'choking_hazards', 'home_safety'],
    priority: 2,
    featured: false,
    readTime: 8,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Home Safety Checklist',
        content: 'Room-by-room babyproofing guide.',
        order: 1,
        type: 'CHECKLIST'
      },
      {
        id: 's2',
        title: 'Choking Prevention',
        content: 'Foods and objects to avoid.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Water and Burn Safety',
        content: 'Preventing drowning and burns.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'AAP: Home Safety',
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org',
        description: 'Search for home safety articles',
        trusted: true
      },
      {
        id: 'r2',
        title: 'NHS: Safety and First Aid',
        type: 'WEBSITE',
        url: 'https://www.nhs.uk',
        description: 'First aid and hazards information',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '13',
    slug: 'twelve-month-nutrition-transition',
    title: '12-Month Transition: Whole Milk & Balanced Diet',
    category: 'FEEDING',
    subcategory: 'HEALTH',
    content: `# 12-Month Feeding Transition Guide

## Whole Milk Transition

### When to Start:
- After 12 months (not before)
- Can continue breastfeeding if desired
- Formula no longer necessary after 12 months

### How to Transition:
**Gradual approach (recommended):**
- Week 1: 3/4 formula, 1/4 whole milk
- Week 2: 1/2 formula, 1/2 whole milk
- Week 3: 1/4 formula, 3/4 whole milk
- Week 4: Full whole milk

**Direct switch:**
- Some babies do fine switching immediately
- Watch for any digestive issues

### Milk Guidelines:
- **Type:** Whole milk until age 2 (fat needed for brain development)
- **Amount:** 16-24 oz per day maximum
- **Temperature:** Can serve cold, room temperature, or warm
- **Alternatives:** If dairy allergy, consult pediatrician

## Moving from Bottles to Cups

### Timeline Goals:
- 12 months: Introduce open cup and straw cup
- 15 months: Bottles only at specific times
- 18 months: Complete bottle weaning

### Cup Progression:
1. **Sippy cup with handles** (transitional)
2. **Straw cup** (good for development)
3. **Open cup** (ultimate goal)

### Bottle Weaning Tips:
- Start with midday bottles
- Save bedtime bottle for last
- Offer cup with meals
- Make cups special (fun colors, characters)
- Comfort in other ways at bedtime

### If Resistance Occurs:
- Don't force it
- Offer choices of cups
- Let child pick special cup
- Model drinking from cup
- Dilute bottle contents gradually

## Balanced Diet Variety

### Daily Food Groups:
1. **Grains:** 4-6 servings
   - Whole grain bread, cereal, pasta, rice

2. **Fruits:** 2-3 servings
   - Fresh, frozen, or canned (no added sugar)

3. **Vegetables:** 2-3 servings
   - Various colors, cooked soft

4. **Protein:** 2 servings
   - Meat, poultry, fish, eggs, beans, tofu

5. **Dairy:** 2-3 servings
   - Whole milk, yogurt, cheese

### Sample Daily Menu:
**Breakfast:**
- Scrambled egg
- Whole grain toast strips
- Banana slices
- Whole milk

**Morning Snack:**
- Whole milk yogurt
- Berries

**Lunch:**
- Grilled cheese sandwich
- Steamed carrot sticks
- Apple slices
- Water

**Afternoon Snack:**
- Crackers with hummus
- Whole milk

**Dinner:**
- Chicken pieces
- Sweet potato
- Green beans
- Whole milk

### Foods to Avoid/Limit:
- Honey (until 12 months)
- Choking hazards (see safety guide)
- Added sugars and salt
- Juice (limit to 4 oz/day if any)
- Processed foods

### Mealtime Safety:
- Always supervise eating
- Cut foods appropriately
- Seated eating only
- No force feeding
- Family meals when possible`,
    excerpt: 'Transition from formula, continued breastfeeding if desired, cups vs. bottles, balanced diet and textures.',
    minAgeMonths: 12,
    maxAgeMonths: 13,
    tags: ['whole_milk', 'toddler_diet', 'feeding_transition', 'weaning'],
    priority: 2,
    featured: false,
    readTime: 7,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Whole Milk Transition',
        content: 'When and how to switch from formula.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Cup Training',
        content: 'Moving from bottles to cups.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Balanced Diet',
        content: 'Food groups and meal planning.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'AAP: Nutrition Guidance',
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org',
        description: 'Toddler nutrition articles',
        trusted: true
      },
      {
        id: 'r2',
        title: 'WHO: Complementary Feeding',
        type: 'WEBSITE',
        url: 'https://www.who.int/health-topics/complementary-feeding',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '14',
    slug: 'first-year-dental-care',
    title: 'Dental Care in the First Year',
    category: 'HEALTH',
    content: `# Baby's First Year Dental Guide

## Brushing with Fluoride

### When to Start:
- **Before teeth:** Wipe gums with damp cloth after feeds
- **First tooth appears:** Start brushing twice daily
- **By 12 months:** Established brushing routine

### Fluoride Toothpaste Guidelines:
- **Under 3 years:** Rice grain-sized smear
- **3-6 years:** Pea-sized amount
- **Type:** Use fluoride toothpaste (prevents cavities)
- **Concentration:** 1000-1500 ppm fluoride

### How to Brush Baby's Teeth:
1. Use soft-bristled, age-appropriate brush
2. Angle brush 45 degrees to gums
3. Gentle circular motions
4. Brush all surfaces (front, back, chewing)
5. Don't rinse after (maximizes fluoride benefit)
6. Make it fun with songs or games

### Positioning for Brushing:
- Lap position (baby's head in your lap)
- Knee-to-knee with partner
- Standing behind while baby looks in mirror
- Whatever works for your baby!

## First Dentist Visit

### When to Schedule:
- **First visit:** By first birthday or within 6 months of first tooth
- **Why early:** Establish dental home, prevent problems

### What Happens:
- Quick, friendly exam
- Demonstrate proper brushing
- Discuss fluoride needs
- Address parent questions
- Plan next visit (usually 6 months)

### Preparing Baby:
- Read books about dentist
- Play "dentist" at home
- Stay positive and calm
- Schedule when baby is well-rested
- Bring comfort item

### Questions to Ask:
- Fluoride supplementation needs?
- Teething relief tips?
- Pacifier/thumb sucking concerns?
- Injury prevention?
- Diet recommendations?

## Preventing Bottle/Sleep Caries

### What Causes Bottle Caries:
- Prolonged bottle use (especially at night)
- Sugary liquids (including milk) pooling around teeth
- Frequent sipping throughout day
- Putting baby to bed with bottle

### Prevention Strategies:
✓ Never put baby to bed with bottle
✓ Only water in bottles after 12 months (except meals)
✓ Finish bottles within 20 minutes
✓ Clean teeth after last feed
✓ Don't use bottle as pacifier
✓ Transition to cup by 12-14 months
✓ Avoid juice or sugary drinks

### Signs of Early Decay:
- White spots on teeth (early stage)
- Brown spots or lines
- Sensitivity to temperature
- Pain or fussiness
- Visible holes in teeth

### Healthy Habits:
- Water between meals
- Limit sugary snacks
- Regular brushing routine
- Dental visits every 6 months
- Model good oral hygiene`,
    excerpt: 'First tooth care, fluoride toothpaste use, first dental visit timing, bottle caries prevention.',
    minAgeMonths: 6,
    maxAgeMonths: 24,
    tags: ['dental', 'fluoride', 'first_dentist', 'oral_hygiene', 'cavity_prevention'],
    priority: 2,
    featured: false,
    readTime: 6,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Brushing Basics',
        content: 'When and how to brush baby teeth.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'First Dental Visit',
        content: 'When to go and what to expect.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Preventing Cavities',
        content: 'Avoiding bottle caries and decay.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'CDC: Oral Health',
        type: 'WEBSITE',
        url: 'https://www.cdc.gov/parents/infants/index.html',
        description: 'Infant oral health information',
        trusted: true
      },
      {
        id: 'r2',
        title: 'AAP: Oral Health',
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org',
        description: 'Dental care articles',
        trusted: true
      }
    ],
    faqs: []
  },
  {
    id: '15',
    slug: 'car-seat-safety-infants',
    title: 'Car Seat Safety 0-12 Months',
    category: 'SAFETY',
    content: `# Complete Car Seat Safety Guide

## Rear-Facing Guidelines

### The Golden Rule:
**Keep rear-facing as long as possible** - at least until age 2, ideally until they outgrow rear-facing limits of their seat.

### Why Rear-Facing is Safer:
- Supports head, neck, and spine
- Distributes crash forces across back
- Reduces stress on developing neck
- 5x safer than forward-facing for toddlers

### When to Turn Forward:
Only when child exceeds EITHER:
- Maximum weight for rear-facing (usually 40-50 lbs)
- Maximum height for rear-facing (head 1" from top)

### Common Concerns Addressed:
**"Their legs look cramped"**
- Bent legs are safe and comfortable
- Leg injuries rare in rear-facing
- Much safer than potential neck/spine injuries

**"They can't see anything"**
- Babies are content looking at back seat
- Use mirrors for interaction
- Safety more important than view

## Proper Harnessing

### Harness Position:
- **Rear-facing:** Straps at or below shoulders
- **Forward-facing:** Straps at or above shoulders

### Harness Tightness:
- **Pinch test:** Can't pinch excess strap at shoulders
- **Chest clip:** At armpit level
- **No bulky clothing:** Use blankets over harness

### Common Mistakes:
- Twisted straps (check entire length)
- Loose harness (fails pinch test)
- Chest clip too low (stomach level)
- After-market products (not crash-tested)

## Installation and Angle

### Installation Method:
Choose ONE (never both):
1. **LATCH System:**
   - Use for seats under 65 lbs total (child + seat)
   - Check vehicle manual for positions
   - Tighten until less than 1" movement

2. **Seat Belt:**
   - Lock seat belt (check manual for method)
   - Thread through correct path
   - Less than 1" movement at belt path

### Recline Angle:
- **Newborns:** 45-degree angle
- **Older babies:** 30-45 degrees (check indicator)
- **Use pool noodle/towel if needed** (if allowed by manufacturer)

### Middle vs. Side Position:
- Middle is safest if it fits properly
- Side positions okay if:
  - Better installation achieved
  - Multiple car seats needed
  - Middle lacks proper anchors

## Installation Resources

### Free Inspection Services:
1. **Local fire stations** (call ahead)
2. **Police stations** (call ahead)
3. **Hospitals** (many offer services)
4. **Certified technicians** 

### Find Help:
- **NHTSA.gov:** Car seat inspection stations
- **SeatCheck.org:** Technician locator
- **SafeKids.org:** Local events

### Self-Check Tips:
✓ Read both manuals (car seat AND vehicle)
✓ Register your seat for recalls
✓ Replace after any crash
✓ Check expiration date (usually 6-10 years)
✓ Never use second-hand without history
✓ Remove before washing cover

### Travel Tips:
- **Airplane:** FAA-approved seats recommended
- **Taxi/Uber:** Bring your seat
- **Rental cars:** Reserve car seat or bring yours`,
    excerpt: 'Rear-facing guidelines, harnessing, installation checks, travel tips.',
    minAgeMonths: 0,
    maxAgeMonths: 12,
    tags: ['car_seat', 'safety', 'travel', 'rear_facing'],
    priority: 1,
    featured: true,
    readTime: 8,
    views: 0,
    likes: 0,
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    sections: [
      {
        id: 's1',
        title: 'Rear-Facing Best Practices',
        content: 'Why and how long to keep rear-facing.',
        order: 1,
        type: 'TEXT'
      },
      {
        id: 's2',
        title: 'Proper Harnessing',
        content: 'Correct harness position and tightness.',
        order: 2,
        type: 'TEXT'
      },
      {
        id: 's3',
        title: 'Installation Guide',
        content: 'LATCH vs seatbelt, angles, and checks.',
        order: 3,
        type: 'TEXT'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'AAP: Car Seats Information',
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org/English/safety-prevention/on-the-go/Pages/Car-Safety-Seats-Information-for-Families.aspx',
        trusted: true
      },
      {
        id: 'r2',
        title: 'AAP: Rear-Facing Car Seats',
        type: 'WEBSITE',
        url: 'https://www.healthychildren.org/English/safety-prevention/on-the-go/Pages/Rear-Facing-Car-Seats-for-Infants-Toddlers.aspx',
        trusted: true
      }
    ],
    faqs: []
  }
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const ageMonths = searchParams.get('ageMonths')
    const search = searchParams.get('search')
    const featured = searchParams.get('featured')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    let filteredGuides = [...guides]

    // Filter by category
    if (category) {
      filteredGuides = filteredGuides.filter(g => g.category === category)
    }

    // Filter by age
    if (ageMonths) {
      const age = parseInt(ageMonths)
      filteredGuides = filteredGuides.filter(g => {
        const minAge = g.minAgeMonths ?? 0
        const maxAge = g.maxAgeMonths ?? 999
        return age >= minAge && age <= maxAge
      })
    }

    // Filter by search term
    if (search) {
      const searchLower = search.toLowerCase()
      filteredGuides = filteredGuides.filter(g =>
        g.title.toLowerCase().includes(searchLower) ||
        g.content.toLowerCase().includes(searchLower) ||
        g.tags.some(tag => tag.toLowerCase().includes(searchLower))
      )
    }

    // Filter by featured
    if (featured === 'true') {
      filteredGuides = filteredGuides.filter(g => g.featured)
    }

    // Sort by priority and views
    filteredGuides.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority
      return b.views - a.views
    })

    // Apply pagination
    const paginatedGuides = filteredGuides.slice(offset, offset + limit)

    return NextResponse.json({
      guides: paginatedGuides,
      total: filteredGuides.length,
      limit,
      offset
    })
  } catch (error) {
    console.error('Error fetching guides:', error)
    return NextResponse.json(
      { error: 'Failed to fetch guides' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const newGuide: Guide = {
      id: Date.now().toString(),
      slug: body.slug || body.title.toLowerCase().replace(/\s+/g, '-'),
      title: body.title,
      subtitle: body.subtitle,
      category: body.category,
      subcategory: body.subcategory,
      content: body.content,
      excerpt: body.excerpt,
      coverImage: body.coverImage,
      author: body.author,
      reviewedBy: body.reviewedBy,
      publishedAt: body.publishedAt || new Date().toISOString(),
      lastReviewedAt: body.lastReviewedAt,
      version: body.version || 1,
      minAgeMonths: body.minAgeMonths,
      maxAgeMonths: body.maxAgeMonths,
      tags: body.tags || [],
      difficulty: body.difficulty,
      readTime: body.readTime,
      priority: body.priority || 0,
      featured: body.featured || false,
      views: 0,
      likes: 0,
      shares: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sections: body.sections || [],
      resources: body.resources || [],
      faqs: body.faqs || []
    }

    guides.push(newGuide)
    return NextResponse.json(newGuide, { status: 201 })
  } catch (error) {
    console.error('Error creating guide:', error)
    return NextResponse.json(
      { error: 'Failed to create guide' },
      { status: 500 }
    )
  }
}