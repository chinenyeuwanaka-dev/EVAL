export interface GeographicLevel {
  code: string;
  name: string;
}

export interface State extends GeographicLevel {
  lgas?: string[];
}

export interface Country extends GeographicLevel {
  states: State[];
}

export const africanCountries: Country[] = [
  {
    code: "NG",
    name: "Nigeria",
    states: [
      {
        code: "LA",
        name: "Lagos",
        lgas: [
          "Agege",
          "Ajeromi-Ifelodun",
          "Alimosho",
          "Amuwo-Odofin",
          "Apapa",
          "Badagry",
          "Epe",
          "Eti-Osa",
          "Ibeju-Lekki",
          "Ifako-Ijaiye",
          "Ikeja",
          "Ikorodu",
          "Kosofe",
          "Lagos Island",
          "Lagos Mainland",
          "Mushin",
          "Ojo",
          "Oshodi-Isolo",
          "Shomolu",
          "Surulere"
        ]
      },
      {
        code: "AB",
        name: "Abia",
        lgas: [
          "Aba North",
          "Aba South",
          "Arochukwu",
          "Bende",
          "Ikwuano",
          "Isiala Ngwa North",
          "Isiala Ngwa South",
          "Isuikwuato",
          "Obi Ngwa",
          "Ohafia",
          "Osisioma",
          "Ugwunagbo",
          "Ukwa East",
          "Ukwa West",
          "Umuahia North",
          "Umuahia South",
          "Umu Nneochi"
        ]
      },
      {
        code: "FC",
        name: "FCT (Abuja)",
        lgas: [
          "Abaji",
          "Abuja Municipal",
          "Bwari",
          "Gwagwalada",
          "Kuje",
          "Kwali"
        ]
      },
      {
        code: "KN",
        name: "Kano",
        lgas: [
          "Ajingi",
          "Albasu",
          "Bagwai",
          "Bebeji",
          "Bichi",
          "Bunkure",
          "Dala",
          "Dambatta",
          "Dawakin Kudu",
          "Dawakin Tofa",
          "Doguwa",
          "Fagge",
          "Gabasawa",
          "Garko",
          "Garun Mallam",
          "Gaya",
          "Gezawa",
          "Gwale",
          "Gwarzo",
          "Kabo",
          "Kano Municipal",
          "Karaye",
          "Kibiya",
          "Kiru",
          "Kumbotso",
          "Kunchi",
          "Kura",
          "Madobi",
          "Makoda",
          "Minjibir",
          "Nasarawa",
          "Rano",
          "Rimin Gado",
          "Rogo",
          "Shanono",
          "Sumaila",
          "Takai",
          "Tarauni",
          "Tofa",
          "Tsanyawa",
          "Tudun Wada",
          "Ungogo",
          "Warawa",
          "Wudil"
        ]
      }
    ]
  },
  {
    code: "KE",
    name: "Kenya",
    states: [
      {
        code: "NBO",
        name: "Nairobi",
        lgas: [
          "Dagoretti North",
          "Dagoretti South",
          "Embakasi Central",
          "Embakasi East",
          "Embakasi North",
          "Embakasi South",
          "Embakasi West",
          "Kamukunji",
          "Kasarani",
          "Kibra",
          "Lang'ata",
          "Makadara",
          "Mathare",
          "Roysambu",
          "Ruaraka",
          "Starehe",
          "Westlands"
        ]
      },
      {
        code: "MBA",
        name: "Mombasa",
        lgas: [
          "Changamwe",
          "Jomvu",
          "Kisauni",
          "Likoni",
          "Mvita",
          "Nyali"
        ]
      },
      {
        code: "KIS",
        name: "Kisumu",
        lgas: [
          "Kisumu Central",
          "Kisumu East",
          "Kisumu West",
          "Muhoroni",
          "Nyakach",
          "Nyando",
          "Seme"
        ]
      },
      {
        code: "NAK",
        name: "Nakuru",
        lgas: [
          "Bahati",
          "Gilgil",
          "Kuresoi North",
          "Kuresoi South",
          "Molo",
          "Nakuru East",
          "Nakuru West",
          "Naivasha",
          "Njoro",
          "Rongai",
          "Subukia"
        ]
      },
      {
        code: "KLE",
        name: "Kiambu",
        lgas: [
          "Gatundu North",
          "Gatundu South",
          "Githunguri",
          "Juja",
          "Kabete",
          "Kiambaa",
          "Kiambu",
          "Kikuyu",
          "Limuru",
          "Ruiru",
          "Thika Town",
          "Lari"
        ]
      }
    ]
  },
  {
    code: "GH",
    name: "Ghana",
    states: [
      {
        code: "AA",
        name: "Greater Accra",
        lgas: [
          "Ablekuma Central",
          "Ablekuma North",
          "Ablekuma West",
          "Accra Metropolitan",
          "Ada East",
          "Ada West",
          "Adentan",
          "Ashaiman",
          "Ga Central",
          "Ga East",
          "Ga North",
          "Ga South",
          "Ga West",
          "Kpone Katamanso",
          "Krowor",
          "La Dade Kotopon",
          "La Nkwantanang Madina",
          "Ledzokuku",
          "Ningo Prampram",
          "Okaikwei North",
          "Shai Osudoku",
          "Tema Metropolitan",
          "Tema West",
          "Weija Gbawe"
        ]
      },
      {
        code: "AH",
        name: "Ashanti",
        lgas: [
          "Adansi North",
          "Adansi South",
          "Afigya Kwabre North",
          "Afigya Kwabre South",
          "Ahafo Ano North",
          "Ahafo Ano South East",
          "Ahafo Ano South West",
          "Akrofuom",
          "Amansie Central",
          "Amansie South",
          "Amansie West",
          "Asante Akim Central",
          "Asante Akim North",
          "Asante Akim South",
          "Asokore Mampong",
          "Atwima Kwanwoma",
          "Atwima Mponua",
          "Atwima Nwabiagya North",
          "Atwima Nwabiagya South",
          "Bekwai",
          "Bosome Freho",
          "Bosomtwe",
          "Ejisu",
          "Ejura Sekyedumase",
          "Kumasi Metropolitan",
          "Kwabre East",
          "Mampong",
          "Obuasi East",
          "Obuasi Municipal",
          "Offinso Municipal",
          "Offinso North",
          "Oforikrom",
          "Old Tafo"
        ]
      },
      {
        code: "EP",
        name: "Eastern",
        lgas: [
          "Abuakwa North",
          "Abuakwa South",
          "Achiase",
          "Akuapem North",
          "Akuapem South",
          "Akyemansa",
          "Asene Manso Akroso",
          "Asuogyaman",
          "Atiwa East",
          "Atiwa West",
          "Ayensuano",
          "Birim Central",
          "Birim North",
          "Birim South",
          "Denkyembour",
          "Fanteakwa North",
          "Fanteakwa South",
          "Kwaebibirem",
          "Kwahu Afram Plains North",
          "Kwahu Afram Plains South",
          "Kwahu East",
          "Kwahu South",
          "Kwahu West",
          "Lower Manya Krobo",
          "New Juaben North",
          "New Juaben South",
          "Nsawam Adoagyir",
          "Okere",
          "Suhum",
          "Upper Manya Krobo",
          "Upper West Akim",
          "West Akim",
          "Yilo Krobo"
        ]
      },
      {
        code: "NR",
        name: "Northern",
        lgas: [
          "Bole",
          "Bunkpurugu Nyakpanduri",
          "Central Gonja",
          "Chereponi",
          "East Gonja",
          "East Mamprusi",
          "Gushegu",
          "Karaga",
          "Kpandai",
          "Kumbungu",
          "Mion",
          "Nanton",
          "Nanumba North",
          "Nanumba South",
          "North Gonja",
          "Saboba",
          "Savelugu",
          "Sagnarigu",
          "Sawla-Tuna-Kalba",
          "Tamale Metropolitan",
          "Tatale Sanguli",
          "Tolon",
          "West Gonja",
          "West Mamprusi",
          "Yendi",
          "Yunyoo Nasuan",
          "Zabzugu"
        ]
      }
    ]
  },
  {
    code: "ZA",
    name: "South Africa",
    states: [
      {
        code: "GT",
        name: "Gauteng",
        lgas: [
          "City of Johannesburg",
          "City of Tshwane",
          "Ekurhuleni",
          "Emfuleni",
          "Lesedi",
          "Merafong City",
          "Midvaal",
          "Mogale City",
          "Rand West City",
          "Sedibeng"
        ]
      },
      {
        code: "WC",
        name: "Western Cape",
        lgas: [
          "Beaufort West",
          "Bitou",
          "Breede Valley",
          "Cape Agulhas",
          "Cape Town",
          "Cederberg",
          "City of Cape Town",
          "Drakenstein",
          "George",
          "Hessequa",
          "Kannaland",
          "Knysna",
          "Laingsburg",
          "Langeberg",
          "Matzikama",
          "Mossel Bay",
          "Oudtshoorn",
          "Overstrand",
          "Prince Albert",
          "Saldanha Bay",
          "Stellenbosch",
          "Swartland",
          "Swellendam",
          "Theewaterskloof",
          "Witzenberg"
        ]
      },
      {
        code: "KZN",
        name: "KwaZulu-Natal",
        lgas: [
          "Abaqulusi",
          "Alfred Duma",
          "Amajuba",
          "Big 5 Hlabisa",
          "Dannhauser",
          "eDumbe",
          "Endumeni",
          "eThekwini (Durban)",
          "eMadlangeni",
          "Impendle",
          "Imbabazane",
          "Inkosi Langalibalele",
          "Jozini",
          "KwaDukuza",
          "Mandeni",
          "Maphumulo",
          "Mfolozi",
          "Msinga",
          "Msunduzi (Pietermaritzburg)",
          "Mtubatuba",
          "Ndwedwe",
          "Newcastle",
          "Nkandla",
          "Nongoma",
          "Nqutu",
          "Okhahlamba",
          "Ray Nkonyeni",
          "Richmond",
          "The Msunduzi",
          "Ubuhlebezwe",
          "Ulundi",
          "Umdoni",
          "uMhlathuze (Richards Bay)",
          "uMlalazi",
          "uMngeni",
          "Umshwathi",
          "Umvoti",
          "Umzinyathi",
          "Umzumbe",
          "uPhongolo",
          "Zululand"
        ]
      },
      {
        code: "EC",
        name: "Eastern Cape",
        lgas: [
          "Amathole",
          "Blue Crane Route",
          "Buffalo City (East London)",
          "Camdeboo",
          "Dr Beyers Naude",
          "Elundini",
          "Emalahleni",
          "Enoch Mgijima",
          "Gariep",
          "Great Kei",
          "Ikwezi",
          "Intsika Yethu",
          "Inxuba Yethemba",
          "Joe Gqabi",
          "King Sabata Dalindyebo",
          "Kouga",
          "Kou-Kamma",
          "Makana",
          "Matatiele",
          "Mbhashe",
          "Mbizana",
          "Mnquma",
          "Ndlambe",
          "Nelson Mandela Bay (Port Elizabeth)",
          "Ngquza Hill",
          "Ntabankulu",
          "Nyandeni",
          "Port St Johns",
          "Raymond Mhlaba",
          "Senqu",
          "Sakhisizwe",
          "Sunday's River Valley",
          "Walter Sisulu"
        ]
      }
    ]
  },
  {
    code: "ET",
    name: "Ethiopia",
    states: [
      {
        code: "AA",
        name: "Addis Ababa",
        lgas: [
          "Addis Ketema",
          "Akaky Kaliti",
          "Arada",
          "Bole",
          "Gullele",
          "Kirkos",
          "Kolfe Keranio",
          "Lideta",
          "Nifas Silk-Lafto",
          "Yeka"
        ]
      },
      {
        code: "OR",
        name: "Oromia",
        lgas: [
          "Adama",
          "Ambo",
          "Arsi",
          "Bale",
          "Bishoftu",
          "East Hararghe",
          "East Shewa",
          "East Welega",
          "Guji",
          "Horo Guduru Welega",
          "Illubabor",
          "Jimma",
          "Kelem Welega",
          "North Shewa",
          "West Arsi",
          "West Hararghe",
          "West Shewa",
          "West Welega"
        ]
      },
      {
        code: "AM",
        name: "Amhara",
        lgas: [
          "Achefer",
          "Bahir Dar",
          "Debark",
          "Debre Birhan",
          "Debre Markos",
          "Debre Tabor",
          "Dessie",
          "East Gojjam",
          "Gondar",
          "Kemissie",
          "Kombolcha",
          "North Gondar",
          "North Shewa",
          "North Wollo",
          "South Gondar",
          "South Wollo",
          "Wag Hemra",
          "West Gojjam"
        ]
      },
      {
        code: "TI",
        name: "Tigray",
        lgas: [
          "Adigrat",
          "Axum",
          "Central Tigray",
          "Eastern Tigray",
          "Mekelle",
          "North Western Tigray",
          "South Eastern Tigray",
          "Southern Tigray",
          "Western Tigray"
        ]
      },
      {
        code: "SO",
        name: "Somali",
        lgas: [
          "Afder",
          "Degehabur",
          "Dire Dawa",
          "Dollo",
          "Erer",
          "Fafan (Jijiga)",
          "Gode",
          "Jarar",
          "Korahe",
          "Liben",
          "Nogob",
          "Shabelle (Gode)"
        ]
      }
    ]
  }
];

export function getCountriesList(): GeographicLevel[] {
  return africanCountries.map(country => ({
    code: country.code,
    name: country.name
  }));
}

export function getStatesByCountry(countryCode: string): State[] {
  const country = africanCountries.find(c => c.code === countryCode);
  return country?.states || [];
}

export function getLGAsByState(countryCode: string, stateCode: string): string[] {
  const country = africanCountries.find(c => c.code === countryCode);
  const state = country?.states.find(s => s.code === stateCode);
  return state?.lgas || [];
}

export function formatGeographicPath(
  countryCode?: string,
  stateCode?: string,
  lga?: string
): string {
  const parts: string[] = ["Africa"];
  
  if (countryCode) {
    const country = africanCountries.find(c => c.code === countryCode);
    if (country) parts.push(country.name);
    
    if (stateCode) {
      const state = country?.states.find(s => s.code === stateCode);
      if (state) parts.push(state.name);
      
      if (lga) {
        parts.push(lga);
      }
    }
  }
  
  return parts.join(" → ");
}
