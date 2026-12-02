// ========================================
// 01. Settings & Variables
// ========================================

// ---- Tuning knobs (change these to adjust pacing) ----

// Interaction count at which each stage begins (index = stage number).
// Stage 1 lasts for 3 free interactions, then the ads begin.
const STAGE_STARTS = [0, 0, 4, 8, 13, 19];

// How many pop-ups each interaction creates in each stage.
const POPUPS_PER_INTERACTION = [0, 0, 1, 2, 3, 4];
const MAX_POPUPS = 80;       // simultaneous pop-ups
const MAX_CHAOS = 100;       // simultaneous decorative messages
const MAX_PRODUCTS = 36;     // product cards (originals + clones)

// In Stage 5 a quiet "ENOUGH." pop-up appears every N interactions.
// It is the only way out: the user has to choose to stop.
const ENOUGH_EVERY = 4;
const DEBUG = false;


// ---- Experience state ----
let clickCount = 0;
let stage = 1;
let itemsPurchased = 0;
let totalSpent = 0;
let adsGenerated = 0;
let adsClosed = 0;
let accidentalPurchases = 0;
let purchasedItems = [];
let symbolicItems = [];
let startTime = null;
let experienceEnded = false;
let stage5Interactions = 0;  // interactions since Stage 5 began
let topLayer = 10;           // stacking order counter
let lastClick = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2
};

// ========================================
// 02. Dom Element
// ========================================

const storefront = document.getElementById("storefront");
const announcement = document.getElementById("announcement");
const cartCount = document.getElementById("cart-count");
const bagButton = document.getElementById("bag-button");
const soundButton = document.getElementById("sound-button");

const productGrid = document.querySelector(".product-grid");
const collectionCount = document.querySelector(".section-heading p");

const popupContainer = document.getElementById("popup-container");

const urgentBanner = document.getElementById("urgent-banner");
const urgentMessage = document.getElementById("urgent-message");

const chaosOverlay = document.getElementById("chaos-overlay");
const chaosContent = document.getElementById("chaos-content");

const ending = document.getElementById("ending");
const restartButton = document.getElementById("restart-button");


// ========================================
// 03. Advertisement Contents
// ========================================

// Stage 2: The Enticement

const enticementAds = [
    {
        title: "A LITTLE SOMETHING EXTRA.",
        description: "Enjoy an additional 20% off your next purchase.",
        button: "CLAIM MY OFFER",
        price: 0
    },
    {
        title: "FREE SHIPPING.",
        description: "Spend a little more to save a little more.",
        button: "UNLOCK FREE SHIPPING",
        price: 15
    },
    {
        title: "YOU DESERVE IT.",
        description: "Treat yourself to something special.",
        button: "SHOP NOW",
        price: 24
    },
    {
        title: "JUST FOR YOU.",
        description: "An exclusive offer, selected especially for you.",
        button: "DISCOVER MORE",
        price: 19
    },
    {
        title: "COMPLETE THE LOOK.",
        description: "Something is missing from your wardrobe.",
        button: "ADD TO BAG",
        price: 35
    }
];

// Stage 3: Urgency
const urgencyAds = [
    {
        title: "BUY NOW!",
        description: "Only 3 remaining. Someone else is looking.",
        button: "BUY BEFORE IT'S GONE",
        price: 12
    },
    {
        title: "90% OFF EVERYTHING!",
        description: "This offer will never happen again.",
        button: "I NEED THIS",
        price: 9
    },
    {
        title: "DON'T MISS OUT!",
        description: "Everyone else already has one.",
        button: "KEEP UP",
        price: 29
    },
    {
        title: "YOUR BAG NEEDS MORE.",
        description: "Don't you deserve more than that?",
        button: "FILL MY BAG",
        price: 49
    },
    {
        title: "BUY MORE. SAVE MORE.",
        description: "The more you spend, the more you save.",
        button: "BUY EVERYTHING",
        price: 99
    },
    {
        title: "LAST CHANCE!",
        description: "Your opportunity is disappearing.",
        button: "BUY IT NOW",
        price: 5
    },
    {
        title: "YOU NEED THIS.",
        description: "You just don't know it yet.",
        button: "YES, I DO",
        price: 39
    }
];

