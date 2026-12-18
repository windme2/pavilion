export type PropertyType = "House" | "Villa" | "Condo" | "Teak House";

export const PROPERTY_TYPES: PropertyType[] = ["House", "Villa", "Condo", "Teak House"];

export type Property = {
  id: string;
  title: string;
  /** neighbourhood, e.g. "Thonglor" */
  area: string;
  location: string;
  type: PropertyType;
  images: string[];
  sqm: number;
  beds: number;
  baths: number;
  /** property value in THB */
  price: number;
  /** minimum investment in THB */
  minInvest: number;
  /** projected net rental yield, % per year */
  yield: number;
  /** projected appreciation, % per year */
  appreciation: number;
  /** recommended hold period in years */
  holdYears: number;
  built: number;
  funded: number; // % at launch of the demo
  investors: number;
  rating: number;
  isNew?: boolean;
  lat: number;
  lon: number;
  occupancy: number;
  leaseRemaining: string;
  tenantType: string;
  description: string;
  highlights: string[];
  /** Thai copy of the text fields above */
  th: { description: string; highlights: string[]; tenantType: string; leaseRemaining: string };
};

export const properties: Property[] = [
  {
    id: "p1", title: "Thonglor Garden Villa", area: "Thonglor", location: "Thonglor, Bangkok", type: "Villa",
    images: ["/images/house-1.webp", "/images/int-1.webp", "/images/int-8.webp"],
    sqm: 420, beds: 4, baths: 4, price: 38_500_000, minInvest: 10_000, yield: 7.2, appreciation: 4.5, holdYears: 5, built: 2019,
    funded: 72, investors: 318, rating: 4.9, isNew: true, lat: 13.732, lon: 100.581,
    occupancy: 98, leaseRemaining: "26 months", tenantType: "Corporate executive",
    description: "A four-bedroom garden villa on a quiet soi off Thonglor, leased to a corporate tenant on a three-year contract. Walking distance to BTS Thong Lo, international schools and the Sukhumvit dining strip.",
    highlights: ["Corporate lease to 2028", "5 min walk to BTS", "Private pool & garden"],
    th: {
      description: "วิลล่าสวน 4 ห้องนอนในซอยเงียบย่านทองหล่อ ปล่อยเช่าให้ผู้เช่านิติบุคคลด้วยสัญญา 3 ปี เดินไป BTS ทองหล่อ โรงเรียนนานาชาติ และย่านร้านอาหารสุขุมวิทได้สะดวก",
      highlights: ["สัญญาเช่านิติบุคคลถึงปี 2571", "เดิน 5 นาทีถึง BTS", "สระว่ายน้ำและสวนส่วนตัว"],
      tenantType: "ผู้บริหารบริษัท",
      leaseRemaining: "26 เดือน",
    },
  },
  {
    id: "p2", title: "Sathorn Sky Residence", area: "Sathorn", location: "Sathorn, Bangkok", type: "Condo",
    images: ["/images/bld-3.webp", "/images/int-7.webp", "/images/int-4.webp"],
    sqm: 86, beds: 2, baths: 2, price: 14_200_000, minInvest: 10_000, yield: 6.4, appreciation: 3.8, holdYears: 5, built: 2021,
    funded: 54, investors: 204, rating: 4.8, lat: 13.72, lon: 100.53,
    occupancy: 96, leaseRemaining: "14 months", tenantType: "Expat finance lead",
    description: "High-floor two-bedroom unit in the heart of the Sathorn business district with skyline views. Strong demand from expat professionals keeps vacancy under 4%.",
    highlights: ["32nd floor, city view", "Vacancy < 4%", "Fully furnished"],
    th: {
      description: "ห้อง 2 ห้องนอนชั้นสูงใจกลางย่านธุรกิจสาทร เห็นวิวตึกสูงของเมือง ชาวต่างชาติวัยทำงานต้องการเช่ามาก อัตราห้องว่างจึงต่ำกว่า 4%",
      highlights: ["ชั้น 32 วิวเมือง", "ห้องว่างต่ำกว่า 4%", "เฟอร์นิเจอร์ครบพร้อมอยู่"],
      tenantType: "ผู้บริหารการเงินชาวต่างชาติ",
      leaseRemaining: "14 เดือน",
    },
  },
  {
    id: "p3", title: "Ari Courtyard House", area: "Ari", location: "Ari, Bangkok", type: "House",
    images: ["/images/house-5.webp", "/images/int-9.webp", "/images/int-1.webp"],
    sqm: 260, beds: 3, baths: 3, price: 22_900_000, minInvest: 10_000, yield: 6.8, appreciation: 5.2, holdYears: 6, built: 2016,
    funded: 88, investors: 412, rating: 4.9, isNew: true, lat: 13.7785, lon: 100.545,
    occupancy: 97, leaseRemaining: "19 months", tenantType: "Long-term family",
    description: "Renovated three-bedroom townhouse around a shaded courtyard in leafy Ari, one of Bangkok's fastest-appreciating neighbourhoods. Let to a family on a two-year lease.",
    highlights: ["Renovated 2024", "Top appreciation area", "Near BTS Ari"],
    th: {
      description: "ทาวน์เฮาส์ 3 ห้องนอนรีโนเวตใหม่ รอบลานกลางบ้านร่มรื่นในย่านอารีย์ ซึ่งเป็นหนึ่งในย่านที่ราคาขึ้นเร็วที่สุดของกรุงเทพฯ ปล่อยเช่าให้ครอบครัวด้วยสัญญา 2 ปี",
      highlights: ["รีโนเวตปี 2567", "ย่านราคาขึ้นเร็ว", "ใกล้ BTS อารีย์"],
      tenantType: "ครอบครัวเช่าระยะยาว",
      leaseRemaining: "19 เดือน",
    },
  },
  {
    id: "p4", title: "Bang Krachao Teak Retreat", area: "Bang Krachao", location: "Bang Krachao, Samut Prakan", type: "Teak House",
    images: ["/images/house-4.webp", "/images/int-4.webp", "/images/int-5.webp"],
    sqm: 210, beds: 3, baths: 2, price: 12_800_000, minInvest: 10_000, yield: 8.1, appreciation: 3.0, holdYears: 7, built: 2012,
    funded: 41, investors: 156, rating: 4.7, lat: 13.695, lon: 100.565,
    occupancy: 86, leaseRemaining: "Managed short-stay", tenantType: "Boutique hospitality",
    description: "A restored Thai teak house in Bangkok's green lung, operated as a boutique short-stay rental. Higher yield from tourism demand, with seasonal variation.",
    highlights: ["Short-stay rental", "Restored teak, 2022", "Riverside green zone"],
    th: {
      description: "เรือนไม้สักไทยที่บูรณะใหม่ในพื้นที่สีเขียวที่ได้ชื่อว่าปอดของคนกรุงเทพฯ บริหารเป็นที่พักบูทีคระยะสั้น ให้ผลตอบแทนสูงจากนักท่องเที่ยว แต่รายได้ขึ้นลงตามฤดูกาล",
      highlights: ["ที่พักระยะสั้น", "บูรณะเรือนไม้สักปี 2565", "พื้นที่สีเขียวริมแม่น้ำ"],
      tenantType: "ที่พักบูทีค",
      leaseRemaining: "บริหารเป็นที่พักระยะสั้น",
    },
  },
  {
    id: "p5", title: "On Nut Pool Villa", area: "On Nut", location: "On Nut, Bangkok", type: "Villa",
    images: ["/images/house-7.webp", "/images/int-6.webp", "/images/int-8.webp"],
    sqm: 340, beds: 4, baths: 3, price: 26_500_000, minInvest: 10_000, yield: 7.6, appreciation: 4.1, holdYears: 5, built: 2020,
    funded: 63, investors: 287, rating: 4.8, lat: 13.705, lon: 100.602,
    occupancy: 95, leaseRemaining: "22 months", tenantType: "Relocating family",
    description: "Modern four-bedroom pool villa in a gated community near BTS On Nut. Popular with relocating families, with long average tenancies.",
    highlights: ["Gated community", "Private pool", "Avg. tenancy 3.2 yrs"],
    th: {
      description: "พูลวิลล่าโมเดิร์น 4 ห้องนอนในหมู่บ้านระบบปิดใกล้ BTS อ่อนนุช เป็นที่นิยมของครอบครัวที่ย้ายมาทำงานในไทย และผู้เช่ามักอยู่ยาว",
      highlights: ["หมู่บ้านระบบปิด", "สระว่ายน้ำส่วนตัว", "ผู้เช่าอยู่เฉลี่ย 3.2 ปี"],
      tenantType: "ครอบครัวที่ย้ายมาทำงาน",
      leaseRemaining: "22 เดือน",
    },
  },
  {
    id: "p6", title: "Chao Phraya Riverside Estate", area: "Khlong San", location: "Khlong San, Bangkok", type: "Villa",
    images: ["/images/house-6.webp", "/images/int-10.webp", "/images/int-2.webp"],
    sqm: 520, beds: 5, baths: 5, price: 62_000_000, minInvest: 20_000, yield: 8.9, appreciation: 4.8, holdYears: 7, built: 2018,
    funded: 93, investors: 530, rating: 5.0, lat: 13.731, lon: 100.508,
    occupancy: 100, leaseRemaining: "34 months", tenantType: "Diplomatic residence",
    description: "Flagship five-bedroom estate with private river frontage opposite ICONSIAM, leased to an embassy as a residence. Our highest-yielding property this year.",
    highlights: ["Embassy lease", "Private pier", "Opposite ICONSIAM"],
    th: {
      description: "คฤหาสน์ 5 ห้องนอนติดริมแม่น้ำ ตรงข้ามไอคอนสยาม ปล่อยเช่าให้สถานทูตใช้เป็นที่พัก และเป็นทรัพย์ที่ให้ผลตอบแทนสูงสุดของเราในปีนี้",
      highlights: ["สัญญาเช่ากับสถานทูต", "ท่าเรือส่วนตัว", "ตรงข้ามไอคอนสยาม"],
      tenantType: "บ้านพักทางการทูต",
      leaseRemaining: "34 เดือน",
    },
  },
  {
    id: "p7", title: "Rama 9 Modern Duplex", area: "Rama 9", location: "Rama 9, Bangkok", type: "House",
    images: ["/images/house-2.webp", "/images/int-2.webp", "/images/int-10.webp"],
    sqm: 280, beds: 3, baths: 3, price: 19_800_000, minInvest: 10_000, yield: 6.9, appreciation: 5.6, holdYears: 5, built: 2022,
    funded: 37, investors: 121, rating: 4.7, lat: 13.756, lon: 100.566,
    occupancy: 94, leaseRemaining: "16 months", tenantType: "Tech founder",
    description: "Glass-fronted duplex in Bangkok's new CBD, steps from the MRT and the upcoming Rama 9 business district. Strong capital growth outlook.",
    highlights: ["New CBD", "Built 2022", "MRT Phra Ram 9"],
    th: {
      description: "ดูเพล็กซ์ผนังกระจกในย่าน CBD ใหม่ของกรุงเทพฯ เดินไม่กี่ก้าวถึง MRT และโครงการพัฒนาย่านพระราม 9 แนวโน้มราคาเติบโตดี",
      highlights: ["ย่าน CBD ใหม่", "สร้างปี 2565", "MRT พระราม 9"],
      tenantType: "ผู้ก่อตั้งบริษัทเทค",
      leaseRemaining: "16 เดือน",
    },
  },
  {
    id: "p8", title: "Ramkhamhaeng Family Home", area: "Bang Kapi", location: "Bang Kapi, Bangkok", type: "House",
    images: ["/images/house-3.webp", "/images/int-6.webp", "/images/int-9.webp"],
    sqm: 230, beds: 4, baths: 3, price: 11_900_000, minInvest: 10_000, yield: 7.4, appreciation: 3.4, holdYears: 5, built: 2014,
    funded: 79, investors: 342, rating: 4.8, lat: 13.765, lon: 100.64,
    occupancy: 96, leaseRemaining: "18 months", tenantType: "Local family",
    description: "Spacious four-bedroom family home near the university district with steady local rental demand and low maintenance costs.",
    highlights: ["Near university", "Low maintenance", "Large garden"],
    th: {
      description: "บ้านครอบครัว 4 ห้องนอนกว้างขวางใกล้ย่านมหาวิทยาลัย คนในพื้นที่ต้องการเช่าต่อเนื่อง และค่าบำรุงรักษาต่ำ",
      highlights: ["ใกล้มหาวิทยาลัย", "ค่าบำรุงรักษาต่ำ", "สวนกว้าง"],
      tenantType: "ครอบครัวคนไทย",
      leaseRemaining: "18 เดือน",
    },
  },
  {
    id: "p9", title: "Pinklao Riverside Condo", area: "Bang Phlat", location: "Bang Phlat, Bangkok", type: "Condo",
    images: ["/images/bld-1.webp", "/images/int-5.webp", "/images/int-7.webp"],
    sqm: 72, beds: 2, baths: 1, price: 7_600_000, minInvest: 10_000, yield: 6.2, appreciation: 3.2, holdYears: 4, built: 2017,
    funded: 58, investors: 233, rating: 4.6, lat: 13.778, lon: 100.482,
    occupancy: 93, leaseRemaining: "12 months", tenantType: "Medical professional",
    description: "Two-bedroom river-view condo on the Thonburi side, a short hop to the Old Town. An entry-level property with a short hold period.",
    highlights: ["River view", "4-year hold", "Entry-level price"],
    th: {
      description: "คอนโด 2 ห้องนอนวิวแม่น้ำฝั่งธนบุรี เดินทางเข้าเกาะรัตนโกสินทร์ได้สะดวก ราคาเข้าถึงง่ายและถือครองไม่นาน เหมาะเป็นทรัพย์แรก",
      highlights: ["วิวแม่น้ำ", "ถือครอง 4 ปี", "ราคาเข้าถึงง่าย"],
      tenantType: "บุคลากรทางการแพทย์",
      leaseRemaining: "12 เดือน",
    },
  },
  {
    id: "p10", title: "Ekkamai Loft Townhome", area: "Ekkamai", location: "Ekkamai, Bangkok", type: "House",
    images: ["/images/house-8.webp", "/images/int-3.webp", "/images/int-1.webp"],
    sqm: 245, beds: 3, baths: 3, price: 24_500_000, minInvest: 10_000, yield: 7.3, appreciation: 4.9, holdYears: 5, built: 2021,
    funded: 68, investors: 274, rating: 4.9, isNew: true, lat: 13.726, lon: 100.587,
    occupancy: 97, leaseRemaining: "20 months", tenantType: "Creative director",
    description: "Double-height modern townhome tucked into a leafy Ekkamai lane, minutes from Donki Mall and BTS Ekkamai. High demand from Japanese and European expats.",
    highlights: ["Double-height living", "Expat hotspot", "Private roof deck"],
    th: {
      description: "ทาวน์โฮมโมเดิร์นโถงเพดานสูงโปร่งในซอยร่มรื่นย่านเอกมัย ไม่กี่นาทีถึงดองกิ มอลล์ และ BTS เอกมัย เป็นที่ต้องการของชาวญี่ปุ่นและชาวยุโรปที่ทำงานในไทย",
      highlights: ["ห้องนั่งเล่นเพดานสูงโปร่ง", "ย่านยอดนิยมของชาวต่างชาติ", "ดาดฟ้าส่วนตัว"],
      tenantType: "ครีเอทีฟไดเรกเตอร์",
      leaseRemaining: "20 เดือน",
    },
  },
  {
    id: "p11", title: "Phrom Phong Park Suite", area: "Phrom Phong", location: "Phrom Phong, Bangkok", type: "Condo",
    images: ["/images/bld-2.webp", "/images/int-8.webp", "/images/int-2.webp"],
    sqm: 112, beds: 2, baths: 2, price: 21_400_000, minInvest: 10_000, yield: 6.9, appreciation: 4.4, holdYears: 5, built: 2020,
    funded: 81, investors: 365, rating: 4.9, lat: 13.731, lon: 100.569,
    occupancy: 99, leaseRemaining: "24 months", tenantType: "Corporate lease",
    description: "Overlooking Benchasiri Park and EmQuartier, this corner two-bedroom residence delivers consistent corporate occupancy year-round.",
    highlights: ["Park view", "Steps to BTS Phrom Phong", "99% historic occupancy"],
    th: {
      description: "ห้องมุม 2 ห้องนอน วิวสวนเบญจสิริและเอ็มควอเทียร์ มีนิติบุคคลเช่าต่อเนื่องตลอดทั้งปี",
      highlights: ["วิวสวน", "ใกล้ BTS พร้อมพงษ์", "อัตราเข้าพักย้อนหลัง 99%"],
      tenantType: "เช่าโดยนิติบุคคล",
      leaseRemaining: "24 เดือน",
    },
  },
  {
    id: "p12", title: "Silom Heritage Condo", area: "Silom", location: "Silom, Bangkok", type: "Condo",
    images: ["/images/bld-3.webp", "/images/int-3.webp", "/images/int-5.webp"],
    sqm: 94, beds: 2, baths: 2, price: 16_800_000, minInvest: 10_000, yield: 6.7, appreciation: 3.9, holdYears: 5, built: 2018,
    funded: 49, investors: 189, rating: 4.7, lat: 13.729, lon: 100.536,
    occupancy: 95, leaseRemaining: "15 months", tenantType: "Banking analyst",
    description: "Quiet, bright corner condo near Lumphini Park and Sala Daeng interchange, tailored for CBD professionals seeking walkable living.",
    highlights: ["3 min to Lumphini Park", "Dual BTS/MRT access", "Low common fee"],
    th: {
      description: "คอนโดห้องมุมเงียบสงบ แสงธรรมชาติดี ใกล้สวนลุมพินีและสถานีศาลาแดง เหมาะกับคนทำงานย่านสีลม-สาทรที่อยากเดินไปทำงานได้",
      highlights: ["3 นาทีถึงสวนลุมพินี", "เชื่อมทั้ง BTS และ MRT", "ค่าส่วนกลางต่ำ"],
      tenantType: "นักวิเคราะห์ธนาคาร",
      leaseRemaining: "15 เดือน",
    },
  },
  {
    id: "p13", title: "Asok Executive Penthouse", area: "Asok", location: "Asok, Bangkok", type: "Condo",
    images: ["/images/bld-1.webp", "/images/int-10.webp", "/images/int-4.webp"],
    sqm: 148, beds: 3, baths: 3, price: 31_200_000, minInvest: 15_000, yield: 7.5, appreciation: 4.2, holdYears: 5, built: 2022,
    funded: 62, investors: 298, rating: 4.8, isNew: true, lat: 13.739, lon: 100.561,
    occupancy: 96, leaseRemaining: "21 months", tenantType: "Regional VP",
    description: "Three-bedroom executive suite right by the Asok–Sukhumvit interchange with panoramic city views and dedicated private lift access.",
    highlights: ["Private lift lobby", "BTS & MRT interchange", "High rental demand"],
    th: {
      description: "ห้องชุดระดับพรีเมียม 3 ห้องนอน ติดสถานีเปลี่ยนสาย BTS อโศกและ MRT สุขุมวิท วิวเมืองแบบพาโนรามา พร้อมลิฟต์ส่วนตัว",
      highlights: ["โถงลิฟต์ส่วนตัว", "สถานีเปลี่ยนสาย BTS–MRT", "ความต้องการเช่าสูง"],
      tenantType: "รองประธานระดับภูมิภาค",
      leaseRemaining: "21 เดือน",
    },
  },
  {
    id: "p14", title: "Bang Na Resort Villa", area: "Bang Na", location: "Bang Na, Bangkok", type: "Villa",
    images: ["/images/hero-villa.webp", "/images/int-6.webp", "/images/int-9.webp"],
    sqm: 390, beds: 4, baths: 4, price: 29_400_000, minInvest: 10_000, yield: 7.8, appreciation: 4.6, holdYears: 6, built: 2023,
    funded: 44, investors: 172, rating: 4.8, lat: 13.668, lon: 100.625,
    occupancy: 94, leaseRemaining: "28 months", tenantType: "International school family",
    description: "Resort-style pool villa in an exclusive low-density compound near Bangkok Patana School and Mega Bangna, favoured by long-stay expat families.",
    highlights: ["Near intl. schools", "Built 2023", "Saltwater lap pool"],
    th: {
      description: "พูลวิลล่าสไตล์รีสอร์ตในโครงการบ้านไม่หนาแน่น ใกล้โรงเรียนบางกอกพัฒนาและเมกาบางนา เป็นที่นิยมของครอบครัวชาวต่างชาติที่อยู่ระยะยาว",
      highlights: ["ใกล้โรงเรียนนานาชาติ", "สร้างปี 2566", "สระว่ายน้ำระบบเกลือ"],
      tenantType: "ครอบครัวที่ลูกเรียนนานาชาติ",
      leaseRemaining: "28 เดือน",
    },
  },
  {
    id: "p15", title: "Phaya Thai Garden Teak", area: "Phaya Thai", location: "Phaya Thai, Bangkok", type: "Teak House",
    images: ["/images/cabin.webp", "/images/int-5.webp", "/images/int-1.webp"],
    sqm: 235, beds: 3, baths: 3, price: 18_600_000, minInvest: 10_000, yield: 8.3, appreciation: 3.7, holdYears: 6, built: 2015,
    funded: 76, investors: 311, rating: 4.9, lat: 13.761, lon: 100.539,
    occupancy: 91, leaseRemaining: "Managed boutique lease", tenantType: "Design studio & stay",
    description: "Characterful contemporary teak residence near Airport Rail Link Phaya Thai, leased to a boutique hospitality operator with strong occupancy.",
    highlights: ["Airport Rail Link", "Heritage teak design", "Operator guarantee"],
    th: {
      description: "เรือนไม้สักร่วมสมัยที่มีเอกลักษณ์ ใกล้แอร์พอร์ตเรลลิงก์พญาไท ปล่อยเช่าให้ผู้ประกอบการที่พักบูทีคซึ่งมีอัตราเข้าพักสูง",
      highlights: ["ใกล้แอร์พอร์ตเรลลิงก์", "งานไม้สักแบบดั้งเดิม", "ผู้ประกอบการรับประกันรายได้"],
      tenantType: "สตูดิโอออกแบบและที่พัก",
      leaseRemaining: "เช่าโดยผู้ประกอบการที่พัก",
    },
  },
  {
    id: "p16", title: "Ladprao Courtyard Residence", area: "Ladprao", location: "Ladprao, Bangkok", type: "House",
    images: ["/images/house-2.webp", "/images/int-7.webp", "/images/int-3.webp"],
    sqm: 215, beds: 3, baths: 3, price: 13_400_000, minInvest: 10_000, yield: 7.1, appreciation: 4.3, holdYears: 5, built: 2020,
    funded: 53, investors: 215, rating: 4.7, lat: 13.806, lon: 100.562,
    occupancy: 95, leaseRemaining: "17 months", tenantType: "Young family",
    description: "Minimalist three-bedroom home close to MRT Phahon Yothin and Central Ladprao, offering balanced yield and steady suburban appreciation.",
    highlights: ["Near MRT & Central", "Solar roof installed", "Quiet cul-de-sac"],
    th: {
      description: "บ้านมินิมอล 3 ห้องนอนใกล้ MRT พหลโยธินและเซ็นทรัลลาดพร้าว ผลตอบแทนสมดุล และราคาเติบโตสม่ำเสมอแบบย่านที่อยู่อาศัย",
      highlights: ["ใกล้ MRT และเซ็นทรัล", "ติดตั้งโซลาร์รูฟแล้ว", "ซอยตันเงียบสงบ"],
      tenantType: "ครอบครัวรุ่นใหม่",
      leaseRemaining: "17 เดือน",
    },
  },
];

