export interface PayLevelSpec {
  id: string;
  label: string;
  numericLevel: number; // 13A maps to 13
  oldBandAndGp: string;
  index: number;
  samplePostsEn: string;
  samplePostsHi: string;
  cells: number[];
}

// Verified exact 7th CPC Civilian Pay Matrix cells (CCS Revised Pay Rules, 2016)
export const PAY_MATRIX_LEVELS: PayLevelSpec[] = [
  {
    id: '1', label: 'Level 1', numericLevel: 1, oldBandAndGp: 'PB-1, GP ₹1,800', index: 2.57,
    samplePostsEn: 'MTS, Peon, Trackman, Group D', samplePostsHi: 'एमटीएस, चपरासी, ट्रैकमैन, ग्रुप डी',
    cells: [
      18000, 18500, 19100, 19700, 20300, 20900, 21500, 22100, 22800, 23500,
      24200, 24900, 25600, 26400, 27200, 28000, 28800, 29700, 30600, 31500,
      32400, 33400, 34400, 35400, 36500, 37600, 38700, 39900, 41100, 42300,
      43600, 44900, 46200, 47600, 49000, 50500, 52000, 53600, 55200, 56900,
    ],
  },
  {
    id: '2', label: 'Level 2', numericLevel: 2, oldBandAndGp: 'PB-1, GP ₹1,900', index: 2.57,
    samplePostsEn: 'LDC, Junior Clerk, Technician III', samplePostsHi: 'एलडीसी, जूनियर क्लर्क, तकनीशियन III',
    cells: [
      19900, 20500, 21100, 21700, 22400, 23100, 23800, 24500, 25200, 26000,
      26800, 27600, 28400, 29300, 30200, 31100, 32000, 33000, 34000, 35000,
      36100, 37200, 38300, 39400, 40600, 41800, 43100, 44400, 45700, 47100,
      48500, 50000, 51500, 53000, 54600, 56200, 57900, 59600, 61400, 63200,
    ],
  },
  {
    id: '3', label: 'Level 3', numericLevel: 3, oldBandAndGp: 'PB-1, GP ₹2,000', index: 2.57,
    samplePostsEn: 'Constable (CAPF/Delhi), Sepoy', samplePostsHi: 'कांस्टेबल (CAPF/दिल्ली), सिपाही',
    cells: [
      21700, 22400, 23100, 23800, 24500, 25200, 26000, 26800, 27600, 28400,
      29300, 30200, 31100, 32000, 33000, 34000, 35000, 36100, 37200, 38300,
      39400, 40600, 41800, 43100, 44400, 45700, 47100, 48500, 50000, 51500,
      53000, 54600, 56200, 57900, 59600, 61400, 63200, 65100, 67100, 69100,
    ],
  },
  {
    id: '4', label: 'Level 4', numericLevel: 4, oldBandAndGp: 'PB-1, GP ₹2,400', index: 2.57,
    samplePostsEn: 'UDC, Postal/Tax Assistant, Head Constable', samplePostsHi: 'यूडीसी, डाक/कर सहायक, हेड कांस्टेबल',
    cells: [
      25500, 26300, 27100, 27900, 28700, 29600, 30500, 31400, 32300, 33300,
      34300, 35300, 36400, 37500, 38600, 39800, 41000, 42200, 43500, 44800,
      46100, 47500, 48900, 50400, 51900, 53500, 55100, 56800, 58500, 60300,
      62100, 64000, 65900, 67900, 69900, 72000, 74200, 76400, 78700, 81100,
    ],
  },
  {
    id: '5', label: 'Level 5', numericLevel: 5, oldBandAndGp: 'PB-1, GP ₹2,800', index: 2.57,
    samplePostsEn: 'Auditor, Accountant, Sr. Clerk, ASI', samplePostsHi: 'ऑडिटर, लेखाकार, सीनियर क्लर्क, एएसआई',
    cells: [
      29200, 30100, 31000, 31900, 32900, 33900, 34900, 35900, 37000, 38100,
      39200, 40400, 41600, 42800, 44100, 45400, 46800, 48200, 49600, 51100,
      52600, 54200, 55800, 57500, 59200, 61000, 62800, 64700, 66600, 68600,
      70700, 72800, 75000, 77300, 79600, 82000, 84500, 87000, 89600, 92300,
    ],
  },
  {
    id: '6', label: 'Level 6', numericLevel: 6, oldBandAndGp: 'PB-2, GP ₹4,200', index: 2.62,
    samplePostsEn: 'Junior Engineer, SI, Executive Asst., TGT (start)', samplePostsHi: 'जूनियर इंजीनियर, एसआई, कार्यकारी सहायक',
    cells: [
      35400, 36500, 37600, 38700, 39900, 41100, 42300, 43600, 44900, 46200,
      47600, 49000, 50500, 52000, 53600, 55200, 56900, 58600, 60400, 62200,
      64100, 66000, 68000, 70000, 72100, 74300, 76500, 78800, 81200, 83600,
      86100, 88700, 91400, 94100, 96900, 99800, 102800, 105900, 109100, 112400,
    ],
  },
  {
    id: '7', label: 'Level 7', numericLevel: 7, oldBandAndGp: 'PB-2, GP ₹4,600', index: 2.62,
    samplePostsEn: 'Income Tax Inspector, ASO, Nursing Officer, Inspector', samplePostsHi: 'इनकम टैक्स इंस्पेक्टर, एएसओ, नर्सिंग ऑफिसर',
    cells: [
      44900, 46200, 47600, 49000, 50500, 52000, 53600, 55200, 56900, 58600,
      60400, 62200, 64100, 66000, 68000, 70000, 72100, 74300, 76500, 78800,
      81200, 83600, 86100, 88700, 91400, 94100, 96900, 99800, 102800, 105900,
      109100, 112400, 115800, 119300, 122900, 126600, 130400, 134300, 138300, 142400,
    ],
  },
  {
    id: '8', label: 'Level 8', numericLevel: 8, oldBandAndGp: 'PB-2, GP ₹4,800', index: 2.62,
    samplePostsEn: 'AAO, Section Officer (Group B), PGT', samplePostsHi: 'एएओ, अनुभाग अधिकारी (ग्रुप B), पीजीटी',
    cells: [
      47600, 49000, 50500, 52000, 53600, 55200, 56900, 58600, 60400, 62200,
      64100, 66000, 68000, 70000, 72100, 74300, 76500, 78800, 81200, 83600,
      86100, 88700, 91400, 94100, 96900, 99800, 102800, 105900, 109100, 112400,
      115800, 119300, 122900, 126600, 130400, 134300, 138300, 142400, 146700, 151100,
    ],
  },
  {
    id: '9', label: 'Level 9', numericLevel: 9, oldBandAndGp: 'PB-2, GP ₹5,400', index: 2.62,
    samplePostsEn: 'Sr. AAO (NFSG), SO after 4 yrs', samplePostsHi: 'वरिष्ठ एएओ, 4 वर्ष बाद अनुभाग अधिकारी',
    cells: [
      53100, 54700, 56300, 58000, 59700, 61500, 63300, 65200, 67200, 69200,
      71300, 73400, 75600, 77900, 80200, 82600, 85100, 87700, 90300, 93000,
      95800, 98700, 101700, 104800, 107900, 111100, 114400, 117800, 121300, 124900,
      128600, 132500, 136500, 140600, 144800, 149100, 153600, 158200, 162900, 167800,
    ],
  },
  {
    id: '10', label: 'Level 10', numericLevel: 10, oldBandAndGp: 'PB-3, GP ₹5,400', index: 2.67,
    samplePostsEn: 'Group A Entry (IAS/IPS/IRS/IES/Scientist B)', samplePostsHi: 'ग्रुप A प्रवेश (आईएएस/आईपीएस/आईआरएस/वैज्ञानिक B)',
    cells: [
      56100, 57800, 59500, 61300, 63100, 65000, 67000, 69000, 71100, 73200,
      75400, 77700, 80000, 82400, 84900, 87400, 90000, 92700, 95500, 98400,
      101400, 104400, 107500, 110700, 114000, 117400, 120900, 124500, 128200, 132000,
      136000, 140100, 144300, 148600, 153100, 157700, 162400, 167300, 172300, 177500,
    ],
  },
  {
    id: '11', label: 'Level 11', numericLevel: 11, oldBandAndGp: 'PB-3, GP ₹6,600', index: 2.67,
    samplePostsEn: 'Under Secretary, Dy. Commissioner, Scientist C', samplePostsHi: 'अवर सचिव, उपायुक्त, वैज्ञानिक C',
    cells: [
      67700, 69700, 71800, 74000, 76200, 78500, 80900, 83300, 85800, 88400,
      91100, 93800, 96600, 99500, 102500, 105600, 108800, 112100, 115500, 119000,
      122600, 126300, 130100, 134000, 138000, 142100, 146400, 150800, 155300, 160000,
      164800, 169700, 174800, 180000, 185400, 191000, 196700, 202600, 208700,
    ],
  },
  {
    id: '12', label: 'Level 12', numericLevel: 12, oldBandAndGp: 'PB-3, GP ₹7,600', index: 2.67,
    samplePostsEn: 'Deputy Secretary, Joint Commissioner, Scientist D', samplePostsHi: 'उप सचिव, संयुक्त आयुक्त, वैज्ञानिक D',
    cells: [
      78800, 81200, 83600, 86100, 88700, 91400, 94100, 96900, 99800, 102800,
      105900, 109100, 112400, 115800, 119300, 122900, 126600, 130400, 134300, 138300,
      142400, 146700, 151100, 155600, 160300, 165100, 170100, 175200, 180500, 185900,
      191500, 197200, 203100, 209200,
    ],
  },
  {
    id: '13', label: 'Level 13', numericLevel: 13, oldBandAndGp: 'PB-4, GP ₹8,700', index: 2.67,
    samplePostsEn: 'Director, DIG (Police), Scientist E', samplePostsHi: 'निदेशक, डीआईजी (पुलिस), वैज्ञानिक E',
    cells: [
      123100, 126800, 130600, 134500, 138500, 142700, 147000, 151400, 155900, 160600,
      165400, 170400, 175500, 180800, 186200, 191800, 197600, 203500, 209600, 215900,
    ],
  },
  {
    id: '13A', label: 'Level 13A', numericLevel: 13, oldBandAndGp: 'PB-4, GP ₹8,900', index: 2.67,
    samplePostsEn: 'Scientist F / Selection Grade', samplePostsHi: 'वैज्ञानिक F / चयन ग्रेड',
    cells: [
      131100, 135000, 139100, 143300, 147600, 152000, 156600, 161300, 166100, 171100,
      176200, 181500, 186900, 192500, 198300, 204200, 210300, 216600,
    ],
  },
  {
    id: '14', label: 'Level 14', numericLevel: 14, oldBandAndGp: 'PB-4, GP ₹10,000', index: 2.72,
    samplePostsEn: 'Joint Secretary, IG, Professor, Scientist G', samplePostsHi: 'संयुक्त सचिव, आईजी, प्रोफेसर, वैज्ञानिक G',
    cells: [
      144200, 148500, 153000, 157600, 162300, 167200, 172200, 177400, 182700, 188200,
      193800, 199600, 205600, 211800, 218200,
    ],
  },
  {
    id: '15', label: 'Level 15', numericLevel: 15, oldBandAndGp: 'HAG (₹67k–79k)', index: 2.72,
    samplePostsEn: 'Additional Secretary, ADG, HAG', samplePostsHi: 'अपर सचिव, एडीजी, एचएजी',
    cells: [182200, 187700, 193300, 199100, 205100, 211300, 217600, 224100],
  },
  {
    id: '16', label: 'Level 16', numericLevel: 16, oldBandAndGp: 'HAG+ (₹75.5k–80k)', index: 2.72,
    samplePostsEn: 'Special Secretary / Distinguished Scientist', samplePostsHi: 'विशेष सचिव / प्रतिष्ठित वैज्ञानिक',
    cells: [205400, 211600, 217900, 224400],
  },
  {
    id: '17', label: 'Level 17', numericLevel: 17, oldBandAndGp: 'Apex (₹80k fixed)', index: 2.81,
    samplePostsEn: 'Secretary to Govt of India / DGP', samplePostsHi: 'भारत सरकार में सचिव / डीजीपी',
    cells: [225000],
  },
  {
    id: '18', label: 'Level 18', numericLevel: 18, oldBandAndGp: 'Cabinet Secretary', index: 2.78,
    samplePostsEn: 'Cabinet Secretary of India', samplePostsHi: 'भारत के कैबिनेट सचिव',
    cells: [250000],
  },
];

export function getLevelSpec(levelId: string): PayLevelSpec {
  return PAY_MATRIX_LEVELS.find((l) => l.id === levelId) ?? PAY_MATRIX_LEVELS[6]; // Default Level 7
}
