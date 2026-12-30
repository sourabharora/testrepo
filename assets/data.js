/* World Bank Commodities Price Data (The Pink Sheet), 2 December 2026.
   p = averages: Q3 2025, Q4 2025, Q1 2026, Q2 2026, Q3 2026, Oct 2026, Nov 2026
   f = Commodity Markets Outlook forecasts, 28 October 2026: 2026, 2027, 2028.  a = the April 2026 forecast for 2027.
   Monthly update: replace the last two values, and add the new quarter when it closes. */
const PERIODS=['Q3 2025','Q4 2025','Q1 2026','Q2 2026','Q3 2026','Oct 2026','Nov 2026'],PX=[0,3,6,9,12,14,15];
const DATA={
brent:{n:'Crude oil, Brent',u:'$/bbl',g:'Energy',p:[69.0,63.7,80.5,104.4,97.1,125.0,95.3],f:[91,79,70],a:70},
coal:{n:'Coal, Australia',u:'$/t',g:'Energy',p:[110.5,109.3,122.3,135.4,138.1,152.3,146.4],f:[135,130,125],a:115},
gaseu:{n:'Natural gas, Europe',u:'$/mmbtu',g:'Energy',p:[11.29,10.26,13.63,15.58,21.53,28.50,28.37],f:[19,17.5,12.5],a:12},
gasus:{n:'Natural gas, US',u:'$/mmbtu',g:'Energy',p:[3.03,3.75,4.75,2.95,2.87,2.96,2.94],f:[3.5,3.7,3.9],a:4},
lng:{n:'LNG, Japan',u:'$/mmbtu',g:'Energy',p:[11.73,11.19,11.41,13.44,15.12,16.20,16.66],f:[20,18,13],a:13},
al:{n:'Aluminium',u:'$/t',g:'Metals',p:[2619,2829,3193,3568,3232,3061,3093],f:[3250,3100,3000],a:3000},
cu:{n:'Copper',u:'$/t',g:'Metals',p:[9808,11112,12831,13349,14114,14508,13109],f:[13200,13000,12500],a:11000},
fe:{n:'Iron ore',u:'$/dmt',g:'Metals',p:[100.1,103.5,102.9,105.2,97.4,90.8,90.6],f:[98,95,92],a:95},
pb:{n:'Lead',u:'$/t',g:'Metals',p:[1965,1969,1930,1956,1857,1860,1837],f:[1910,1925,1950],a:1950},
ni:{n:'Nickel',u:'$/t',g:'Metals',p:[15030,14882,17339,18119,16575,15436,15646],f:[17200,17250,17500],a:17500},
sn:{n:'Tin',u:'$/t',g:'Metals',p:[33976,38065,48519,51802,54023,51696,44151],f:[51000,45000,39500],a:37000},
zn:{n:'Zinc',u:'$/t',g:'Metals',p:[2828,3166,3240,3462,3831,3818,3735],f:[3500,3100,2800],a:2750},
urea:{n:'Urea, Middle East',u:'$/t',g:'Fertilisers',p:[488.3,398.7,537.7,693.5,399.2,420.0,414.4],f:[510,429,368],a:500},
dap:{n:'DAP',u:'$/t',g:'Fertilisers',p:[770.6,696.6,634.7,759.5,791.8,803.1,779.8],f:[735,602,501],a:650},
palm:{n:'Palm oil',u:'$/t',g:'Agriculture',p:[1013,1001,1081,1164,1148,1125,1086],f:[1146,1256,1144],a:1096},
wheat:{n:'Wheat, US HRW',u:'$/t',g:'Agriculture',p:[233.3,239.8,261.2,290.3,329.0,317.0,281.0],f:[311,353,315],a:260},
maize:{n:'Maize',u:'$/t',g:'Agriculture',p:[191.6,201.9,208.9,209.1,225.7,220.3,211.8],f:[223,235,211],a:214},
cotton:{n:'Cotton',u:'$/kg',g:'Agriculture',p:[1.73,1.65,1.66,1.95,2.06,2.00,1.99],f:[1.95,2.00,2.02],a:1.75},
rubber:{n:'Rubber, TSR20',u:'$/kg',g:'Agriculture',p:[1.71,1.72,1.91,2.17,2.27,2.55,2.42],f:[2.20,2.30,2.32],a:1.95}
};
/* Illustrative cost shares (% of selling price). Replace with the shares in your own should-cost model. */
const PRODUCTS={
'Aluminium extrusion':[['al',62],['coal',8]],
'Copper cable':[['cu',70],['brent',8]],
'Cotton yarn':[['cotton',60],['coal',10]],
'Truck tyre':[['rubber',25],['brent',30]],
'Brass fittings':[['cu',42],['zn',10],['coal',6]]
};