export const AREAS = Array.from(new Set(properties.map((p) => p.area))).sort();

export const AREA_LABELS_TH: Record<string, string> = {
  "Thonglor": "ทองหล่อ",
  "Sathorn": "สาทร",
  "Ari": "อารีย์",
  "Bang Krachao": "บางกระเจ้า",
  "On Nut": "อ่อนนุช",
  "Khlong San": "คลองสาน",
  "Rama 9": "พระราม 9",
  "Bang Kapi": "บางกะปิ",
  "Bang Phlat": "บางพลัด",
  "Ekkamai": "เอกมัย",
  "Phrom Phong": "พร้อมพงษ์",
  "Silom": "สีลม",
  "Asok": "อโศก",
  "Bang Na": "บางนา",
  "Phaya Thai": "พญาไท",
  "Ladprao": "ลาดพร้าว",
  // map cluster areas
  "Siam": "สยาม",
  "Huai Khwang": "ห้วยขวาง",
  "Bangkok Noi": "บางกอกน้อย",
};

const PROVINCE_LABELS_TH: Record<string, string> = {
  Bangkok: "กรุงเทพฯ",
  "Samut Prakan": "สมุทรปราการ",
};

/** "Thonglor, Bangkok" in English, "ทองหล่อ กรุงเทพฯ" in Thai. */
export function locationLabel(p: Property, isTh: boolean) {
  if (!isTh) return p.location;
  const province = p.location.split(", ").at(-1) ?? "";
  return [AREA_LABELS_TH[p.area] ?? p.area, PROVINCE_LABELS_TH[province] ?? province].join(" ");
}