// Stage 4: Commodification
const commodificationAds = [
    {
        title: "HAPPINESS.",
        description: "Now available in three sizes.",
        button: "BUY HAPPINESS",
        price: 9.99
    },
    {
        title: "SELF-WORTH.",
        description: "Buy one. Get one free.",
        button: "BECOME WORTH MORE",
        price: 19.99
    },
    {
        title: "INDIVIDUALITY.",
        description: "Mass-produced exclusively for you.",
        button: "BE DIFFERENT",
        price: 29.99
    },
    {
        title: "UNCONDITIONAL LOVE.",
        description: "Conditions apply. Subscription required.",
        button: "SUBSCRIBE NOW",
        price: 14.99
    },
    {
        title: "AUTHENTICITY.",
        description: "Over 1 million identical units sold.",
        button: "FIND YOURSELF",
        price: 49.99
    },
    {
        title: "FRESH AIR.",
        description: "Limited natural supply. While stocks last.",
        button: "BUY TO BREATHE",
        price: 5.99
    },
    {
        title: "CLEAN WATER.",
        description: "An essential luxury.",
        button: "ADD TO BAG",
        price: 12.99
    },
    {
        title: "SUSTAINABILITY.",
        description: "Save the planet by buying more products.",
        button: "SHOP RESPONSIBLY",
        price: 39.99
    },
    {
        title: "A BETTER VERSION OF YOU.",
        description: "Your current version is no longer desirable.",
        button: "UPGRADE MYSELF",
        price: 99.99
    }
];

// Stage 5: The Consumption
const consumptionAds = [
    {
        title: "SOMEONE'S CHILDHOOD.",
        description: "Reduced production costs. Increased savings.",
        button: "BUY NOW",
        price: 0.99
    },
    {
        title: "HUMAN LABOUR.",
        description: "Cheaper than ever. Available in bulk.",
        button: "ORDER MORE",
        price: 1.99
    },
    {
        title: "THE AMAZON RAINFOREST.",
        description: "Clearance sale. Everything must go.",
        button: "BUY WHAT'S LEFT",
        price: 49.99
    },
    {
        title: "YOUR FUTURE.",
        description: "Spend it now. Pay for it later.",
        button: "CONSUME",
        price: 0
    },
    {
        title: "A HABITABLE PLANET.",
        description: "Unfortunately, this item is out of stock.",
        button: "KEEP SHOPPING",
        price: 0
    },
    {
        title: "YOUR ATTENTION.",
        description: "Already purchased. No refunds.",
        button: "CONTINUE",
        price: 0
    },
    {
        title: "YOUR BODY.",
        description: "Our newest commercial opportunity.",
        button: "SELL NOW",
        price: 0
    },
    {
        title: "YOUR SOUL.",
        description: "Now 99% off. Free worldwide shipping.",
        button: "SELL MY SOUL",
        price: 0
    },
    {
        title: "YOU ARE THE PRODUCT.",
        description: "Thank you for making yourself available.",
        button: "ACCEPT",
        price: 0
    },
    {
        title: "MORE. MORE. MORE.",
        description: "Nothing will ever be enough.",
        button: "CONSUME MORE",
        price: 0
    },
    {
        title: "EVERYTHING MUST GO.",
        description: "Including you.",
        button: "EVERYTHING",
        price: 0
    }
];

// Large "event" advertisements that appear the moment a new stage begins.

const featureAds = {
    3: {
        title: "BLACK FRIDAY ENDS TONIGHT!",
        description: "Prices this low won't last. Neither will the stock.",
        button: "SHOP THE SALE",
        price: 0
    },
    4: {
        title: "EVERYTHING HAS A PRICE.",
        description: "Now including the things that never did.",
        button: "SEE WHAT ELSE IS FOR SALE",
        price: 0
    },
    5: {
        title: "YOU CAN'T STOP NOW.",
        description: "Nobody ever does.",
        button: "BUY MORE",
        price: 0
    }
};

// The only advertisement that sells nothing. It is the way out:
// the difference between a need and a want. Clicking its button
// ends the experience directly (the "exit" flag).
const enoughAd = {
    title: "ENOUGH.",
    description: "You already have everything you need.",
    button: "I HAVE ENOUGH",
    price: 0,
    exit: true
};

// Small labels shown in each pop-up's title bar.
const popupLabels = {
    2: ["JUST FOR YOU", "MEMBERS ONLY", "NEW FOR YOU"],
    3: ["LIMITED TIME", "FLASH SALE", "ALERT", "ENDS SOON"],
    4: ["SPONSORED", "RECOMMENDED FOR YOU", "NEW ARRIVAL", "TRENDING"],
    5: ["FINAL NOTICE", "NO REFUNDS", "TERMS APPLY", "YOU", "ACCEPT ALL"]
};

// Social-pressure lines. {n} = random number, {time} = time on site.

