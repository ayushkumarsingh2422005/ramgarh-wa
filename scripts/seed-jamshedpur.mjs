/**
 * Clears all app data except admin Users, then seeds Jamshedpur (East Singhbhum) police stations
 * and standard traffic violations from the official officer directory.
 *
 * Usage: node --env-file=.env.local scripts/seed-jamshedpur.mjs
 */
import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
    console.error('MONGO_URI missing. Run with: node --env-file=.env.local scripts/seed-jamshedpur.mjs');
    process.exit(1);
}

/** [lng, lat] approximate locations for nearest-station search */
const stations = [
    // City police stations
    { name: 'Sitaramdera Police Station', nameHindi: 'सीतारामडेरा पुलिस स्टेशन', address: 'Sitaramdera, Jamshedpur, East Singhbhum', addressHindi: 'सीतारामडेरा, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.195, 22.82], contactNumber: '9431706509', inchargeName: 'Inspector Anand Kumar Mishra', inchargeNameHindi: 'पु०नि० आनन्द कुमार मिश्रा' },
    { name: 'Sidhgora Police Station', nameHindi: 'सिदगोड़ा पुलिस स्टेशन', address: 'Sidhgora, Jamshedpur, East Singhbhum', addressHindi: 'सिदगोड़ा, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.21, 22.785], contactNumber: '9431706508', inchargeName: 'Inspector Faiz Ahmed', inchargeNameHindi: 'पु०नि० फैज अहमद' },
    { name: 'Mango Police Station', nameHindi: 'मानगो पुलिस स्टेशन', address: 'Mango, Jamshedpur, East Singhbhum', addressHindi: 'मानगो, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.22, 22.835], contactNumber: '9431706488', inchargeName: 'Inspector Nityanand Prasad', inchargeNameHindi: 'पु०नि० नित्यानन्द प्रसाद' },
    { name: 'Kadma Police Station', nameHindi: 'कदमा पुलिस स्टेशन', address: 'Kadma, Jamshedpur, East Singhbhum', addressHindi: 'कदमा, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.178, 22.815], contactNumber: '9431706506', inchargeName: 'Inspector Dilip Kumar Yadav', inchargeNameHindi: 'पु०नि० दिलीप कुमार यादव' },
    { name: 'Sonari Police Station', nameHindi: 'सोनारी पुलिस स्टेशन', address: 'Sonari, Jamshedpur, East Singhbhum', addressHindi: 'सोनारी, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.168, 22.808], contactNumber: '9431706507', inchargeName: 'Inspector Madhusudan Dey', inchargeNameHindi: 'पु०नि० मधुसुदन डे' },
    { name: 'Sakchi Police Station', nameHindi: 'साकची पुलिस स्टेशन', address: 'Sakchi, Jamshedpur, East Singhbhum', addressHindi: 'साकची, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.203, 22.805], contactNumber: '9431706491', inchargeName: 'Inspector Gopal Krishna Yadav', inchargeNameHindi: 'पु०नि० गोपाल कृष्ण यादव' },
    { name: 'Telco Police Station', nameHindi: 'टेल्को पुलिस स्टेशन', address: 'Telco, Jamshedpur, East Singhbhum', addressHindi: 'टेल्को, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.23, 22.78], contactNumber: '9431706510', inchargeName: 'Inspector Suresh Prasad', inchargeNameHindi: 'पु०नि० सुरेश प्रसाद' },
    { name: 'Golmuri Police Station', nameHindi: 'गोलमुरी पुलिस स्टेशन', address: 'Golmuri, Jamshedpur, East Singhbhum', addressHindi: 'गोलमुरी, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.215, 22.79], contactNumber: '9431706494', inchargeName: 'Inspector Sanjay Suman', inchargeNameHindi: 'पु०नि० संजय सुमन' },
    { name: 'Burma Mines Police Station', nameHindi: 'बर्मामाइन्स पुलिस स्टेशन', address: 'Burma Mines, Jamshedpur, East Singhbhum', addressHindi: 'बर्मामाइन्स, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.205, 22.77], contactNumber: '9431706513', inchargeName: 'Inspector Kumar Saryu Anand', inchargeNameHindi: 'पु०नि० कुमार सरयू आनंद' },
    { name: 'Govindpur Police Station', nameHindi: 'गोविन्दपुर पुलिस स्टेशन', address: 'Govindpur, Jamshedpur, East Singhbhum', addressHindi: 'गोविन्दपुर, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.24, 22.8], contactNumber: '9431706511', inchargeName: 'Sub-Inspector Pawan Kumar-2', inchargeNameHindi: 'पु०अ०नि० पवन कुमार-2' },
    { name: 'Birsanagar Police Station', nameHindi: 'बिरसानगर पुलिस स्टेशन', address: 'Birsanagar, Jamshedpur, East Singhbhum', addressHindi: 'बिरसानगर, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.21, 22.8], contactNumber: '9431706512', inchargeName: 'Sub-Inspector Santosh Kumar', inchargeNameHindi: 'पु०अ०नि० संतोष कुमार' },
    { name: 'SC/ST Police Station, Birsanagar', nameHindi: 'एससी/एसटी थाना, बिरसानगर', address: 'Birsanagar, Jamshedpur, East Singhbhum', addressHindi: 'बिरसानगर, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.211, 22.801], contactNumber: '8986601484', inchargeName: 'W/Sub-Inspector Anita Soy', inchargeNameHindi: 'म०पु०अ०नि० अनिता सोय' },
    { name: 'Jugsalai Police Station', nameHindi: 'जुगसलाई पुलिस स्टेशन', address: 'Jugsalai, Jamshedpur, East Singhbhum', addressHindi: 'जुगसलाई, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.195, 22.775], contactNumber: '9431706495', inchargeName: 'Inspector Ghulam Rabbani Khan', inchargeNameHindi: 'पु०नि० गुलाम रब्बानी खाँ' },
    { name: 'Parsudih Police Station', nameHindi: 'परसुडीह पुलिस स्टेशन', address: 'Parsudih, Jamshedpur, East Singhbhum', addressHindi: 'परसुडीह, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.225, 22.795], contactNumber: '9431706515', inchargeName: 'Inspector Avinash Kumar', inchargeNameHindi: 'पु०नि० अविनाश कुमार' },
    { name: 'Bagbera Police Station', nameHindi: 'बागबेडा पुलिस स्टेशन', address: 'Bagbera, Jamshedpur, East Singhbhum', addressHindi: 'बागबेडा, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.16, 22.76], contactNumber: '9431706514', inchargeName: 'Inspector Umesh Kumar Thakur', inchargeNameHindi: 'पु०नि० उमेश कुमार ठाकुर' },
    { name: 'Sundarnagar Police Station', nameHindi: 'सुन्दरनगर पुलिस स्टेशन', address: 'Sundarnagar, Jamshedpur, East Singhbhum', addressHindi: 'सुन्दरनगर, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.185, 22.795], contactNumber: '9431706516', inchargeName: 'Sub-Inspector Ajit Kumar Munda', inchargeNameHindi: 'पु०अ०नि० अजित कुमार मुण्डा' },
    { name: 'Bistupur Police Station', nameHindi: 'बिष्टुपुर पुलिस स्टेशन', address: 'Bistupur, Jamshedpur, East Singhbhum', addressHindi: 'बिष्टुपुर, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.184, 22.786], contactNumber: '9431706497', inchargeName: 'Inspector Niranjan Kumar', inchargeNameHindi: 'पु०नि० निरंजन कुमार' },
    { name: 'Women & Child Protection PS, Sakchi', nameHindi: 'महिला एवं बाल संरक्षण थाना, साकची', address: 'Sakchi, Jamshedpur, East Singhbhum', addressHindi: 'साकची, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.204, 22.806], contactNumber: '9939244244', inchargeName: 'W/Sub-Inspector Rupa Pal', inchargeNameHindi: 'म०पु०अ०नि० रूपा पाल' },
    { name: 'Sakchi Traffic', nameHindi: 'साकची यातायात', address: 'Sakchi, Jamshedpur, East Singhbhum', addressHindi: 'साकची, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.202, 22.804], contactNumber: '9430774659', inchargeName: 'Inspector Shankar Kumar', inchargeNameHindi: 'पु०नि० शंकर कुमार' },
    { name: 'Bistupur Traffic', nameHindi: 'बिष्टुपुर यातायात', address: 'Bistupur, Jamshedpur, East Singhbhum', addressHindi: 'बिष्टुपुर, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.183, 22.785], contactNumber: '9430774644', inchargeName: 'Inspector Rakesh Kumar Singh', inchargeNameHindi: 'पु०नि० राकेश कुमार सिंह' },
    { name: 'Jugsalai Traffic', nameHindi: 'जुगसलाई यातायात', address: 'Jugsalai, Jamshedpur, East Singhbhum', addressHindi: 'जुगसलाई, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.194, 22.774], contactNumber: '9430774653', inchargeName: 'Inspector Sanjay Janak Murti', inchargeNameHindi: 'पु०नि० संजय जनक मुर्ती' },
    { name: 'Golmuri Traffic', nameHindi: 'गोलमुरी यातायात', address: 'Golmuri, Jamshedpur, East Singhbhum', addressHindi: 'गोलमुरी, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.214, 22.789], contactNumber: '9430774649', inchargeName: 'Inspector Md. Quddus', inchargeNameHindi: 'पु०नि० मो० कुदुस' },
    { name: 'Mango Traffic', nameHindi: 'मानगो यातायात', address: 'Mango, Jamshedpur, East Singhbhum', addressHindi: 'मानगो, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.219, 22.834], contactNumber: '9430774641', inchargeName: 'Inspector Hariodh Karmali', inchargeNameHindi: 'पु०नि० हरिऔघ करमाली' },
    { name: 'Cyber Police Station, Bistupur', nameHindi: 'साइबर थाना, बिष्टुपुर', address: 'Bistupur, Jamshedpur, East Singhbhum', addressHindi: 'बिष्टुपुर, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.185, 22.787], contactNumber: '9430774631', inchargeName: 'Inspector Srinivas', inchargeNameHindi: 'पु०नि० श्रीनिवास' },
    { name: 'MGM Police Station', nameHindi: 'एम०जी०एम० पुलिस स्टेशन', address: 'MGM, Jamshedpur, East Singhbhum', addressHindi: 'एम०जी०एम०, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.19, 22.8], contactNumber: '9431706503', inchargeName: 'Inspector Sachin Kumar Das', inchargeNameHindi: 'पु०नि० सचिन कुमार दास' },
    { name: 'Azadnagar Police Station', nameHindi: 'आजादनगर पुलिस स्टेशन', address: 'Azadnagar, Jamshedpur, East Singhbhum', addressHindi: 'आजादनगर, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.2, 22.79], contactNumber: '9431706502', inchargeName: 'Inspector Chandan Kumar', inchargeNameHindi: 'पु०नि० चन्दन कुमार' },
    { name: 'Olidih Outpost', nameHindi: 'ओलीडीह आउटपोस्ट', address: 'Olidih, Jamshedpur, East Singhbhum', addressHindi: 'ओलीडीह, जमशेदपुर, पूर्वी सिंहभूम', coordinates: [86.175, 22.825], contactNumber: '9431706501', inchargeName: 'Sub-Inspector Md. Sharik Ali', inchargeNameHindi: 'पु०अ०नि० मो० शारिक अली' },

    // Rural / subdivision stations
    { name: 'Ghatshila Police Station', nameHindi: 'घाटशिला पुलिस स्टेशन', address: 'Ghatshila, East Singhbhum', addressHindi: 'घाटशिला, पूर्वी सिंहभूम', coordinates: [86.378, 22.585], contactNumber: '9431706517', inchargeName: 'Inspector Rajendra Kumar Munda', inchargeNameHindi: 'पु०नि० राजेन्द्र कुमार मुण्डा' },
    { name: 'Moubhandar Outpost', nameHindi: 'मऊभण्डार आउटपोस्ट', address: 'Moubhandar, East Singhbhum', addressHindi: 'मऊभण्डार, पूर्वी सिंहभूम', coordinates: [86.39, 22.6], contactNumber: '9431706518', inchargeName: 'Sub-Inspector Neeraj Kumar Gupta', inchargeNameHindi: 'पु०अ०नि० नीरज कुमार गुप्ता' },
    { name: 'Galudih Police Station', nameHindi: 'गालूडीह पुलिस स्टेशन', address: 'Galudih, East Singhbhum', addressHindi: 'गालूडीह, पूर्वी सिंहभूम', coordinates: [86.4, 22.65], contactNumber: '9430774620', inchargeName: 'Sub-Inspector Anku Kumar', inchargeNameHindi: 'पु०अ०नि० अंकु कुमार' },
    { name: 'Shyamsundarpur Police Station', nameHindi: 'श्यामसुन्दरपुर पुलिस स्टेशन', address: 'Shyamsundarpur, East Singhbhum', addressHindi: 'श्यामसुन्दरपुर, पूर्वी सिंहभूम', coordinates: [86.45, 22.7], contactNumber: '9431706521', inchargeName: 'Sub-Inspector Sunil Kumar Bhokta', inchargeNameHindi: 'पु०अ०नि० सुनिल कुमार भोक्ता' },
    { name: 'Bahragora Police Station', nameHindi: 'बहरागोड़ा पुलिस स्टेशन', address: 'Bahragora, East Singhbhum', addressHindi: 'बहरागोड़ा, पूर्वी सिंहभूम', coordinates: [86.72, 22.28], contactNumber: '9431706526', inchargeName: 'Sub-Inspector Shankar Pr. Kushwaha', inchargeNameHindi: 'पु०अ०नि० शंकर प्र० कुशवाहा' },
    { name: 'Chakulia Police Station', nameHindi: 'चाकुलिया पुलिस स्टेशन', address: 'Chakulia, East Singhbhum', addressHindi: 'चाकुलिया, पूर्वी सिंहभूम', coordinates: [86.72, 22.48], contactNumber: '9431706520', inchargeName: 'Sub-Inspector Rajesh Kumar', inchargeNameHindi: 'पु०अ०नि० राजेश कुमार' },
    { name: 'Barsol Police Station', nameHindi: 'बरसोल पुलिस स्टेशन', address: 'Barsol, East Singhbhum', addressHindi: 'बरसोल, पूर्वी सिंहभूम', coordinates: [86.55, 22.45], contactNumber: '9431706527', inchargeName: 'Sub-Inspector Abhishek Kumar-1', inchargeNameHindi: 'पु०अ०नि० अभिषेक कुमार-1' },
    { name: 'Dhalbhumgarh Police Station', nameHindi: 'धालभूमगढ़ पुलिस स्टेशन', address: 'Dhalbhumgarh, East Singhbhum', addressHindi: 'धालभूमगढ़, पूर्वी सिंहभूम', coordinates: [86.55, 22.52], contactNumber: '9431706519', inchargeName: 'Sub-Inspector Dheeraj Kumar Mishra', inchargeNameHindi: 'पु०अ०नि० धीरज कुमार मिश्रा' },
    { name: 'Women & Child Protection PS, Ghatshila', nameHindi: 'महिला एवं बाल संरक्षण थाना, घाटशिला', address: 'Ghatshila, East Singhbhum', addressHindi: 'घाटशिला, पूर्वी सिंहभूम', coordinates: [86.379, 22.586], contactNumber: '8986601421', inchargeName: 'W/Sub-Inspector Manjushree Kukul', inchargeNameHindi: 'म०पु०अ०नि० मंजूश्री कुकल' },
    { name: 'Patamda Police Station', nameHindi: 'पटमदा पुलिस स्टेशन', address: 'Patamda, East Singhbhum', addressHindi: 'पटमदा, पूर्वी सिंहभूम', coordinates: [86.35, 22.85], contactNumber: '9431706504', inchargeName: 'Sub-Inspector Vishnu Charan Bhokta', inchargeNameHindi: 'पु०अ०नि० विष्णु चरण भोगता' },
    { name: 'Kamalpur Police Station', nameHindi: 'कमलपुर पुलिस स्टेशन', address: 'Kamalpur, East Singhbhum', addressHindi: 'कमलपुर, पूर्वी सिंहभूम', coordinates: [86.32, 22.88], contactNumber: '9431706505', inchargeName: 'Sub-Inspector Ashok Kumar-2', inchargeNameHindi: 'पु०अ०नि० अशोक कुमार-2' },
    { name: 'Bodam Police Station', nameHindi: 'बोड़ाम पुलिस स्टेशन', address: 'Bodam, East Singhbhum', addressHindi: 'बोड़ाम, पूर्वी सिंहभूम', coordinates: [86.42, 22.9], contactNumber: '9430774617', inchargeName: 'Sub-Inspector Neeraj Kumar', inchargeNameHindi: 'पु०अ०नि० नीरज कुमार' },
    { name: 'Gudabanda Police Station', nameHindi: 'गुड़ाबन्दा पुलिस स्टेशन', address: 'Gudabanda, East Singhbhum', addressHindi: 'गुड़ाबन्दा, पूर्वी सिंहभूम', coordinates: [86.48, 22.75], contactNumber: '9431706528', inchargeName: 'Sub-Inspector Kumar Sumit Yadav', inchargeNameHindi: 'पु०अ०नि० कुमार सुमित यादव' },
    { name: 'Jadugora Police Station', nameHindi: 'जादूगोड़ा पुलिस स्टेशन', address: 'Jadugora, East Singhbhum', addressHindi: 'जादूगोड़ा, पूर्वी सिंहभूम', coordinates: [86.35, 22.65], contactNumber: '9431706523', inchargeName: 'Sub-Inspector Ishwar Dayal Munda', inchargeNameHindi: 'पु०अ०नि० ईश्वर दयाल मुण्डा' },
    { name: 'Musabani Police Station', nameHindi: 'मुसाबनी पुलिस स्टेशन', address: 'Musabani, East Singhbhum', addressHindi: 'मुसाबनी, पूर्वी सिंहभूम', coordinates: [86.45, 22.52], contactNumber: '9431706522', inchargeName: 'Sub-Inspector Anuj Kumar Singh', inchargeNameHindi: 'पु०अ०नि० अनुज कुमार सिंह' },
    { name: 'Potka Police Station', nameHindi: 'पोटका पुलिस स्टेशन', address: 'Potka, East Singhbhum', addressHindi: 'पोटका, पूर्वी सिंहभूम', coordinates: [86.28, 22.7], contactNumber: '9431706525', inchargeName: 'Sub-Inspector Sunny Toppo', inchargeNameHindi: 'पु०अ०नि० सन्नी टोप्पो' },
    { name: 'Kowali Police Station', nameHindi: 'कोवाली पुलिस स्टेशन', address: 'Kowali, East Singhbhum', addressHindi: 'कोवाली, पूर्वी सिंहभूम', coordinates: [86.3, 22.72], contactNumber: '9430774639', inchargeName: 'Sub-Inspector Mukesh Kumar Saw', inchargeNameHindi: 'पु०अ०नि० मुकेश कुमार साव' },
    { name: 'Dumaria Police Station', nameHindi: 'डुमरिया पुलिस स्टेशन', address: 'Dumaria, East Singhbhum', addressHindi: 'डुमरिया, पूर्वी सिंहभूम', coordinates: [86.5, 22.55], contactNumber: '9431706524', inchargeName: 'Sub-Inspector Pancham Tigga', inchargeNameHindi: 'पु०अ०नि० पंचम तिग्गा' },
];

const trafficViolations = [
    { crime: 'Driving without helmet', crimeHindi: 'बिना हेलमेट के वाहन चलाना', section: '194D MV Act', penalty: 1000 },
    { crime: 'Driving without seat belt', crimeHindi: 'बिना सीट बेल्ट के वाहन चलाना', section: '194B MV Act', penalty: 1000 },
    { crime: 'Driving without valid licence', crimeHindi: 'बिना वैध लाइसेंस के वाहन चलाना', section: '181 MV Act', penalty: 5000 },
    { crime: 'Driving without insurance', crimeHindi: 'बिना बीमा के वाहन चलाना', section: '196 MV Act', penalty: 2000 },
    { crime: 'Over-speeding', crimeHindi: 'ओवर-स्पीडिंग', section: '183 MV Act', penalty: 2000 },
    { crime: 'Drunk driving', crimeHindi: 'शराब पीकर वाहन चलाना', section: '185 MV Act', penalty: 10000 },
    { crime: 'Using mobile phone while driving', crimeHindi: 'गाड़ी चलाते समय मोबाइल का उपयोग', section: '184 MV Act', penalty: 5000 },
    { crime: 'Jumping red light', crimeHindi: 'रेड लाइट जंप करना', section: '184 MV Act', penalty: 5000 },
    { crime: 'Wrong side / dangerous driving', crimeHindi: 'गलत दिशा / खतरनाक ड्राइविंग', section: '184 MV Act', penalty: 5000 },
    { crime: 'Triple riding on two-wheeler', crimeHindi: 'दो पहिया पर तीन सवार', section: '194C MV Act', penalty: 1000 },
];

async function main() {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;

    const collectionsToClear = [
        'policestations',
        'trafficviolations',
        'complaints',
        'rawcomplaints',
        'reviews',
        'resources',
        'chatmessages',
        'contacts',
    ];

    console.log('Clearing old data (keeping users/admins)...');
    for (const name of collectionsToClear) {
        try {
            const result = await db.collection(name).deleteMany({});
            console.log(`  ${name}: deleted ${result.deletedCount}`);
        } catch (err) {
            console.log(`  ${name}: skipped (${err.message})`);
        }
    }

    const adminCount = await db.collection('users').countDocuments();
    console.log(`Admin users preserved: ${adminCount}`);

    console.log(`Inserting ${stations.length} police stations...`);
    const stationDocs = stations.map((s) => ({
        name: s.name,
        nameHindi: s.nameHindi,
        address: s.address,
        addressHindi: s.addressHindi,
        district: 'East Singhbhum',
        location: { type: 'Point', coordinates: s.coordinates },
        contactNumber: s.contactNumber,
        inchargeName: s.inchargeName,
        inchargeNameHindi: s.inchargeNameHindi,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
    }));
    await db.collection('policestations').insertMany(stationDocs);

    console.log(`Inserting ${trafficViolations.length} traffic violations...`);
    const trafficDocs = trafficViolations.map((v) => ({
        ...v,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
    }));
    await db.collection('trafficviolations').insertMany(trafficDocs);

    console.log('Done.');
    console.log(`  Police stations: ${await db.collection('policestations').countDocuments()}`);
    console.log(`  Traffic violations: ${await db.collection('trafficviolations').countDocuments()}`);
    console.log(`  Users (admins): ${await db.collection('users').countDocuments()}`);

    await mongoose.disconnect();
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
