require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const { Resource } = require('../models/Resource');

const starter = [
  {
    title: 'Equality and non-discrimination under the Constitution',
    category: "Women's Rights",
    description: 'Purpose: The Constitution of India provides the foundation for equality before the law and protection against discrimination, including sex-based discrimination, subject to the text and interpretation of each provision. Eligibility: These constitutional protections apply according to the Constitution and applicable law. Benefits: They provide standards for assessing unequal treatment and for seeking remedies through appropriate institutions. Access: Read the constitutional text on India Code and seek advice from a District Legal Services Authority or qualified lawyer about an individual case.',
    websiteLink: 'https://www.indiacode.nic.in/'
  },
  {
    title: 'Protection of Women from Domestic Violence Act, 2005',
    category: "Women's Rights",
    description: 'Purpose: This law provides civil protection and relief to women facing domestic violence within relationships covered by the Act. Eligibility: A woman may seek remedies where the statutory relationship and circumstances apply; a court decides the facts and relief. Benefits: Available orders can include protection, residence, monetary, custody and compensation relief. Access: Contact a Protection Officer, a registered service provider, a Magistrate or a District Legal Services Authority; read the Act on India Code before acting.',
    websiteLink: 'https://www.indiacode.nic.in/'
  },
  {
    title: 'Sexual Harassment of Women at Workplace Act, 2013',
    category: "Women's Rights",
    description: 'Purpose: The POSH Act provides a framework to prevent and address sexual harassment of women at workplaces. Eligibility: A woman aggrieved by workplace sexual harassment may use the mechanism applicable to her workplace. Benefits: The law requires workplace complaint mechanisms and provides a route to seek inquiry and redress. Access: Approach the Internal Committee at the workplace or the Local Committee where applicable; the official SHe-Box portal provides an additional complaint route. Check the Act and current procedure on the linked government portals.',
    websiteLink: 'https://shebox.wcd.gov.in/'
  },
  {
    title: 'Dowry Prohibition Act, 1961',
    category: "Women's Rights",
    description: 'Purpose: The Act prohibits giving, taking and demanding dowry as defined by law. Eligibility: It is relevant to people affected by a dowry demand or transaction; the statutory definition and exceptions must be assessed from the Act. Benefits: It establishes legal safeguards and consequences intended to prevent dowry-related coercion. Access: Read the official Act on India Code and contact local police, a lawyer or legal-aid authority for case-specific guidance.',
    websiteLink: 'https://www.indiacode.nic.in/'
  },
  {
    title: 'Maternity Benefit Act, 1961',
    category: "Women's Rights",
    description: 'Purpose: The Act sets maternity-related employment protections for eligible workers in establishments to which it applies. Eligibility: Coverage and qualifying conditions depend on the Act, amendments, establishment and current rules. Benefits: Statutory provisions address maternity benefit and related workplace protections. Access: Check the current law and rules through the Ministry of Labour and Employment or India Code, then raise an employment query with the appropriate labour authority or obtain legal advice.',
    websiteLink: 'https://labour.gov.in/'
  },
  {
    title: 'Equal remuneration and gender equality at work',
    category: "Women's Rights",
    description: 'Purpose: Indian wage legislation includes protections against gender discrimination in remuneration and recruitment for the same work or work of a similar nature, subject to the governing law. Eligibility: Workers should check the current wage code, rules and coverage for their employment. Benefits: The protections support fair treatment and equal pay without discrimination on the ground of gender. Access: Consult the Ministry of Labour and Employment or India Code and approach the labour department or legal-aid service with relevant employment records.',
    websiteLink: 'https://labour.gov.in/'
  },
  {
    title: 'Prohibition of Child Marriage Act, 2006',
    category: "Women's Rights",
    description: 'Purpose: The Act addresses child marriage and provides legal measures to prevent it and protect affected children. Eligibility: The statutory definition of a child and the legal effect of a marriage depend on the Act and circumstances. Benefits: The law provides remedies and appoints authorities to help prevent child marriages. Access: Contact the Child Marriage Prohibition Officer, local administration, police or child-protection services; consult the Act on India Code for current legal provisions.',
    websiteLink: 'https://www.indiacode.nic.in/'
  },
  {
    title: 'Protection of Children from Sexual Offences Act, 2012',
    category: "Women's Rights",
    description: 'Purpose: POCSO protects all children from sexual offences and establishes child-sensitive procedures for reporting and court processes. Eligibility: A child is a person below 18 years under the Act; the law applies regardless of gender. Benefits: It provides statutory protection, reporting procedures and special-court processes. Access: Report suspected offences to police or child-protection authorities and seek support from a trusted adult or child-protection professional; review the Act on India Code.',
    websiteLink: 'https://www.indiacode.nic.in/'
  },
  {
    title: 'Free legal aid for women',
    category: "Women's Rights",
    description: 'Purpose: Legal Services Authorities provide legal aid, advice and access-to-justice support under the Legal Services Authorities Act. Eligibility: Women are a statutory eligible category; the authority also assesses the application and case under the Act. Benefits: Depending on the case, assistance may include legal advice, representation, document preparation and other covered legal services. Access: Apply to NALSA, a State or District Legal Services Authority, or use the official legal-aid application portal. Tamil Nadu residents can contact the relevant district authority through NALSA’s state-services directory.',
    websiteLink: 'https://nalsa.gov.in/legal-aid/',
    email: 'nalsa-dla@nic.in'
  },
  {
    title: 'Women’s succession and property rights information',
    category: "Women's Rights",
    description: 'Purpose: Indian succession and property rights are governed by applicable personal and statutory laws, which can differ by community, relationship and property type. Eligibility: A person’s rights depend on the governing law and facts; no single rule applies to every family or asset. Benefits: Official legislation provides a basis to understand inheritance and property claims. Access: Search the relevant current Act on India Code and consult a legal-aid authority or qualified lawyer before making decisions about property.',
    websiteLink: 'https://www.indiacode.nic.in/'
  },

  {
    title: 'Pradhan Mantri Matru Vandana Yojana',
    category: 'Government Schemes',
    description: 'Purpose: PMMVY is a maternity-benefit programme administered by the Ministry of Women and Child Development. Eligibility: The scheme has defined applicant, pregnancy and exclusion conditions; these can change and must be checked in the current guidelines. Benefits: Eligible applicants may receive the maternity benefits specified by the current scheme rules. Access: Review the official PMMVY portal and apply through the portal or designated local frontline worker, such as an Anganwadi Worker or ASHA, as directed by current instructions.',
    websiteLink: 'https://pmmvy.wcd.gov.in/'
  },
  {
    title: 'Beti Bachao Beti Padhao',
    category: 'Government Schemes',
    description: 'Purpose: BBBP is a government initiative focused on valuing the girl child and improving outcomes related to her survival, protection and education. Eligibility: It is a public awareness and multi-sectoral programme rather than an individual cash-transfer entitlement. Benefits: Activities support community awareness, coordination and improved service delivery for girls. Access: Check current activities with the district administration and official women-and-child-development channels; do not pay an intermediary to claim a direct cash benefit under BBBP.',
    websiteLink: 'https://www.myscheme.gov.in/'
  },
  {
    title: 'Mission Shakti',
    category: 'Government Schemes',
    description: 'Purpose: Mission Shakti is the Ministry of Women and Child Development’s umbrella programme for women’s safety, security and empowerment. Eligibility: Access depends on the component and the person’s circumstances; some services are delivered through local centres rather than individual grants. Benefits: Components include safety and support services as well as empowerment and care-related interventions. Access: Use the official ministry and PMMVY portals to identify current components, district facilities and application routes; confirm local availability with the district Women and Child Development office.',
    websiteLink: 'https://pmmvy.wcd.gov.in/'
  },
  {
    title: 'One Stop Centre (Sakhi) services',
    category: 'Government Schemes',
    description: 'Purpose: One Stop Centres provide an integrated point of support for women affected by violence. Eligibility: Women seeking assistance after violence may approach a centre; the services available depend on local facilities and the case. Benefits: Support can include referral or coordination for medical care, police assistance, legal aid, counselling and temporary shelter as available. Access: Contact the district One Stop Centre or local Women and Child Development office and check current details on official government portals.',
    websiteLink: 'https://pmmvy.wcd.gov.in/'
  },
  {
    title: 'Sakhi Niwas working women hostels',
    category: 'Government Schemes',
    description: 'Purpose: Sakhi Niwas supports safe accommodation for working women, including women pursuing training or education where scheme conditions permit. Eligibility: Admission depends on the current scheme rules, income and employment or training criteria, and vacancy at a participating facility. Benefits: Residents may access hostel accommodation and associated support services provided by that facility. Access: Search for participating hostels through the Ministry of Women and Child Development or district administration and confirm fees, documents and availability directly with the operator.',
    websiteLink: 'https://www.myscheme.gov.in/'
  },
  {
    title: 'Palna crèche services',
    category: 'Government Schemes',
    description: 'Purpose: Palna supports crèche and day-care services for young children, helping parents and caregivers, including working mothers, balance care and work. Eligibility: Age limits, admission conditions and operating hours follow current scheme guidance and local-centre capacity. Benefits: A participating centre may provide supervised care and age-appropriate support for children. Access: Ask the nearest Anganwadi Centre or district Women and Child Development office about an operating Palna facility, eligibility and documents.',
    websiteLink: 'https://www.myscheme.gov.in/'
  },
  {
    title: 'Pradhan Mantri Ujjwala Yojana',
    category: 'Government Schemes',
    description: 'Purpose: PMUY expands access to LPG cooking fuel for eligible women in deprived households. Eligibility: The official criteria include an adult woman applicant in an eligible household category and no existing LPG connection in the household; current criteria and documents should be checked on the scheme site. Benefits: The scheme provides the connection assistance defined by current government rules. Access: Apply through an LPG distributor or the official PMUY portal with the required KYC, household and bank details.',
    websiteLink: 'https://www.pmuy.gov.in/about.html'
  },
  {
    title: 'Stand-Up India for women entrepreneurs',
    category: 'Government Schemes',
    description: 'Purpose: Stand-Up India facilitates bank loans for women and SC/ST entrepreneurs to establish a greenfield enterprise. Eligibility: Applicants must meet scheme conditions, including age and ownership/control requirements for non-individual enterprises; lenders assess each proposal. Benefits: The official portal describes composite bank loans from ₹10 lakh to ₹1 crore for eligible projects, subject to lending terms. Access: Explore the official Stand-Up Mitra portal, use its handholding support and apply through a participating bank branch.',
    websiteLink: 'https://www.standupmitra.in/'
  },
  {
    title: 'Sukanya Samriddhi Account Scheme',
    category: 'Government Schemes',
    description: 'Purpose: This small-savings scheme helps a parent or guardian save for a girl child’s future. Eligibility: An account can be opened for an eligible girl child under the scheme’s age and account rules. Benefits: Deposits earn interest at government-notified rates; permitted withdrawals and maturity are governed by current rules. Access: Open an account at an authorised post office or bank and check current deposit limits, interest and withdrawal rules on the National Savings Institute website.',
    websiteLink: 'https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=89'
  },
  {
    title: 'National Rural Livelihoods Mission self-help groups',
    category: 'Government Schemes',
    description: 'Purpose: DAY-NRLM supports rural livelihoods through community institutions, including women’s self-help groups. Eligibility: Membership and support depend on rural household circumstances and programme implementation in the area. Benefits: Groups may receive capacity building, access to financial services and livelihood support under current programme rules. Access: Contact a local self-help group, Village Organisation, Block Mission Management Unit or rural livelihoods mission office and confirm available support through the Government of India scheme directory.',
    websiteLink: 'https://www.myscheme.gov.in/'
  },
  {
    title: 'myScheme government benefits discovery portal',
    category: 'Government Schemes',
    description: 'Purpose: myScheme is the Government of India’s national platform for discovering central and state schemes based on a person’s profile. Eligibility: Citizens can enter relevant demographic and other details to find potentially suitable schemes; the scheme-owning department makes the final eligibility decision. Benefits: Each scheme page can explain eligibility, benefits, documents and how to apply. Access: Use the official portal to search women-focused and Tamil Nadu schemes, then follow the application link to the responsible department.',
    websiteLink: 'https://www.myscheme.gov.in/',
    email: 'support-myscheme@digitalindia.gov.in'
  },

  {
    title: 'Emergency Response Support System — 112',
    category: 'Helplines',
    description: 'Purpose: India’s ERSS provides a single emergency contact for urgent assistance, including police, fire and health response. Eligibility: Any person facing an emergency may seek assistance. Benefits: Calls are routed to the relevant State or Union Territory emergency response centre. Access: Dial 112 from a phone or use the official ERSS website; state response and dispatch depend on the location and incident.',
    helplineNumber: '112',
    websiteLink: 'https://112.gov.in/'
  },
  {
    title: 'Women Helpline — 181',
    category: 'Helplines',
    description: 'Purpose: The Women Helpline provides information and referral assistance to women in distress. Eligibility: Women seeking help can contact the service; operating arrangements and service availability vary by State or Union Territory. Benefits: The helpline can connect callers to appropriate police, One Stop Centre, medical or other local support. Access: Dial 181 where operational and confirm local availability on the official Women and Child Development or State portal; use 112 for an immediate emergency.',
    helplineNumber: '181',
    websiteLink: 'https://www.ncw.gov.in/other-useful-helplines/'
  },
  {
    title: 'Women Police Helpline — 1091',
    category: 'Helplines',
    description: 'Purpose: 1091 is a women’s police helpline number listed for assistance with women’s safety concerns. Eligibility: Women or people reporting an urgent safety concern may contact the relevant police service. Benefits: The call can connect a person to police assistance where the number is active in that jurisdiction. Access: Dial 1091 and confirm local routing with the State police; if you cannot connect or face immediate danger, dial 112.',
    helplineNumber: '1091',
    websiteLink: 'https://www.tnpolice.gov.in/'
  },
  {
    title: 'Child Helpline — 1098',
    category: 'Helplines',
    description: 'Purpose: CHILDLINE 1098 is an emergency phone service for children needing care, protection or assistance. Eligibility: A child or any person concerned about a child can seek help. Benefits: The service can connect callers to child-protection support and authorities. Access: Dial 1098 and provide the child’s situation and location; consult official child-protection channels for current service arrangements.',
    helplineNumber: '1098',
    websiteLink: 'https://www.ncw.gov.in/other-useful-helplines/'
  },
  {
    title: 'National Cyber Crime Reporting Helpline — 1930',
    category: 'Helplines',
    description: 'Purpose: The 1930 helpline supports reporting of cyber financial fraud in India. Eligibility: A person who has experienced or is reporting a cyber financial fraud may use the service. Benefits: Prompt reporting can help authorities record and route a complaint; it does not guarantee recovery of funds. Access: Call 1930 promptly and file or update the report on the National Cyber Crime Reporting Portal. Keep transaction details and evidence available.',
    helplineNumber: '1930',
    websiteLink: 'https://www.cybercrime.gov.in/'
  },
  {
    title: 'NCW 24×7 Women Helpline — 14490',
    category: 'Helplines',
    description: 'Purpose: The National Commission for Women’s helpline provides assistance and referral information for women affected by violence. Eligibility: Women seeking help with violence-related concerns may contact the helpline. Benefits: Callers can seek information and guidance on connecting with appropriate support. Access: Dial 14490 or use the official NCW contact and complaint pages; dial 112 for immediate emergency response.',
    helplineNumber: '14490',
    websiteLink: 'https://www.ncw.gov.in/contact-us/',
    email: 'complaintcell-ncw@nic.in'
  },
  {
    title: 'NCW online complaint registration',
    category: 'Helplines',
    description: 'Purpose: The National Commission for Women accepts online complaints about matters within its remit and provides information about complaint procedures. Eligibility: Anyone wishing to raise an eligible women-related grievance can review the Commission’s scope and filing instructions. Benefits: Online registration creates a route to submit a complaint for consideration; it is not an emergency service or a guarantee of a particular outcome. Access: Read the instructions and submit through the official NCW complaints portal. For emergencies, call 112.',
    websiteLink: 'https://ncwapps.nic.in/onlinecomplaintsv2/frmInstructions.aspx',
    email: 'complaintcell-ncw@nic.in'
  },
  {
    title: 'SNEHA Mumbai crisis helpline',
    category: 'Helplines',
    description: 'Purpose: SNEHA’s crisis helpline is associated with its Mumbai-based work addressing violence against women and children. Eligibility: The organisation’s crisis and centre services are geographically focused; callers outside Mumbai should confirm whether a referral is available. Benefits: SNEHA describes counselling and assistance connecting survivors with medical, legal and police services through its programmes. Access: Call the number published on SNEHA’s official website and confirm current hours and service area before relying on it.',
    contactNumber: '+91 9892278287',
    websiteLink: 'https://www.snehamumbai.org/'
  },
  {
    title: 'NALSA legal-aid contact and application support',
    category: 'Helplines',
    description: 'Purpose: NALSA and State and District Legal Services Authorities help eligible people seek legal aid and access-to-justice services. Eligibility: Women are among the categories eligible under the Legal Services Authorities Act; the authority considers the application and case under applicable law. Benefits: Assistance may include advice, representation and legal-service referrals. Access: Use NALSA’s official legal-aid application route or contact directory; email is for correspondence and should not replace emergency services.',
    websiteLink: 'https://nalsa.gov.in/contact-us/',
    email: 'nalsa-dla@nic.in'
  },
  {
    title: 'Tele-MANAS mental health support',
    category: 'Helplines',
    description: 'Purpose: Tele-MANAS is the Ministry of Health and Family Welfare’s national mental-health support initiative. Eligibility: People seeking mental-health information or support can consult the official service for current access arrangements. Benefits: The service offers mental wellness support, resources and guidance. Access: Use the Ministry’s official Tele-MANAS portal to confirm the currently published phone numbers, language availability and service hours before calling.',
    websiteLink: 'https://telemanas.mohfw.gov.in/'
  },

  {
    title: 'Self Employed Women’s Association (SEWA)',
    category: 'Support Organizations',
    description: 'Purpose: SEWA is an Indian trade union organisation for women workers in the informal economy. Eligibility: Its membership and programmes are designed for self-employed and informal women workers; local eligibility and availability vary. Benefits: SEWA describes collective representation, cooperatives, skills, livelihoods and access to services such as childcare, health, finance and social protection. Access: Visit the official site to find state and local organisations, membership information and relevant programmes.',
    websiteLink: 'https://www.sewa.org/about-us/'
  },
  {
    title: 'Jagori women’s rights and resource organisation',
    category: 'Support Organizations',
    description: 'Purpose: Jagori advances feminist awareness, women’s rights and gender equality through community work and resources. Eligibility: Its publications and public resources are open to readers; training and local programmes depend on the organisation’s current schedule and location. Benefits: The organisation provides learning materials, advocacy, training and safer-cities work on issues including violence, workplace harassment and women’s rights. Access: Browse Jagori’s official resources and contact the organisation to ask about current programmes.',
    websiteLink: 'https://www.jagori.org/'
  },
  {
    title: 'SNEHA — Society for Nutrition, Education and Health Action',
    category: 'Support Organizations',
    description: 'Purpose: SNEHA works with communities and public systems on health, maternal and child wellbeing, adolescent empowerment and prevention of violence. Eligibility: Its direct services are programme- and location-specific, with crisis centres and hospital-linked support described in Mumbai. Benefits: Services can include counselling and facilitated access to medical, legal and police support through participating centres. Access: Read the programme details and contact SNEHA to confirm current locations, service hours and suitability.',
    contactNumber: '+91 9892278287',
    websiteLink: 'https://www.snehamumbai.org/'
  },
  {
    title: 'Centre for Social Research',
    category: 'Support Organizations',
    description: 'Purpose: The Centre for Social Research works toward a gender-equitable society through research, education, capacity building and advocacy. Eligibility: Its public resources are available online; counselling, training and programme participation depend on the specific service and current coverage. Benefits: The organisation publishes survivor-support and digital-safety resources and works on gender-based violence and POSH awareness. Access: Use its official website to review toolkits and contact channels; confirm whether a service is available in your area.',
    websiteLink: 'https://www.csrindia.org/'
  },
  {
    title: 'Breakthrough gender equality programmes',
    category: 'Support Organizations',
    description: 'Purpose: Breakthrough works with young people and communities to challenge gender inequality affecting women and girls. Eligibility: Its learning materials are publicly accessible; participation in field programmes depends on current locations and partner arrangements. Benefits: Programmes engage families, communities, schools and public systems around girls’ education, safety, choices and leadership. Access: Explore the official website’s programmes and resources, then contact the organisation about current work in a particular State.',
    websiteLink: 'https://inbreakthrough.org/'
  },
  {
    title: 'Vimochana women’s collective',
    category: 'Support Organizations',
    description: 'Purpose: Vimochana is a women’s collective addressing violence and discrimination through advocacy, awareness and community action. Eligibility: Direct programme access and case support depend on current location and capacity; its online information is available to the public. Benefits: The organisation describes work on domestic abuse, sexual exploitation, trafficking, women’s rights and accountability. Access: Review its current programmes and contact information on the official site before seeking location-specific assistance.',
    websiteLink: 'https://vimochana.co.in/'
  },
  {
    title: 'CREA feminist human-rights organisation',
    category: 'Support Organizations',
    description: 'Purpose: CREA advances feminist leadership, movements, sexual and reproductive freedoms, and the human rights of structurally excluded people. Eligibility: Public resources are open; training and programme participation follow each programme’s criteria and schedule. Benefits: Its work includes leadership development, movement strengthening, learning and advocacy. Access: Browse CREA’s official programmes and contact channels for current opportunities and partner organisations.',
    websiteLink: 'https://www.creaworld.org/'
  },
  {
    title: 'ActionAid Association India',
    category: 'Support Organizations',
    description: 'Purpose: ActionAid Association works with communities on social justice, rights and development, including women’s livelihoods and rights. Eligibility: Support is delivered through particular programmes and local partners rather than a universal individual entitlement. Benefits: Its public materials describe work on women’s entrepreneurship, community development and humanitarian response. Access: Use the official website to find current projects and verified contact routes, and confirm whether a programme operates in your district.',
    websiteLink: 'https://www.actionaidindia.org/'
  },
  {
    title: 'Centre for Women’s Development Studies',
    category: 'Support Organizations',
    description: 'Purpose: CWDS is a research and learning institution focused on women’s development and gender studies. Eligibility: Its research, publications and public events are available according to the institution’s access terms; it is not an emergency or individual crisis-response service. Benefits: Resources can help students, researchers, organisations and the public understand women’s development and gender issues. Access: Explore the official website for publications, research programmes, events and institutional contact information.',
    websiteLink: 'https://www.cwds.ac.in/'
  },
  {
    title: 'Child in Need Institute (CINI)',
    category: 'Support Organizations',
    description: 'Purpose: CINI works with children, adolescents, women and communities on health, nutrition, education and protection. Eligibility: Direct services are programme- and geography-specific; the organisation reports community programmes for pregnant and lactating women and adolescents. Benefits: Activities can connect families to health, nutrition, education and child-protection support through local programmes. Access: Review CINI’s official programme information and contact the organisation to confirm local service coverage.',
    websiteLink: 'https://cini-india.org/'
  },
  {
    title: 'Mahila Housing Trust',
    category: 'Support Organizations',
    description: 'Purpose: Mahila Housing Trust works with women and low-income communities on housing, climate resilience and urban development. Eligibility: Its community projects and participation depend on location and current programme partners; it is not a general crisis helpline. Benefits: The organisation describes support for women’s leadership, improved housing conditions and community resilience. Access: Review its official site for active projects and contact details, and confirm whether work is available in your locality.',
    websiteLink: 'https://www.mahilahousingtrust.org/'
  }
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function seedResources() {
  try {
    const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = String(process.env.ADMIN_PASSWORD || '');
    if (!email) throw new Error('ADMIN_EMAIL must be set before seeding.');
    await connectDB();

    if (!await Admin.findOne({ email })) {
      if (password.length < 8) throw new Error('ADMIN_PASSWORD must contain at least 8 characters.');
      await Admin.create({
        name: process.env.ADMIN_NAME || 'Portal Administrator',
        email,
        password: await bcrypt.hash(password, 12),
        role: 'admin'
      });
      console.log(`Admin created: ${email}`);
    } else {
      console.log(`Admin already exists: ${email}. The password was NOT changed; run "npm run reset-admin" to set it from ADMIN_PASSWORD.`);
    }

    const insertedByCategory = {};
    for (const item of starter) {
      const duplicate = await Resource.findOne({
        category: item.category,
        title: { $regex: `^${escapeRegex(item.title.trim())}$`, $options: 'i' }
      }).select('_id');
      if (duplicate) continue;

      await Resource.create(item);
      insertedByCategory[item.category] = (insertedByCategory[item.category] || 0) + 1;
    }

    console.log(`Insert-only resource seed complete. Added ${Object.values(insertedByCategory).reduce((sum, count) => sum + count, 0)} new records; existing records were preserved.`);
    for (const [category, count] of Object.entries(insertedByCategory)) console.log(`${category}: ${count} added`);
    console.log('Seeded resources remain unverified until reviewed in the admin workspace.');
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

module.exports = { starter, seedResources };

if (require.main === module) seedResources();
