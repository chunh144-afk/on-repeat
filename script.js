// 24 songs for 24 hours

const songs = [
    ["Greenlight", "Tate McRae"],
    ["Siren Sounds", "Tate Mcrae"],
    ["Snooze", "SZA"],
    ["ocean eyes", "Billie Eilish"],
    ["B.O.A.T", "Camilla Cabello"],
    ["Past Life", "Selena Gomez and Trevor Daniel"],
    ["It's ok, I'm ok", "Tate Mcrae"],
    ["Housewife", "Tate Mcrae"],
    ["Ain't in LA", "Adela"],
    ["Boys", "Adela"],
    ["twin", "Jennie Kim"],
    ["Low Key", "NIKI"],
    ["greedy", "Tate McRae"],
    ["Signs", "Tate Mcrae"],
    ["Sports car", "Tate McRae"],
    ["Come Around Me", "Justin Beiber"],
    ["Super Shy", "NewJeans"],
    ["Style", "Taylor Swift"],
    ["Fashion Nova", "Fleeky Bang"],
    ["Good Days", "SZA"],
    ["Beautiful People", "Ed Sheeran and Khalid."],
    ["Bloodstream", "Alyssa Grace"],
    ["I know love ", "Tate Mcrae ft Kid LAROI"],
    ["Be Kind", "Halsey and The Marshmellow"]
];

const covers = [
    "greenlight.jpeg",
    "so close to what.jpeg",
    "sza .jpg",
    "ocen eyes.jpeg",
    "camilla boat.jpeg",
    "past life camilla.jpeg",
    "its ok im ok.jpg",
    "housewife.jpg",
    "aintin la.jpg",
    "boys.jpeg",
    "twinn.jpg",
    "lowkey.jpeg",
    "greedy.jpeg",
    "signs.jpeg",
    "sports car .jpeg",
    "come around me.jpg",
    "super shy.jpeg",
    "style.jpg",
    "fashion nova.jpg",
    "good days.jpg",
    "beautiful people.jpg",
    "bloodstream.jpeg",
    "i know love.jpeg",
    "be kind.jpg"
];

// Find HTML elements

const $ = id => document.getElementById(id);

// Preview mode for critique

const param = new URLSearchParams(
    location.search
).get("time");

const preview = param &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(param);

// Create the 24-hour timeline

const timeline = $("timeline");

for (let h = 0; h < 24; h++) {
    const a = document.createElement("a");

    a.href = `?time=${String(h).padStart(2, "0")}:00`;
    a.textContent = String(h).padStart(2, "0");
    a.setAttribute("aria-label", `Preview hour ${h}`);

    timeline.append(a);
}

let last = -1;

// Update the website based on real time

function update() {

    const now = new Date();

    if (preview) {
        const [h, m] = param.split(":").map(Number);
        now.setHours(h, m, 0, 0);
    }

    const h = now.getHours();

    $("clock").textContent =
        now.toLocaleTimeString("en-GB");

    $("mode").textContent = preview
        ? "PREVIEW MODE"
        : "● LIVE / LOCAL TIME";

    if (h === last) return;

    last = h;

    // Four different times of the day

    const mood =
        h < 6 ? "night" :
        h < 12 ? "morning" :
        h < 18 ? "afternoon" :
        "evening";

    document.body.dataset.mood = mood;

    const moods = {
        night: "SIDE D / AFTER DARK",
        morning: "SIDE A / SLOW START",
        afternoon: "SIDE B / HIGH ENERGY",
        evening: "SIDE C / WIND DOWN"
    };

    $("mood").textContent = moods[mood];

    $("cover").textContent = mood.toUpperCase();

    const sleeve = document.querySelector(".sleeve");

    sleeve.style.backgroundImage = `url("images/${covers[h]}")`;
    sleeve.classList.add("has-cover");

    $("label").textContent =
        String(h + 1).padStart(2, "0");

    $("number").textContent =
        `TRACK ${String(h + 1).padStart(2, "0")} / 24`;

    // Change song every hour

    $("song").textContent = songs[h][0];
    $("artist").textContent = songs[h][1];

    // Spotify link

    $("listen").href =
        "https://open.spotify.com/search/" +
        encodeURIComponent(songs[h].join(" "));

    // Highlight the current hour

    [...timeline.children].forEach((a, i) => {
        a.classList.toggle("active", i === h);

        if (i === h) {
            a.setAttribute("aria-current", "true");
        } else {
            a.removeAttribute("aria-current");
        }
    });
}

// Run immediately

update();

// Update every second

setInterval(update, 1000);

async function loadAlbumCover(h) {
    const sleeve = document.querySelector(".sleeve");

    sleeve.classList.remove("has-cover");
    sleeve.style.backgroundImage = "";

    const search = songs[h].join(" ");

    try {
        const response = await fetch(
            "https://itunes.apple.com/search?term=" +
            encodeURIComponent(search) +
            "&entity=song&limit=1"
        );

        const data = await response.json();

        if (h !== last) return;

        if (data.results.length > 0) {
            const artwork = data.results[0]
                .artworkUrl100
                .replace("100x100", "600x600");

            const image = new Image();

            image.onload = () => {
                if (h !== last) return;

                sleeve.style.backgroundImage =
                    `url("${artwork}")`;

                sleeve.classList.add("has-cover");
            };

            image.src = artwork;
        }
    } catch (error) {
        console.log("Album cover unavailable");
    }
}