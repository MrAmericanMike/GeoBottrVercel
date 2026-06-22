const NotAllTheCities = require("./library/main");
const FS = require("fs");

const NATC = new NotAllTheCities("1k");

const SET = require("./seed.json");
const CITIES = NATC.getAllWithCustomKeys(["name", "lat", "lng", "code"]);

const SET_WITH_CODES = [];

SET.forEach((entry) => {
	const MATCH = CITIES.find((city) => {
		return (city.lat == entry.lat && city.lng == entry.lng);
	});
	if (MATCH) {
		SET_WITH_CODES.push({
			city: entry.city,
			img: entry.img,
			code: MATCH.code
		});
	}
	else {
		const MATCH_NAME = CITIES.find((city) => {
			return (city.name == entry.city);
		});
		if (MATCH_NAME) {
			console.log("NAME", MATCH_NAME.name);
			console.log(entry.lat, entry.lng);
			console.log(MATCH_NAME.lat, MATCH_NAME.lng);
			console.log("*****");
			SET_WITH_CODES.push({
				city: entry.city,
				img: entry.img,
				code: MATCH_NAME.code
			});
		}
		else {
			console.log(entry.city);
			SET_WITH_CODES.push({
				city: entry.city,
				img: entry.img,
				code: null
			});
		}
	}
});


console.log(SET_WITH_CODES.length);
console.log(SET.length);


FS.writeFileSync("./src/seed_with_code.json", JSON.stringify(SET_WITH_CODES, null, "\t"), "utf8");


