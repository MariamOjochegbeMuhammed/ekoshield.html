/* =========================================================================
   EKOSHIELD ASSURANCE PLC — SHARED DATA MODULE
   Single source of truth for products, pricing, blog content, FAQs,
   testimonials and demo seed records. Every page reads from this file
   instead of hardcoding insurance content locally.

   This is a FICTIONAL DEMONSTRATION dataset for a portfolio project.
   Pricing rules are illustrative only and are not actuarial rates.
   Loaded as a plain script (no bundler) so it works even when the site is
   opened directly from disk (file://) without a local server.
   ========================================================================= */
(function (global) {
  "use strict";

  var COMPANY = {
    name: "EkoShield Assurance Plc",
    shortName: "EkoShield",
    tagline: "Modern Protection for Everyday Lagos.",
    address: "14B Admiralty Way, Lekki Phase 1, Lagos, Nigeria.",
    phone: "+234 (0) 1 700 8890",
    claimsHotline: "+234 809 555 0192",
    email: "hello@ekoshield.ng",
    claimsEmail: "claims@ekoshield.ng",
    naicomRef: "RIC-089/2021 (fictional reference)",
    mission: "To make reliable protection more accessible through transparent insurance solutions, responsive customer service and technology-driven experiences.",
    vision: "To redefine everyday insurance through innovation, trust and accessible financial protection.",
    values: ["Trust", "Transparency", "Innovation", "Customer Commitment", "Accountability"],
    social: {
      twitter: "https://twitter.com/",
      facebook: "https://facebook.com/",
      instagram: "https://instagram.com/",
      linkedin: "https://linkedin.com/"
    }
  };

  var LAGOS_AREAS = [
    "Lekki Phase 1", "Victoria Island", "Ikoyi", "Ikeja", "Yaba", "Surulere",
    "Ajah", "Gbagada", "Maryland", "Apapa", "Ojota", "Festac Town", "Magodo"
  ];

  /* ------------------------------ Add-ons ------------------------------ */
  var ADDONS = {
    AUTO: [
      { id: "ADD-01", name: "Lagos Flood Extension", description: "Covers flood/flash-flood damage to your vehicle during rainy season.", flatFeeNGN: 12000 },
      { id: "ADD-02", name: "24/7 Roadside Recovery", description: "Round-the-clock towing and recovery across Lekki and the Mainland.", flatFeeNGN: 8500 }
    ]
  };

  /* ---------------------------- Products -------------------------------- */
  var PRODUCTS = [
    {
      id: "POL-AUTO-001",
      slug: "danfo-safe-auto-cover",
      name: "Danfo-Safe Auto Cover",
      category: "Motor Insurance",
      icon: "car",
      audience: "Private car owners & ride-hailing drivers",
      shortDescription: "Third-party and comprehensive motor cover built for Lagos traffic realities.",
      startingPremiumLabel: "From ₦15,000/year",
      startingPremium: 15000,
      premiumFrequency: "year",
      highlights: [
        "Third-party injury & property damage",
        "Flood damage protection",
        "24-hour Lekki & Mainland towing"
      ],
      coverage: [
        "Third-party injury and property damage",
        "Lagos traffic collision protection",
        "Flood damage",
        "24-hour Lekki and Mainland towing assistance"
      ],
      coverageTypes: ["Third Party", "Comprehensive"],
      addons: ADDONS.AUTO,
      pricing: {
        type: "auto",
        thirdPartyFlatNGN: 15000,
        comprehensiveRate: 0.035
      }
    },
    {
      id: "POL-HEALTH-001",
      slug: "ekocare-flex-health",
      name: "EkoCare Flex Health",
      category: "Health Insurance / HMO",
      icon: "heart-pulse",
      audience: "Individuals, families & technology startups",
      shortDescription: "Flexible HMO cover with outpatient, maternity and telemedicine access.",
      startingPremiumLabel: "From ₦45,000/year",
      startingPremium: 45000,
      premiumFrequency: "year",
      highlights: [
        "Outpatient, malaria & typhoid treatment",
        "Telemedicine & maternity coverage",
        "Access to 400+ proposed Lagos hospitals"
      ],
      coverage: [
        "Outpatient care",
        "Malaria treatment",
        "Typhoid treatment",
        "Telemedicine",
        "Maternity coverage",
        "Access to a proposed network of 400+ Lagos hospitals"
      ],
      coverageTypes: ["Individual", "Family", "Corporate"],
      addons: [],
      pricing: {
        type: "health",
        baseNGN: 45000,
        perExtraMemberNGN: 18000,
        corporatePerEmployeeNGN: 32000
      }
    },
    {
      id: "POL-HOME-001",
      slug: "ileya-home-guard",
      name: "Ileya & Home Guard",
      category: "Property Insurance",
      icon: "home",
      audience: "Homeowners & tenants in Lagos",
      shortDescription: "Protects your home or rented property against fire, flood and burglary.",
      startingPremiumLabel: "From ₦25,000/year",
      startingPremium: 25000,
      premiumFrequency: "year",
      highlights: [
        "Fire, burglary & flooding cover",
        "Electrical surge protection for appliances",
        "Cover for owners and tenants"
      ],
      coverage: [
        "Fire",
        "Burglary",
        "Flooding",
        "Electrical surge damage to appliances"
      ],
      coverageTypes: ["Owner-Occupied", "Tenant", "Rental/Investment"],
      addons: [],
      pricing: {
        type: "property",
        baseNGN: 25000,
        valueRate: 0.004,
        tenantDiscount: 0.15,
        floodProneLoading: 0.1
      }
    },
    {
      id: "POL-SME-001",
      slug: "hustleprotect-sme",
      name: "HustleProtect SME",
      category: "Business Insurance",
      icon: "briefcase",
      audience: "Retail shops, tech hubs & SMEs",
      shortDescription: "Protects your business against fire, theft, goods-in-transit loss and liability.",
      startingPremiumLabel: "From ₦60,000/year",
      startingPremium: 60000,
      premiumFrequency: "year",
      highlights: [
        "Goods in transit & shop fire",
        "Theft & public liability",
        "Employee group life option"
      ],
      coverage: [
        "Goods in transit",
        "Shop fire",
        "Theft",
        "Public liability",
        "Employee group life"
      ],
      coverageTypes: ["Retail / Shop", "Tech / Services", "Logistics", "Hospitality"],
      addons: [],
      pricing: {
        type: "sme",
        baseNGN: 60000,
        perEmployeeNGN: 4500,
        assetRate: 0.01,
        groupLifeAddonNGN: 15000
      }
    },
    {
      id: "POL-LIFE-001",
      slug: "termlife-legacy",
      name: "TermLife Legacy",
      category: "Life Insurance",
      icon: "shield-plus",
      audience: "Breadwinners & parents",
      shortDescription: "Term life protection with a death benefit, disability cover and education rider.",
      startingPremiumLabel: "From ₦10,000/month",
      startingPremium: 10000,
      premiumFrequency: "month",
      highlights: [
        "Death benefit & disability cover",
        "Children's education trust rider",
        "Flexible payment frequency"
      ],
      coverage: [
        "Death benefit",
        "Permanent disability benefit",
        "Children's education trust rider"
      ],
      coverageTypes: ["Individual Term Life"],
      addons: [],
      pricing: {
        type: "life",
        baseMonthlyNGN: 10000,
        perMillionCoverageNGN: 650,
        educationRiderMonthlyNGN: 3500,
        ageLoadingOver40: 0.25
      }
    }
  ];

  function getProductBySlug(slug) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].slug === slug) return PRODUCTS[i];
    }
    return null;
  }
  function getProductById(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  /* ------------------------------- FAQs ---------------------------------- */
  var FAQS = [
    { q: "What types of insurance does EkoShield offer?", a: "EkoShield offers five core demonstration products: Danfo-Safe Auto Cover (motor), EkoCare Flex Health (HMO), Ileya & Home Guard (property), HustleProtect SME (business) and TermLife Legacy (life insurance)." },
    { q: "How do I calculate my insurance premium?", a: "Use the Get an Instant Quote calculator. Select a product, enter the requested details and the calculator will generate an illustrative estimated premium instantly." },
    { q: "Can I pay monthly?", a: "Yes. Depending on the product, you can choose monthly, quarterly or annual payment frequency during the quote and purchase workflow." },
    { q: "How do I submit an insurance claim?", a: "Visit the Claims Centre, select \"Submit a New Claim\", provide your policy number and incident details, and upload any supporting documents. You will receive a claim reference number to track progress." },
    { q: "Can I manage my policies online?", a: "Yes. Registered customers can view active policies, download policy documents, track claims and review payment history from their dashboard." },
    { q: "How long does claims processing take?", a: "Our illustrative service standard targets a 48-hour review window for straightforward claims. This is a demonstration goal, not a verified operational guarantee." }
  ];

  /* ---------------------------- Testimonials ------------------------------ */
  var TESTIMONIALS = [
    {
      quote: "Someone bashed my bumper near Ojota at 7 PM. I uploaded the video on the EkoShield app that night, and the repair funds hit my GTBank account before Thursday.",
      name: "Chinedu Okafor",
      role: "Product Designer, Surulere"
    },
    {
      quote: "Setting up health and device insurance for my 15-person logistics startup took less than 20 minutes.",
      name: "Amina Balogun",
      role: "Founder, SwiftDrop Logistics (Ikeja)"
    }
  ];

  /* ------------------------------ Blog ------------------------------------ */
  var ARTICLES = [
    {
      slug: "third-party-vs-comprehensive-motor-insurance-nigeria",
      title: "Understanding Third-Party vs Comprehensive Motor Insurance in Nigeria",
      category: "Motor Insurance",
      author: "EkoShield Editorial Team",
      date: "2026-01-12",
      readingTime: "6 min read",
      excerpt: "A practical breakdown of what each motor cover type protects against and how to decide which one fits your vehicle and budget.",
      content: [
        { h: "What third-party cover protects" },
        { p: "Third-party motor insurance covers injury or damage you cause to other people or their property. It is the minimum legally expected cover for most drivers and is typically the most affordable option, illustratively priced from ₦15,000 per year on the Danfo-Safe Auto Cover plan." },
        { h: "What comprehensive cover adds" },
        { p: "Comprehensive cover extends protection to your own vehicle, including fire, theft and (on Danfo-Safe) flood damage that is common during the Lagos rainy season. Because it protects the insured vehicle's value, the illustrative premium is calculated as a percentage of the vehicle's declared value rather than a flat fee." },
        { h: "Which one should you choose?" },
        { p: "If you drive an older vehicle with low resale value, third-party cover may be sufficient. If you depend on your car for ride-hailing income or financed a newer vehicle, comprehensive cover with add-ons such as the Lagos Flood Extension and 24/7 Roadside Recovery is worth the additional premium." }
      ]
    },
    {
      slug: "lagos-homeowners-flood-protection",
      title: "Why Lagos Homeowners Should Consider Flood Protection",
      category: "Property Insurance",
      author: "EkoShield Editorial Team",
      date: "2026-02-03",
      readingTime: "5 min read",
      excerpt: "Seasonal flooding affects thousands of Lagos properties every year. Here's how flood-aware cover works.",
      content: [
        { h: "Lagos and seasonal flooding" },
        { p: "Low-lying areas across Lagos experience recurring flash flooding during the rainy season, particularly affecting ground-floor properties and electrical appliances." },
        { h: "How Ileya & Home Guard responds" },
        { p: "The Ileya & Home Guard property plan illustratively prices in a flood-prone location loading, so homes in historically flood-affected areas are rated transparently rather than being silently excluded." },
        { h: "Tenants are covered too" },
        { p: "Renters can take out a tenant-focused policy at a discounted illustrative rate that covers contents and appliances rather than the building structure itself." }
      ]
    },
    {
      slug: "beginners-guide-health-insurance-nigeria",
      title: "A Beginner's Guide to Health Insurance in Nigeria",
      category: "Health Insurance",
      author: "EkoShield Editorial Team",
      date: "2026-02-20",
      readingTime: "7 min read",
      excerpt: "New to HMO cover? Here's what outpatient, maternity and telemedicine benefits typically mean in practice.",
      content: [
        { h: "Why HMO cover matters" },
        { p: "Out-of-pocket healthcare costs in Lagos can be unpredictable. HMO-style cover such as EkoCare Flex Health spreads that cost across a fixed, illustrative annual or monthly premium." },
        { h: "Individual, family or corporate" },
        { p: "EkoCare Flex Health is illustratively priced per additional family member, or per employee for corporate / startup plans, so growing teams can budget predictably." },
        { h: "What's typically included" },
        { p: "Outpatient visits, malaria and typhoid treatment, telemedicine consultations and maternity coverage are core benefits in the demonstration plan design." }
      ]
    },
    {
      slug: "smes-protect-business-against-unexpected-losses",
      title: "How SMEs Can Protect Their Businesses Against Unexpected Losses",
      category: "Business Insurance",
      author: "EkoShield Editorial Team",
      date: "2026-03-05",
      readingTime: "6 min read",
      excerpt: "From goods-in-transit loss to shop fire, here is how small businesses can think about risk transfer.",
      content: [
        { h: "Common SME risks in Lagos" },
        { p: "Retail shops and logistics-heavy businesses face risks ranging from theft and fire to damaged goods in transit between warehouses and customers." },
        { h: "How HustleProtect SME is structured" },
        { p: "The plan illustratively combines a flat base premium with a per-employee loading and an asset-value-based rate, so pricing scales with the size of the business rather than being one-size-fits-all." },
        { h: "Consider employee group life" },
        { p: "Adding group life cover for staff is a relatively low illustrative cost that can materially improve how a small business supports its team." }
      ]
    },
    {
      slug: "what-to-do-after-a-road-accident-in-lagos",
      title: "What to Do Immediately After a Road Accident in Lagos",
      category: "Motor Insurance",
      author: "EkoShield Editorial Team",
      date: "2026-03-18",
      readingTime: "4 min read",
      excerpt: "A quick, practical checklist for the first 30 minutes after a collision.",
      content: [
        { h: "1. Prioritise safety" },
        { p: "Move to a safe location if possible, switch on hazard lights and check for injuries before anything else." },
        { h: "2. Document everything" },
        { p: "Take clear photos and, where possible, a short video of all vehicles involved, visible damage, plate numbers and the surrounding location." },
        { h: "3. Notify EkoShield" },
        { p: "Call the 24/7 Claims Hotline or submit a new claim through the Claims Centre as soon as it is safe to do so, attaching your photos and videos as supporting documents." },
        { h: "4. Keep your reference number" },
        { p: "Every claim is issued a unique claim reference you can use to track its status through Submitted, Under Review, Approved and Settled stages on your dashboard." }
      ]
    }
  ];

  function getArticleBySlug(slug) {
    for (var i = 0; i < ARTICLES.length; i++) {
      if (ARTICLES[i].slug === slug) return ARTICLES[i];
    }
    return null;
  }

  /* --------------------------- Claim statuses ------------------------------ */
  var CLAIM_STATUSES = [
    "Submitted",
    "Under Review",
    "Additional Information Required",
    "Approved",
    "Rejected",
    "Payment Processing",
    "Settled"
  ];

  var CLAIM_STATUS_COPY = {
    "Submitted": "We've received your claim and assigned a reference number.",
    "Under Review": "A claims officer is reviewing your incident details and documents.",
    "Additional Information Required": "We need a bit more information or documentation from you.",
    "Approved": "Your claim has been approved and is moving to settlement.",
    "Rejected": "Your claim was not approved. See the notes for details.",
    "Payment Processing": "Approved settlement funds are being processed for transfer.",
    "Settled": "Your claim has been settled and closed."
  };

  /* ------------------------------ Seed data -------------------------------- */
  var SEED_ADMIN = {
    id: "ADM-1001",
    fullName: "Folasade Adeyemi",
    email: "admin@ekoshield.ng",
    password: "Admin@2026",
    role: "admin",
    createdAt: "2026-01-01T09:00:00.000Z"
  };

  var SEED_USER = {
    id: "USR-99281",
    fullName: "Tunde Bakare",
    email: "tunde.bakare@example.ng",
    phone: "+234 802 123 4567",
    password: "Demo@1234",
    role: "customer",
    createdAt: "2026-01-05T09:00:00.000Z"
  };

  var SEED_POLICIES = [
    {
      id: "pol_seed_1",
      policyNumber: "EKO-2026-88412",
      userId: SEED_USER.id,
      productId: "POL-AUTO-001",
      productName: "Danfo-Safe Auto Cover",
      category: "Motor Insurance",
      coverageType: "Comprehensive",
      vehicle: "2019 Toyota Camry",
      plateNumber: "LND-482-AA",
      premium: 227500,
      premiumFrequency: "year",
      status: "Active",
      startDate: "2026-04-16",
      expiryDate: "2027-04-15",
      addons: ["Lagos Flood Extension"]
    },
    {
      id: "pol_seed_2",
      policyNumber: "EKO-2026-55120",
      userId: SEED_USER.id,
      productId: "POL-HEALTH-001",
      productName: "EkoCare Flex Health",
      category: "Health Insurance / HMO",
      coverageType: "Family",
      premium: 99000,
      premiumFrequency: "year",
      status: "Active",
      startDate: "2026-02-01",
      expiryDate: "2027-01-31",
      addons: []
    },
    {
      id: "pol_seed_3",
      policyNumber: "EKO-2025-10093",
      userId: SEED_USER.id,
      productId: "POL-HOME-001",
      productName: "Ileya & Home Guard",
      category: "Property Insurance",
      coverageType: "Tenant",
      premium: 25000,
      premiumFrequency: "year",
      status: "Expired",
      startDate: "2025-03-01",
      expiryDate: "2026-02-28",
      addons: []
    }
  ];

  var SEED_QUOTES = [
    {
      id: "qte_seed_1",
      quoteReference: "QTE-EKO-48213",
      userId: SEED_USER.id,
      productId: "POL-LIFE-001",
      productName: "TermLife Legacy",
      calculatedPremium: 23500,
      premiumFrequency: "month",
      inputSummary: "Age 34 · ₦20,000,000 cover · Education rider included",
      status: "Saved",
      createdAt: "2026-05-02T10:20:00.000Z",
      expiresAt: "2026-06-01T10:20:00.000Z"
    }
  ];

  var SEED_CLAIMS = [
    {
      id: "clm_seed_1",
      claimReference: "CLM-EKO-77341",
      policyNumber: "EKO-2026-88412",
      userId: SEED_USER.id,
      category: "Motor Insurance",
      description: "Rear bumper collision near Ojota during evening traffic.",
      incidentDate: "2026-05-10",
      incidentLocation: "Ojota, Lagos",
      estimatedLoss: 180000,
      contactPhone: SEED_USER.phone,
      documents: ["incident_photo_1.jpg", "incident_video.mp4"],
      status: "Settled",
      statusHistory: [
        { status: "Submitted", date: "2026-05-10T20:05:00.000Z", note: "Claim submitted via mobile dashboard." },
        { status: "Under Review", date: "2026-05-11T09:30:00.000Z", note: "Assigned to claims officer." },
        { status: "Approved", date: "2026-05-12T14:00:00.000Z", note: "Approved for repair settlement." },
        { status: "Payment Processing", date: "2026-05-13T11:00:00.000Z", note: "Settlement transfer initiated." },
        { status: "Settled", date: "2026-05-14T16:45:00.000Z", note: "Funds confirmed received by customer." }
      ]
    }
  ];

  var SEED_PAYMENTS = [
    { id: "pay_seed_1", userId: SEED_USER.id, policyNumber: "EKO-2026-88412", amount: 227500, currency: "NGN", provider: "Paystack (DEMO)", reference: "PSK-DEMO-88412A", status: "Successful", createdAt: "2026-04-16T08:00:00.000Z" },
    { id: "pay_seed_2", userId: SEED_USER.id, policyNumber: "EKO-2026-55120", amount: 99000, currency: "NGN", provider: "Flutterwave (DEMO)", reference: "FLW-DEMO-55120A", status: "Successful", createdAt: "2026-02-01T08:00:00.000Z" },
    { id: "pay_seed_3", userId: SEED_USER.id, policyNumber: "EKO-2025-10093", amount: 25000, currency: "NGN", provider: "Paystack (DEMO)", reference: "PSK-DEMO-10093A", status: "Successful", createdAt: "2025-03-01T08:00:00.000Z" }
  ];

  var SEED_NOTIFICATIONS = [
    { id: "ntf_seed_1", userId: SEED_USER.id, title: "Claim settled", message: "Your claim CLM-EKO-77341 has been settled. Funds have been disbursed (DEMO).", isRead: false, createdAt: "2026-05-14T16:45:00.000Z" },
    { id: "ntf_seed_2", userId: SEED_USER.id, title: "Policy renewal reminder", message: "Your Ileya & Home Guard policy EKO-2025-10093 has expired. Renew to stay protected.", isRead: false, createdAt: "2026-03-01T08:00:00.000Z" },
    { id: "ntf_seed_3", userId: SEED_USER.id, title: "Welcome to EkoShield", message: "Your account was created successfully. Explore your dashboard to manage policies and claims.", isRead: true, createdAt: "2026-01-05T09:05:00.000Z" }
  ];

  global.EKO_DATA = {
    COMPANY: COMPANY,
    LAGOS_AREAS: LAGOS_AREAS,
    PRODUCTS: PRODUCTS,
    FAQS: FAQS,
    TESTIMONIALS: TESTIMONIALS,
    ARTICLES: ARTICLES,
    CLAIM_STATUSES: CLAIM_STATUSES,
    CLAIM_STATUS_COPY: CLAIM_STATUS_COPY,
    SEED_ADMIN: SEED_ADMIN,
    SEED_USER: SEED_USER,
    SEED_POLICIES: SEED_POLICIES,
    SEED_QUOTES: SEED_QUOTES,
    SEED_CLAIMS: SEED_CLAIMS,
    SEED_PAYMENTS: SEED_PAYMENTS,
    SEED_NOTIFICATIONS: SEED_NOTIFICATIONS,
    getProductBySlug: getProductBySlug,
    getProductById: getProductById,
    getArticleBySlug: getArticleBySlug
  };
})(window);
