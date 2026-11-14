// These aliases normalise documented country locations only.
// Citizenship, country of residence and legal work authorisation remain independent criteria.
const names:Record<string,string>={
 ukraine:"UA",ireland:"IE",moldova:"MD",belarus:"BY",kazakhstan:"KZ",
 uzbekistan:"UZ",kyrgyzstan:"KG",tajikistan:"TJ",turkmenistan:"TM",
 armenia:"AM",azerbaijan:"AZ",georgia:"GE",russia:"RU",
 germany:"DE",france:"FR",spain:"ES",italy:"IT",portugal:"PT",poland:"PL",
 netherlands:"NL",belgium:"BE",sweden:"SE",finland:"FI",norway:"NO",
 "united kingdom":"GB",uk:"GB",england:"GB","united states":"US","united states of america":"US",usa:"US",
 canada:"CA",australia:"AU",austria:"AT",czechia:"CZ","czech republic":"CZ",romania:"RO",
 bulgaria:"BG",greece:"GR",denmark:"DK",hungary:"HU",slovakia:"SK",slovenia:"SI",
 croatia:"HR",estonia:"EE",latvia:"LV",lithuania:"LT",luxembourg:"LU",malta:"MT",
 cyprus:"CY",iceland:"IS",switzerland:"CH",serbia:"RS",albania:"AL",
 "north macedonia":"MK",montenegro:"ME",turkey:"TR",türkiye:"TR",
 india:"IN",pakistan:"PK",philippines:"PH",indonesia:"ID",singapore:"SG",
 "new zealand":"NZ",japan:"JP","south korea":"KR",brazil:"BR",mexico:"MX",
 argentina:"AR",chile:"CL",colombia:"CO",peru:"PE","south africa":"ZA",
 nigeria:"NG",kenya:"KE",egypt:"EG",morocco:"MA",israel:"IL",
};
export function countryCode(s:string):string|null{
 const x=s.trim().toLowerCase();
 return names[x]||(/^[a-z]{2}$/.test(x)?x.toUpperCase():null);
}
