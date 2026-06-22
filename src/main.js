const CITIES = require("./Cities");
const StaticMaps = require("staticmaps");
const FS = require("fs");

const SET = require("./seed.json"); // Already existing cities
const SEED = []; // The final seed

// Push existing to the final seed
SET.forEach((entry) =>
	SEED.push({
		"city": entry.city,
		"img": entry.img
	})
);

// Writing to file (Only City name and image)
FS.writeFileSync("./src/newseed.json", JSON.stringify(SEED, null, "\t"), "utf8");

let index = SET.length;
console.log(index);
const DO = index + 4;

// Google Maps
const OPTIONS = {
	width: 960,
	height: 520,
	subdomains: ["mt0", "mt1", "mt2", "mt3"],
	tileUrl: "https://{s}.google.com/vt/lyrs=s,t&x={x}&y={y}&z={z}"
};
// NASA (Night Mode)
const NM_OPTIONS = {
	width: 960,
	height: 520,
	subdomains: "abcd",
	minZoom: 1,
	maxZoom: 8,
	format: "jpg",
	time: "",
	tilematrixset: "GoogleMapsCompatible_Level",
	tileUrl: "https://map1.vis.earthdata.nasa.gov/wmts-webmerc/VIIRS_CityLights_2012/default//GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg"
};
// (Dark Mode)
const DM_OPTIONS = {
	width: 960,
	height: 520,
	tileUrl: "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png",
	subdomains: "abcd",
	maxZoom: 20
};
// (Toner Mode)
const TM_OPTIONS = {
	width: 960,
	height: 520,
	tileUrl: "https://stamen-tiles-a.a.ssl.fastly.net/toner-background/{z}/{x}/{y}.png",
	subdomains: "abcd",
	ext: "png"
};

async function doRender(lat, lng) {
	const MAP_SAT = new StaticMaps(OPTIONS);
	const MAP_NM = new StaticMaps(NM_OPTIONS);
	const MAP_DM = new StaticMaps(DM_OPTIONS);
	const MAP_TM = new StaticMaps(TM_OPTIONS);

	let code = getUniqueCode(16);

	process.stdout.write(code + " >> ");

	const MARKER = {
		img: `./src/pin.png`,
		offsetX: 25,
		offsetY: 50,
		width: 50,
		height: 50,
		coord: [lng, lat]
	};

	MAP_SAT.addMarker(MARKER);
	MAP_NM.addMarker(MARKER);
	MAP_DM.addMarker(MARKER);
	MAP_TM.addMarker(MARKER);

	process.stdout.write("SAT ");
	await MAP_SAT.render([lng, lat], 6);
	process.stdout.write("NM ");
	await MAP_NM.render([lng, lat], 6);
	process.stdout.write("DM ");
	await MAP_DM.render([lng, lat], 6);
	process.stdout.write("TM ");
	await MAP_TM.render([lng, lat], 6);

	process.stdout.write("SAT ");
	await MAP_SAT.image.save(`./public/sat/${code}.jpg`, { "quality": 80 });
	process.stdout.write("NM ");
	await MAP_NM.image.save(`./public/nm/${code}.jpg`, { "quality": 80 });
	process.stdout.write("DM ");
	await MAP_DM.image.save(`./public/dm/${code}.jpg`, { "quality": 80 });
	console.log("TM");
	await MAP_TM.image.save(`./public/tm/${code}.jpg`, { "quality": 80 });

	return `${code}.jpg`;
}

/**
 * Return a unique code checking that a file with that name doesn't exist already
 * @param {number} length Code length
 * @returns {string} Code
 */
function getUniqueCode(length) {
	let code = generateCode(length);
	let path = `./public/sat/${code}.jpg`;

	FS.access(path, FS.constants.F_OK, (error) => {
		if (error) {
			return code;
		}
		console.log(`FILE EXISTS: ${code}`);
		getUniqueCode(lengh);
		return;
	});
	return code;
}
/**
 * Returns a code
 * @param {number} length Code length
 * @returns {string} Code
 */
function generateCode(length) {
	const VOWELS = ["A", "E", "I", "O", "U"];
	const CONSONANTS = ["B", "C", "D", "F", "G", "H", "J", "K", "L", "M", "N", "P", "Q", "R", "S", "T", "V", "W", "X", "Y", "Z"];

	if (length < 4 || length > 16) {
		return "Invalid length - Must be between 4 and 16";
	} else {
		let code = "";
		for (let index = 0; index < length; index++) {
			if (index % 2 == 0) {
				code += CONSONANTS[Math.floor(Math.random() * CONSONANTS.length)];
			} else {
				code += VOWELS[Math.floor(Math.random() * VOWELS.length)];
			}
		}
		if (code.length > 3) {
			return code;
		} else {
			return "Something went wrong";
		}
	}
}

function doCity() {
	if (index < DO) {
		console.log(`${CITIES.sets[index].city} - ${DO - index - 1} to go`);
		doRender(CITIES.sets[index].lat, CITIES.sets[index].lng)
			.then((data) => {
				SET.push({
					"city": CITIES.sets[index].city,
					"lat": CITIES.sets[index].lat,
					"lng": CITIES.sets[index].lng,
					"img": data
				});
				FS.writeFileSync("./src/seed.json", JSON.stringify(SET, null, "\t"), "utf8");
				index++;
				doCity();
			})
			.catch((error) => console.log);
	} else {
		console.log("FINISHED");
	}
}

//doCity();
