// =========================================================
// 1. Paradigma Funcțională (FP) - Transformări Pure
// =========================================================

/**
 * Functie Pura
 * @param {string} hex
 * @returns {{r: number, g: number, b: number}}
 */
function hexToRGB(hex) {
    const r = parseInt(hex.substring(1, 3), 16);
    const g = parseInt(hex.substring(3, 5), 16);
    const b = parseInt(hex.substring(5, 7), 16);
    return { r, g, b };
}

/**
 * Functie Pura: Convertește RGB la HEX.
 * @param {{r: number, g: number, b: number}} rgb
 * @returns {string}
 */
function rgbToHex(rgb) {
    const componentToHex = (c) => {
        const hex = c.toString(16);
        return hex.length == 1 ? "0" + hex : hex;
    };
    // Atenție la compoziția cu componenteToHex pentru a asigura formatul corect
    return "#" + componentToHex(rgb.r) + componentToHex(rgb.g) + componentToHex(rgb.b);
}

/**
 * Functie Pura: Calculează luminozitatea (Luminance).
 * Formula standard ITU-R BT.709.
 * @param {{r: number, g: number, b: number}} rgb
 * @returns {number}
 */
function calculeazăLuminozitate(rgb) {
    return (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b);
}

/**
 * Functie Pura: Generează culori analogice.
 * @param {string} hexBase
 * @param {number} numărCulori
 * @returns {string[]}
 */
function genereazăAnalogice(hexBase, numărCulori = 5) {
    let rgb = hexToRGB(hexBase);
    const culori = [hexBase.toUpperCase()];

    // Logică de transformare a datelor bazată pe ajustări simple
    for (let i = 1; i < numărCulori; i++) {
        // Asigură că valorile R, G, B rămân între 0 și 255
        const r = Math.min(255, Math.max(0, rgb.r + (i % 2 === 0 ? 30 : -10)));
        const g = Math.min(255, Math.max(0, rgb.g + (i % 3 === 0 ? -20 : 15)));
        const b = Math.min(255, Math.max(0, rgb.b + (i % 4 === 0 ? 25 : -5)));
        culori.push(rgbToHex({ r, g, b }).toUpperCase());
    }
    return culori; // Imutabilitate: returnează un array nou
}

// =========================================================
// 2. Programare Orientată pe Obiecte (OOP) - Stare & Comportament
// =========================================================

/**
 * Clasa Culoare: Modelează o singură culoare cu proprietăți și metode.
 */
class Culoare {
    #valoareHex; // Encapsulare (Proprietate privată)

    constructor(hex) {
        this.setHex(hex);
        // Calculează luminozitatea la inițializare
        this.luminozitate = this.calculeazăLuminozitate();
    }

    // Metodă OOP pentru a seta valoarea cu validare
    setHex(hex) {
        if (!/^#[0-9A-F]{6}$/i.test(hex)) {
            throw new Error("Format HEX invalid: " + hex);
        }
        this.#valoareHex = hex.toUpperCase();
    }

    // Metodă OOP (getter)
    getHex() {
        return this.#valoareHex;
    }

    // Metodă OOP care folosește FP pentru a obține o valoare derivată
    calculeazăLuminozitate() {
        const rgb = hexToRGB(this.#valoareHex); // Folosește FP
        return calculeazăLuminozitate(rgb); // Folosește FP
    }
}

/**
 * Clasa Paleta: Gestionează colecția de obiecte Culoare (Agregare).
 */
class Paleta {
    constructor(titlu = "Paletă Generată") {
        this.titlu = titlu;
        this.culori = []; // Stare internă (Agregare)
    }

    // Comportament: Modifică starea internă
    adaugăCuloare(hex) {
        try {
            const nouăCuloare = new Culoare(hex);
            this.culori.push(nouăCuloare);
        } catch (e) {
            console.error("Eroare la adăugarea culorii:", e.message);
        }
    }

    // Comportament: Combinație OOP și FP
    genereazăPaletaAnalogică(hexBază, numărCulori = 5) {
        // 1. FP: Obține lista de hex-uri noi
        const hexuriNoi = genereazăAnalogice(hexBază, numărCulori);

        // 2. OOP: Curăță și populează starea internă cu obiecte noi
        this.culori = [];
        hexuriNoi.forEach(hex => this.adaugăCuloare(hex));
    }

    // Comportament: Modifică ordinea elementelor (schimbă starea)
    sorteazăDupăLuminozitate() {
        // Sortează obiectele Culoare după luminozitate
        this.culori.sort((a, b) => a.luminozitate - b.luminozitate);
    }
}

// =========================================================
// 3. Interfața și Logica Principală (DOM Manipulation)
// =========================================================

const paletaMea = new Paleta("Paleta Curentă");
const display = document.getElementById('palette-display');
const colorInput = document.getElementById('colorInput');

/**
 * Afișează paleta curentă în DOM.
 */
function renderPalette() {
    display.innerHTML = ''; // Golește afișajul
    paletaMea.culori.forEach(culoare => {
        const block = document.createElement('div');
        block.className = 'color-block';
        // Folosește metoda OOP 'getHex()'
        block.style.backgroundColor = culoare.getHex();
        block.innerHTML = `<span>${culoare.getHex()}</span>`;
        display.appendChild(block);
    });
}

/**
 * Funcția apelată la click pe butonul "Generează".
 */
function generateAndDisplayPalette() {
    const baseHex = colorInput.value.trim();

    if (!/^#[0-9A-F]{6}$/i.test(baseHex)) {
        alert('Introduceți un cod HEX valid (ex: #1A73E8).');
        return;
    }

    // OOP: Folosește metoda pentru a genera și popula paleta internă
    paletaMea.genereazăPaletaAnalogică(baseHex, 5);

    // UI: Afișează rezultatul
    renderPalette();
}

/**
 * Funcția apelată la click pe butonul "Sortează".
 */
function sortPalette() {
    if (paletaMea.culori.length > 0) {
        // OOP: Sortează lista internă (modifică starea obiectului Paleta)
        paletaMea.sorteazăDupăLuminozitate();
        // UI: Re-afișează
        renderPalette();
    } else {
        alert('Generați o paletă mai întâi!');
    }
}

// Generăm o paletă inițială la încărcarea paginii
window.onload = generateAndDisplayPalette;