const pressureLines = {
    3: [
        "{n} people are viewing this right now.",
        "Only {n} left in stock.",
        "{n} sold in the last hour.",
        "Someone in your area just bought this."
    ],
    4: [
        "{n} people feel better already.",
        "Everyone you know already owns this.",
        "Selling fast. Feelings are in short supply.",
        "{n} people just upgraded themselves."
    ],
    5: [
        "{n} people have already sold theirs.",
        "You have been shopping for {time}.",
        "No one has ever said no.",
        "You are not the only product today."
    ]
};

// Product names that mutate as the storefront deteriorates.
// Index matches the product order in the HTML (01–06).

const productNames = {
    4: [
        "01. THE PERSONALITY TEE",
        "02. THE EMOTIONAL BAGGAGE",
        "03. THE ROSE-TINTED FRAMES",
        "04. THE COMFORT ZONE",
        "05. THE DAILY GRIND",
        "06. THE BELT-TIGHTENER"
    ],
    5: [
        "01. THE LAST TEE",
        "02. THE BODY BAG",
        "03. THE BLINDERS",
        "04. THE SECOND SKIN",
        "05. THE LAST STRAW",
        "06. THE EMPTY POCKET"
    ]
};

const discountLabels = [null, "-40%", "-40%", "-90%", "-99%", "-100%"];


const receiptValues = {

    // Stage 2: Enticement
    "A LITTLE SOMETHING EXTRA": "100% UNNECESSARY",
    "FREE SHIPPING": "COST TRANSFERRED",
    "YOU DESERVE IT": "0% NECESSARY",
    "JUST FOR YOU": "1 OF 1,000,000",
    "COMPLETE THE LOOK": "NEVER COMPLETE",

    // Stage 3: Urgency
    "BUY NOW!": "0 SECONDS TO THINK",
    "90% OFF EVERYTHING!": "100% MANIPULATION",
    "DON'T MISS OUT!": "MANUFACTURED FEAR",
    "YOUR BAG NEEDS MORE": "NEVER ENOUGH",
    "BUY MORE. SAVE MORE": "NET LOSS",
    "LAST CHANCE!": "INFINITE CHANCES",
    "YOU NEED THIS": "NEED: 0%",

    // Stage 4: Commodification
    "HAPPINESS": "TEMPORARY",
    "SELF-WORTH": "DEPRECIATING",
    "INDIVIDUALITY": "MASS-PRODUCED",
    "UNCONDITIONAL LOVE": "TERMS APPLY",
    "AUTHENTICITY": "1 OF 1,000,000",
    "FRESH AIR": "LIMITED SUPPLY",
    "CLEAN WATER": "PRIVILEGE",
    "SUSTAINABILITY": "404 NOT FOUND",
    "A BETTER VERSION OF YOU": "STILL INSUFFICIENT",

    // Stage 5: Consumption
    "SOMEONE'S CHILDHOOD": "NON-REFUNDABLE",
    "HUMAN LABOUR": "UNPAID",
    "THE AMAZON RAINFOREST": "0 REPLACEMENTS",
    "YOUR FUTURE": "404 NOT FOUND",
    "A HABITABLE PLANET": "0 IN STOCK",
    "YOUR ATTENTION": "ALREADY SOLD",
    "YOUR BODY": "NOT YOURS",
    "YOUR SOUL": "UNRECOVERABLE",
    "YOU ARE THE PRODUCT": "100% OWNED",
    "MORE. MORE. MORE": "ENDLESS",
    "EVERYTHING MUST GO": "EVERYTHING",

    // Stage transition advertisements
    "BLACK FRIDAY ENDS TONIGHT!": "FALSE DEADLINE",
    "EVERYTHING HAS A PRICE": "AT WHAT COST?",
    "YOU CAN'T STOP NOW": "LOSS OF CONTROL"

};


// ========================================
// 04. HELPER FUNCTIONS
// ========================================

// Format seconds as mm:ss.
function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return String(minutes).padStart(2, "0") +
           ":" +
           String(seconds).padStart(2, "0");
}

// Set the text of an element by id (safe if the id is missing).

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

// Replace {n} and {time} placeholders in a pressure line.

function fillPlaceholders(text) {
    const minutes = Math.max(
        1,
        Math.round((Date.now() - startTime) / 60000)
    );
    return text
        .replace("{n}", Math.floor(Math.random() * 45) + 3)
        .replace(
            "{time}",
            minutes + (minutes === 1 ? " minute" : " minutes")
        );
}