export const PROPERTY_TYPE_LABELS_TH: Record<PropertyType, string> = {
  House: "บ้าน",
  Villa: "วิลล่า",
  Condo: "คอนโด",
  "Teak House": "บ้านไม้สัก",
};

export const BUDGETS = [
  { id: "lt14", label: "Under $400K", labelTh: "ต่ำกว่า ฿14 ล้าน", min: 0, max: 14_000_000 },
  { id: "14-28", label: "$400K – $800K", labelTh: "฿14–28 ล้าน", min: 14_000_000, max: 28_000_000 },
  { id: "gt28", label: "$800K+", labelTh: "฿28 ล้านขึ้นไป", min: 28_000_000, max: Infinity },
] as const;

export function getProperty(id: string) {
  return properties.find((p) => p.id === id);
}

export const clusters = [
  { count: 24, lat: 13.7465, lon: 100.534, label: "Siam" },
  { count: 12, lat: 13.777, lon: 100.582, label: "Huai Khwang" },
  { count: 8, lat: 13.758, lon: 100.462, label: "Bangkok Noi" },
];

/** map centre and zoom used by the hero map */
export const MAP_CENTER = { lat: 13.737, lon: 100.56 };
export const MAP_ZOOM = 13;

export function toTile(lat: number, lon: number, z = MAP_ZOOM) {
  const n = 2 ** z;
  const r = (lat * Math.PI) / 180;
  return {
    x: ((lon + 180) / 360) * n,
    y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n,
  };
}