function randomFrom(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// ========================================
// 05. Sound Design (Web Audio API)
// ========================================

// All sounds are generated in code; no sound files :).

let soundOn = true;
let audioContext = null;

const sounds = {
    chime: { wave: "sine",     from: 880, to: 1320, length: 0.18, volume: 0.05  },
    pop:   { wave: "square",   from: 520, to: 780,  length: 0.07, volume: 0.025 },
    buzz:  { wave: "sawtooth", from: 220, to: 110,  length: 0.15, volume: 0.035 },
    alarm: { wave: "sawtooth", from: 140, to: 60,   length: 0.30, volume: 0.05  },
    shift: { wave: "sawtooth", from: 70,  to: 420,  length: 0.50, volume: 0.05  }
};

function playSound(name) {
    if (!soundOn || !sounds[name]) {
        return;
    }

    try {
        audioContext = audioContext ||
            new (window.AudioContext || window.webkitAudioContext)();
        if (audioContext.state === "suspended") {
            audioContext.resume();
        }
        const sound = sounds[name];
        const now = audioContext.currentTime;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = sound.wave;
        oscillator.frequency.setValueAtTime(sound.from, now);
        oscillator.frequency.exponentialRampToValueAtTime(
            sound.to,
            now + sound.length
        );
        gain.gain.setValueAtTime(sound.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + sound.length);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(now);
        oscillator.stop(now + sound.length);
    } catch (error) {
        // Audio is optional. If the browser blocks, fine, carry on silently.
    }
}

if (soundButton) {
    soundButton.addEventListener("click", function () {
        soundOn = !soundOn;
        soundButton.textContent = soundOn ? "SOUND: ON" : "SOUND: OFF";
        soundButton.setAttribute("aria-pressed", soundOn);
    });
}

// ========================================
// 06. Narration Progression
// ========================================

function setBodyStage(number) {
    // Only swap the stage class so other classes
    // (such as stage-shift) are left alone.
    for (let i = 1; i <= 6; i++) {
        document.body.classList.remove("stage-" + i);
    }
    document.body.classList.add("stage-" + number);
}

function updateStage() {
    if (clickCount >= STAGE_STARTS[5]) {
        stage = 5;
    } else if (clickCount >= STAGE_STARTS[4]) {
        stage = 4;
    } else if (clickCount >= STAGE_STARTS[3]) {
        stage = 3;
    } else if (clickCount >= STAGE_STARTS[2]) {
        stage = 2;
    } else {
        stage = 1;
    }
    setBodyStage(stage);
}

// ========================================
// 07. Advertisement Select
// ========================================

const adPools = {
    2: enticementAds,
    3: urgencyAds,
    4: commodificationAds,
    5: consumptionAds
};

const adIndexes = { 2: 0, 3: 0, 4: 0, 5: 0 };

function getAdvertisement() {
    let tier = stage;
    // Vibe bleedind; ads from the previus stage remain

    if (stage > 2) {
        const interactionsInStage = clickCount - STAGE_STARTS[stage];
        const bleedChance = Math.max(0, 0.4 - interactionsInStage * 0.1);

        if (Math.random() < bleedChance) {
            tier = stage - 1;
            return randomFrom(adPools[tier]);
        }
    }

    // Otherwise advertisements escalate in order (cycles them).

    const pool = adPools[tier];
    const ad = pool[adIndexes[tier] % pool.length];
    adIndexes[tier]++;
    return ad;
}

// ========================================
// 08. Pop Up Extras (timers & social pressure)
// ========================================

function createTimerHTML() {
    const seconds = 60 + Math.floor(Math.random() * 240);
    return `
        <p class="popup-timer">
            OFFER ENDS IN
            <span class="fake-timer" data-seconds="${seconds}">${formatTime(seconds)}</span>
        </p>
    `;
}

function createExtraHTML() {
    if (stage < 3) {
        return "";
    }
    const roll = Math.random();
    if (roll < 0.4) {
        return createTimerHTML();
    }
    if (roll < 0.85) {
        const line = fillPlaceholders(randomFrom(pressureLines[stage]));
        return `<p class="popup-pressure">${line}</p>`;
    }
    return "";
}

// One shared interval updates every fake countdown.
// When a timer reaches zero it quietly resets, deadline never arrives.

const timerTicker = setInterval(function () {
    document.querySelectorAll(".fake-timer").forEach(function (timer) {
        let seconds = Number(timer.dataset.seconds) - 1;
        if (seconds < 0) {
            seconds = 120 + Math.floor(Math.random() * 180);
        }
        timer.dataset.seconds = seconds;
        timer.textContent = formatTime(seconds);
    });
}, 1000);

// ========================================
// 09. Pop Up Placement
// ========================================
// Stage 2 pop-ups sit in believable corners, like real promotions.
const stage2Slots = [
    { right: true,  bottom: true  },
    { right: false, bottom: true  },
    { right: true,  bottom: false },
    { right: true,  bottom: true  }
];
let stage2SlotIndex = 0;
function placePopup(popup) {
    const width = popup.offsetWidth;
    const height = popup.offsetHeight;
    const maxX = Math.max(0, window.innerWidth - width);
    const maxY = Math.max(0, window.innerHeight - height);
    let x;
    let y;
    if (popup.classList.contains("popup-feature")) {
        // Stage-change events appear in the centre of the screen.
        x = maxX / 2;
        y = maxY / 2;
    } else if (stage === 2) {
        // Believable corner placement.
        const slot = stage2Slots[stage2SlotIndex % stage2Slots.length];
        stage2SlotIndex++;
        x = slot.right ? maxX - 20 : 20;
        y = slot.bottom ? maxY - 20 : 90;
    } else if (stage >= 4 && Math.random() < 0.5) {
        // Advertisements appear where the user last clicked.
        x = lastClick.x - width / 2 + (Math.random() - 0.5) * 300;
        y = lastClick.y - height / 2 + (Math.random() - 0.5) * 300;
    } else {
        // Best-candidate placement: Spreads content evenly across the screen
        const others = Array.from(popupContainer.children)
            .filter(function (other) {
                return other !== popup;
            });
        let bestDistance = -1;
        let best = { x: 0, y: 0 };
        for (let i = 0; i < 6; i++) {
            const candidateX = Math.random() * maxX;
            const candidateY = Math.random() * maxY;
            let nearest = Infinity;
            others.forEach(function (other) {
                const distance = Math.hypot(
                    candidateX - (parseFloat(other.style.left) || 0),
                    candidateY - (parseFloat(other.style.top) || 0)
                );
                if (distance < nearest) {
                    nearest = distance;
                }
            });
            if (nearest > bestDistance) {
                bestDistance = nearest;
                best = { x: candidateX, y: candidateY };
            }
        }
        x = best.x;
        y = best.y;
    }

    // Keep the pop-up fully inside the viewport.
    popup.style.left = Math.max(0, Math.min(x, maxX)) + "px";
    popup.style.top = Math.max(0, Math.min(y, maxY)) + "px";
}

// ========================================
// 10. Generate Pop Ups
// ========================================

function createPopup(featureAd) {
    if (experienceEnded || stage === 1) {
        return;
    }
    const ad = featureAd || getAdvertisement();

    // Limit active pop-ups to prevent browser lag.
    if (popupContainer.children.length >= MAX_POPUPS) {
        popupContainer.firstElementChild.remove();
    }

    // Create a new advertisement element.
    const popup = document.createElement("div");
    popup.classList.add("popup");
    popup.classList.add("popup-stage-" + stage);
    if (featureAd) {
        popup.classList.add("popup-feature");
    }
    if (ad.exit) {
        popup.classList.add("popup-enough");
    }

    // Visual variant (chosen once, so it never changes later).
    popup.dataset.variant = Math.floor(Math.random() * 4);

    // From stage 4, some close buttons secretly act as buy buttons.
    const decoyChance = stage === 4 ? 0.25 : (stage === 5 ? 0.4 : 0);
    const isDecoy = !featureAd && Math.random() < decoyChance;

    // Insert advertisement content.
    popup.innerHTML = `
        <div class="popup-header">
            <span>${ad.exit ? "NOTICE" : randomFrom(popupLabels[stage])}</span>
            <button class="close-popup"
                    aria-label="Close advertisement">
                ×
            </button>
        </div>
        <div class="popup-content">
            <h2>${ad.title}</h2>
            <p>${ad.description}</p>
            ${ad.exit ? "" : createExtraHTML()}
            <button class="popup-buy">
                ${ad.button}
            </button>
        </div>
    `;

    // Add the advertisement to the page, then position it.
    popupContainer.appendChild(popup);
    placePopup(popup);

    // Track advertisements and stacking order.
    adsGenerated++;
    topLayer++;

    // The "ENOUGH." card always stays above every other advertisement,
    // so newer pop-ups can never bury the way out.
    popup.style.zIndex = ad.exit ? 999999 : topLayer;

    // Close advertisement.
    const closeButton = popup.querySelector(".close-popup");
    closeButton.addEventListener("click", function () {
        if (experienceEnded) {
            return;
        }
        adsClosed++;
        if (isDecoy) {
            // Closing the advertisement was actually a purchase.
            accidentalPurchases++;
            buyFromAd(ad);
        }
        popup.remove();
        registerInteraction();
    });

    // Accept advertisement.
    const buyButton = popup.querySelector(".popup-buy");
    buyButton.addEventListener("click", function () {
        if (experienceEnded) {
            return;
        }
        // "I HAVE ENOUGH" is not a purchase and not an interaction.
        // It simply ends the experience.
        if (ad.exit) {
            endExperience();
            return;
        }
        buyFromAd(ad);
        popup.remove();
        registerInteraction();
    });
}

// ========================================
// 11. Purchase Track
// ========================================
function addPurchase(name, price) {
    itemsPurchased++;
    totalSpent += price;

    purchasedItems.push({
        name: name,
        price: price
    });

    // Update the shopping bag counter.
    cartCount.textContent = itemsPurchased;

    // Make the bag counter jump.
    bagButton.classList.remove("bag-pulse");
    void bagButton.offsetWidth;
    bagButton.classList.add("bag-pulse");
}

// Symbolic transactions made through advertisements.
function buyFromAd(ad) {
    if (ad.exit) {
        return;
    }
    const name = ad.title.replace(/\.$/, "");
    const value = receiptValues[name] || "NOT NECESSARY";
    symbolicItems.push({
        name: name,
        price: value
    });
}

// ========================================
// 12. INTERFACE DETERIORATION
// ========================================

function updateInterface() {
    if (stage === 1) {
        announcement.textContent =
            "BLACK FRIDAY — 40% OFF EVERYTHING";
        urgentBanner.hidden = true;
    } else if (stage === 2) {
        announcement.textContent =
            "BLACK FRIDAY EXTENDED — EVEN MORE SAVINGS";
    } else if (stage === 3) {
        announcement.textContent =
            "FINAL HOURS — BUY NOW OR MISS OUT";
        urgentBanner.hidden = false;
        urgentMessage.textContent =
            "LAST CHANCE! BUY MORE! SAVE MORE! ";
    } else if (stage === 4) {
        announcement.textContent =
            "EVERYTHING HAS A PRICE.";
        urgentBanner.hidden = false;
        urgentMessage.textContent =
            "BUY HAPPINESS. BUY LOVE. BUY YOURSELF. ";
    } else if (stage === 5) {
        announcement.textContent =
            "YOU ARE THE PRODUCT.";
        urgentBanner.hidden = false;
        urgentMessage.textContent =
            "CONSUME. CONSUME. CONSUME. CONSUME. ";
    }
    updateStorefront();
}

// The storefront's own content mutates too:
// discount badges inflate and product names decay.

const originalNames = [];
const originalCount = collectionCount ? collectionCount.textContent : "";

document.querySelectorAll(".product").forEach(function (card, index) {
    card.dataset.index = index;
    originalNames[index] = card.querySelector("h3").textContent;
});

function updateStorefront() {
    document.querySelectorAll(".discount").forEach(function (badge) {
        badge.textContent = discountLabels[stage];
    });

    document.querySelectorAll(".product").forEach(function (card) {
        const index = Number(card.dataset.index);
        const names = productNames[stage];
        card.querySelector("h3").textContent =
            names ? names[index] : originalNames[index];
    });

    if (collectionCount) {
        const total = document.querySelectorAll(".product").length;
        collectionCount.textContent = stage >= 4
            ? "THE BLACK FRIDAY EDIT / 01–" + String(total).padStart(2, "0")
            : originalCount;
    }
}

// Mass production: the product grid keeps duplicating itself.

function multiplyProducts() {
    const products = document.querySelectorAll(".product");
    const sources = Array.from(products)
        .filter(function (card) {
            return !card.classList.contains("clone");
        });
    if (sources.length === 0) {
        return;
    }
    const toAdd = stage === 4 ? 1 : 3;
    for (let i = 0; i < toAdd; i++) {
        if (productGrid.children.length >= MAX_PRODUCTS) {
            return;
        }
        const clone = randomFrom(sources).cloneNode(true);
        clone.classList.add("clone");
        // Reset any "ADDED" feedback copied from the original button.
        clone.querySelectorAll(".add-to-bag").forEach(function (button) {
            button.textContent = button.dataset.label || "ADD TO BAG";
        });
        productGrid.appendChild(clone);
    }
}

// ========================================
// 13. ADVERTISING SATURATION
// ========================================

const chaosMessages = [
    "BUY NOW",
    "MORE",
    "SALE",
    "99% OFF",
    "CONSUME",
    "YOU NEED THIS",
    "EVERYTHING MUST GO",
    "NOTHING LEFT",
    "BUY YOURSELF",
    "NEVER ENOUGH",
    "WANT",
    "SOLD",
    "NO REFUNDS",
    "ADD TO BAG",
    "YOURS",
    "-100%"
];

function createChaos() {
    chaosOverlay.hidden = false;
    for (let i = 0; i < 5; i++) {
        // Limit decorative messages.
        if (chaosContent.children.length >= MAX_CHAOS) {
            chaosContent.firstElementChild.remove();
        }

        // Create a new promotional message.
        const message = document.createElement("span");
        message.textContent = randomFrom(chaosMessages);
        message.classList.add("chaos-message");

        // Randomise position, size and rotation.
        message.style.left = Math.random() * 80 + "%";
        message.style.top = Math.random() * 90 + "%";
        message.style.fontSize =
            Math.random() * 60 + 20 + "px";
        message.style.transform =
            "rotate(" + (Math.random() * 40 - 20) + "deg)";

        // Add message to the overlay (it counts as an advertisement).
        chaosContent.appendChild(message);
        adsGenerated++;
    }
}

// ========================================
// 14. Register User Interactions
// ========================================

const interactionSounds = { 2: "pop", 3: "pop", 4: "buzz", 5: "alarm" };
function registerInteraction() {
    if (experienceEnded) {
        return;
    }

    // Start the clock on the very first interaction.
    if (startTime === null) {
        startTime = Date.now();
    }

    // Increase interaction count.
    clickCount++;

    // Update narrative and appearance.
    const previousStage = stage;
    updateStage();
    const stageChanged = stage !== previousStage;
    if (stage >= 4) {
        multiplyProducts();
    }
    updateInterface();
    // A new stage begins with a visible jolt and a sound.
    if (stageChanged) {
        document.body.classList.add("stage-shift");
        setTimeout(function () {
            document.body.classList.remove("stage-shift");
        }, 600);
        playSound("shift");
    }
    // Generate advertisements.
    for (let i = 0; i < POPUPS_PER_INTERACTION[stage]; i++) {
        createPopup();
    }

    // The stage's "event" advertisement goes on top of everything else.
    if (stageChanged && featureAds[stage]) {
        createPopup(featureAds[stage]);
    }

    // Introduce additional visual chaos.
    if (stage === 5) {
        stage5Interactions++;
        createChaos();

        // Every few interactions, offer the quiet way out on top of
        // everything else (replacing any earlier offer).
        if (stage5Interactions % ENOUGH_EVERY === 0) {
            document.querySelectorAll(".popup-enough").forEach(
                function (old) {
                    old.remove();
                }
            );
            createPopup(enoughAd);
        }
    }

    // One sound per interaction (not per pop-up).
    playSound(interactionSounds[stage]);

    // Development console.
    if (DEBUG) {
        console.log("Interactions:", clickCount);
        console.log("Stage:", stage);
        console.log("Advertisements:", adsGenerated);
        console.log("Total spent:", totalSpent);
    }
}

// ========================================
// 15. Track Last Click
// ========================================
// The experience only ends when the user chooses it by pressing "I HAVE ENOUGH".

document.addEventListener("click", function (event) {
    if (event.clientX || event.clientY) {
        lastClick = { x: event.clientX, y: event.clientY };
    }
}, true);

// ========================================
// 16. Final Scene
// ========================================

function addReceiptLine(container, name, price) {
    const row = document.createElement("div");
    row.classList.add("receipt-row");
    const label = document.createElement("span");
    const value = document.createElement("span");
    label.textContent = name.toUpperCase();

  if (price === null) {
        value.textContent = "";
    } else if (typeof price === "string") {
        value.textContent = price;
    } else {
        value.textContent = "$" + price.toFixed(2);
    }    row.appendChild(label);

    row.appendChild(value);
    container.appendChild(row);
}


function buildReceiptLines() {
    const container = document.getElementById("receipt-lines");
    if (!container) {
        return;
    }
    container.innerHTML = "";

    // ========================================
    // ACTUAL MERCHANDISE
    // ========================================
    addReceiptLine(container, "MERCHANDISE", null);
    const groupedItems = [];
    purchasedItems.forEach(function (item) {
        const existing = groupedItems.find(function (product) {
            return product.name === item.name;
        });
        if (existing) {
            existing.quantity++;
            existing.total += item.price;
        } else {
            groupedItems.push({
                name: item.name,
                quantity: 1,
                total: item.price
            });
        }
    });

    // Display actual purchases.
    if (groupedItems.length === 0) {
        addReceiptLine(container, "NOTHING PURCHASED", null);
    } else {
        groupedItems.forEach(function (item) {
            const name = item.quantity > 1
                ? item.name + " × " + item.quantity
                : item.name;
            addReceiptLine(container, name, item.total);
        });
    }

    // ========================================
    // SYMBOLIC COSTS
    // ========================================
    if (symbolicItems.length > 0) {
        container.appendChild(document.createElement("hr"));
        addReceiptLine(container, "THE HIDDEN COSTS", null);
        const groupedSymbols = [];
        symbolicItems.forEach(function (item) {
            const existing = groupedSymbols.find(function (symbol) {
                return symbol.name === item.name;
            });
            if (existing) {
                existing.quantity++;
            } else {
                groupedSymbols.push({
                    name: item.name,
                    price: item.price,
                    quantity: 1
                });
            }
        });

        groupedSymbols.forEach(function (item) {
            const name = item.quantity > 1
                ? item.name + " × " + item.quantity
                : item.name;
            addReceiptLine(container, name, item.price);
        });
    }
}

function endExperience() {
    experienceEnded = true;
    stage = 6;
    clearInterval(timerTicker);

    // Calculate elapsed time.
    const elapsedTime = startTime === null
        ? 0
        : Math.floor((Date.now() - startTime) / 1000);

    // Populate the receipt.
    buildReceiptLines();
    setText("receipt-items", itemsPurchased);
    setText("receipt-spent", "$" + totalSpent.toFixed(2));
    setText("receipt-ads", adsGenerated);
    setText("receipt-closed", adsClosed);
    setText("receipt-accidental", accidentalPurchases);
    setText("receipt-time", formatTime(elapsedTime));

    // Remove the advertisements.
    popupContainer.innerHTML = "";
    chaosContent.innerHTML = "";
    urgentBanner.hidden = true;
    chaosOverlay.hidden = true;

    // Hide the original storefront.
    storefront.hidden = true;

    // Reveal the final receipt.
    document.body.classList.remove("stage-shift");

    setBodyStage(6);
    ending.hidden = false;
    window.scrollTo(0, 0);

    // The receipt "prints" one line at a time.
    const lines = document.querySelectorAll(
        "#receipt .receipt-header > *, " +
        "#receipt .receipt-row, " +
        "#receipt .receipt-total, " +
        "#receipt .receipt-message > *, " +
        "#receipt hr"
    );

    lines.forEach(function (line, index) {
        line.classList.add("print-line");
        line.style.animationDelay = (0.8 + index * 0.1) + "s";
    });
}

// ========================================
// 17. Storefront Listeners
// ========================================

// Brief confirmation on the button that was pressed.
function flashButton(button, text) {
    if (!button.dataset.label) {
        button.dataset.label = button.textContent.trim();
    }

    button.textContent = text;
    clearTimeout(button.flashTimer);
    button.flashTimer = setTimeout(function () {
        button.textContent = button.dataset.label;
    }, 1200);
}

// One delegated listener handles every .shop-trigger,
// including product cards that are cloned later.
document.addEventListener("click", function (event) {
    const button = event.target.closest(".shop-trigger");
    if (!button || experienceEnded) {
        return;
    }

    // Record simulated product purchases.
    if (button.classList.contains("add-to-bag")) {
        addPurchase(
            button.dataset.product,
            Number(button.dataset.price)
        );
        flashButton(button, "ADDED ✓");
        playSound("chime");
    }

    // Navigate to the product collection.
    if (
        button.id === "shop-button" ||
        button.id === "explore-button"
    ) {
        document.getElementById("collection")
            .scrollIntoView({
                behavior: "smooth"
            });
    }

    // Navigate to the brand statement.
    if (button.id === "about-button") {
        document.getElementById("about")
            .scrollIntoView({
                behavior: "smooth"
            });
    }
    // Advance the narrative.
    registerInteraction();
});

// Restart the experience.
restartButton.addEventListener("click", function () {
    window.location.reload();
});

// Keep the logo from resetting the narrative.
document.getElementById("logo")
    .addEventListener("click", function (event) {
        event.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
        registerInteraction();
    });

// ========================================
// 18. Responsive Ad Positioning
// ========================================

window.addEventListener("resize", function () {
    const popups = document.querySelectorAll(".popup");
    popups.forEach(function (popup) {
        const maxX = Math.max(
            0,
            window.innerWidth - popup.offsetWidth
        );
        const maxY = Math.max(
            0,
            window.innerHeight - popup.offsetHeight
        );
        const currentX = parseFloat(popup.style.left) || 0;
        const currentY = parseFloat(popup.style.top) || 0;
        popup.style.left =
            Math.max(0, Math.min(currentX, maxX)) + "px";
        popup.style.top =
            Math.max(0, Math.min(currentY, maxY)) + "px";
    });
});

// ========================================
// 19. Initialization
// ========================================

updateStage();
updateInterface();
if (DEBUG) {
    console.log("NEED \\ WANT initialised.");
}
