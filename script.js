
"use strict";

// ==========================================
// 1. GLOBAL SETTINGS
// ==========================================

let currentAlgorithm = "caesar";

const algorithmData = {
    caesar: {
        title: "Caesar Cipher",
        description: "التشفير باستخدام الإزاحة.",
        info: "تقوم خوارزمية Caesar باستبدال كل حرف بحرف آخر يبعد عنه بعدد محدد من المواقع في الأبجدية الإنجليزية."
    },

    affine: {
        title: "Affine Cipher",
        description: "التشفير باستخدام دالة رياضية خطية.",
        info: "تعتمد Affine على المعادلة E(x) = (a × x + b) mod 26. يجب أن يكون المفتاح A أولياً نسبياً مع 26."
    },

    hill: {
        title: "Hill Cipher",
        description: "التشفير باستخدام المصفوفات الرياضية.",
        info: "تستخدم Hill Cipher مصفوفة 2×2 لضرب أزواج الحروف، ثم تحسب النتيجة بترديد 26."
    },

    hillAffine: {
        title: "Hill & Affine",
        description: "دمج خوارزميتي Hill و Affine.",
        info: "يتم تشفير النص أولاً باستخدام Hill ثم باستخدام Affine. عند فك التشفير نعكس ترتيب العمليتين."
    },

    vigenere: {
        title: "Vigenere Cipher",
        description: "التشفير باستخدام كلمة مفتاحية.",
        info: "تعتمد Vigenere على كلمة مفتاحية لتحديد مقدار إزاحة كل حرف من النص الأصلي."
    }
};


// ==========================================
// 2. SELECT ALGORITHM
// ==========================================

function selectAlgorithm(algorithm, button) {

    currentAlgorithm = algorithm;

    document.querySelectorAll(".algorithm").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    const data = algorithmData[algorithm];

    document.getElementById("algorithmTitle").textContent =
        data.title;

    document.getElementById("algorithmDescription").textContent =
        data.description;

    document.getElementById("algorithmInfo").textContent =
        data.info;

    const fields = [
        "caesarFields",
        "affineFields",
        "hillFields",
        "hillAffineFields",
        "vigenereFields"
    ];

    fields.forEach(id => {
        document.getElementById(id).classList.add("hidden");
    });

    document.getElementById(
        algorithm + "Fields"
    ).classList.remove("hidden");

    document.getElementById("result").value = "";

    document.getElementById("status").textContent = "Waiting...";
}


// ==========================================
// 3. MATHEMATICAL FUNCTIONS
// ==========================================

// Modulo operation
function mod(number, modulo = 26) {
    return ((number % modulo) + modulo) % modulo;
}


// Greatest Common Divisor
function gcd(a, b) {

    a = Math.abs(a);
    b = Math.abs(b);

    while (b !== 0) {
        let temp = b;
        b = a % b;
        a = temp;
    }

    return a;
}


// Multiplicative inverse
function modInverse(a, m = 26) {

    a = mod(a, m);

    for (let i = 1; i < m; i++) {

        if (mod(a * i, m) === 1) {
            return i;
        }
    }

    throw new Error(
        "لا يوجد معكوس ضربي لهذا المفتاح!"
    );
}


// Validate numeric key
function validateNumber(value, name) {

    if (value === "" || !Number.isInteger(Number(value))) {
        throw new Error(name + " يجب أن يكون عدداً صحيحاً.");
    }

    return Number(value);
}


// ==========================================
// 4. CAESAR CIPHER
// ==========================================

function caesarCipher(text, key, decrypt = false) {

    const shift = decrypt ? -key : key;

    return text.replace(/[a-z]/gi, char => {

        const base = char === char.toUpperCase()
            ? 65 : 97;

        const position = char.charCodeAt(0) - base;

        const newPosition = mod(position + shift);

        return String.fromCharCode(
            newPosition + base
        );
    });
}


// ==========================================
// 5. AFFINE CIPHER
// ==========================================

function affineCipher(text, a, b, decrypt = false) {

    if (gcd(a, 26) !== 1) {
        throw new Error(
            "المفتاح A يجب أن يكون أولياً نسبياً مع 26!"
        );
    }

    const inverse = modInverse(a);

    return text.replace(/[a-z]/gi, char => {

        const base = char === char.toUpperCase()
            ? 65 : 97;

        const x = char.charCodeAt(0) - base;

        let result;

        if (decrypt) {

            result = mod(
                inverse * (x - b)
            );

        } else {

            result = mod(
                a * x + b
            );
        }

        return String.fromCharCode(result + base);
    });
}


// ==========================================
// 6. HILL CIPHER
// ==========================================

// Get matrix
function getHillMatrix(prefix = "hill") {

    const a = validateNumber(
        document.getElementById(prefix + "A").value,
        "A"
    );

    const b = validateNumber(
        document.getElementById(prefix + "B").value,
        "B"
    );

    const c = validateNumber(
        document.getElementById(prefix + "C").value,
        "C"
    );

    const d = validateNumber(
        document.getElementById(prefix + "D").value,
        "D"
    );

    return [a, b, c, d];
}


// Hill Cipher calculation
function hillCipher(text, matrix, decrypt = false) {

    let [a, b, c, d] = matrix;

    // Calculate determinant
    const determinant = mod(a * d - b * c);

    // Check invertibility
    if (gcd(determinant, 26) !== 1) {

        throw new Error(
            "محدد المصفوفة يجب أن يكون أولياً نسبياً مع 26!"
        );
    }

    // Inverse matrix
    if (decrypt) {

        const inverseDet = modInverse(determinant);

        const oldA = a;
        const oldB = b;
        const oldC = c;
        const oldD = d;

        a = mod(oldD * inverseDet);
        b = mod(-oldB * inverseDet);
        c = mod(-oldC * inverseDet);
        d = mod(oldA * inverseDet);
    }

    // Hill operates on letters only
    let cleanText = text
        .replace(/[^a-z]/gi, "")
        .toUpperCase();

    if (cleanText.length === 0) {
        throw new Error("يرجى إدخال نص إنجليزي.");
    }

    // Padding
    if (cleanText.length % 2 !== 0) {
        cleanText += "X";
    }

    let result = "";

    // Process two letters at a time
    for (let i = 0; i < cleanText.length; i += 2) {

        const x = cleanText.charCodeAt(i) - 65;
        const y = cleanText.charCodeAt(i + 1) - 65;

        const first = mod(a * x + b * y);
        const second = mod(c * x + d * y);

        result += String.fromCharCode(first + 65);
        result += String.fromCharCode(second + 65);
    }

    return result;
}


// ==========================================
// 7. VIGENERE CIPHER
// ==========================================

function vigenereCipher(text, key, decrypt = false) {

    key = key.toUpperCase().replace(/[^A-Z]/g, "");

    if (key.length === 0) {

        throw new Error(
            "يرجى إدخال كلمة مفتاحية إنجليزية صحيحة!"
        );
    }

    let keyIndex = 0;

    return text.replace(/[a-z]/gi, char => {

        const base = char === char.toUpperCase()
            ? 65 : 97;

        const x = char.charCodeAt(0) - base;

        const shift =
            key.charCodeAt(keyIndex % key.length) - 65;

        keyIndex++;

        const result = decrypt
            ? mod(x - shift)
            : mod(x + shift);

        return String.fromCharCode(result + base);
    });
}


// ==========================================
// 8. HILL + AFFINE
// ==========================================

function hillAffineCipher(
    text,
    matrix,
    a,
    b,
    decrypt = false
) {

    if (decrypt) {

        // First reverse Affine
        const step1 = affineCipher(
            text,
            a,
            b,
            true
        );

        // Then reverse Hill
        return hillCipher(
            step1,
            matrix,
            true
        );

    } else {

        // First Hill
        const step1 = hillCipher(
            text,
            matrix,
            false
        );

        // Then Affine
        return affineCipher(
            step1,
            a,
            b,
            false
        );
    }
}


// ==========================================
// 9. MAIN ENCRYPTION / DECRYPTION
// ==========================================

function processCipher(operation) {

    try {

        const text =
            document.getElementById("inputText").value;

        if (!text.trim()) {
            throw new Error("يرجى إدخال النص أولاً!");
        }

        const decrypt = operation === "decrypt";

        let result = "";

        switch (currentAlgorithm) {

            // Caesar
            case "caesar": {

                const key = validateNumber(
                    document.getElementById("caesarKey").value,
                    "Shift"
                );

                result = caesarCipher(
                    text,
                    key,
                    decrypt
                );

                break;
            }


            // Affine
            case "affine": {

                const a = validateNumber(
                    document.getElementById("affineA").value,
                    "A"
                );

                const b = validateNumber(
                    document.getElementById("affineB").value,
                    "B"
                );

                result = affineCipher(
                    text,
                    a,
                    b,
                    decrypt
                );

                break;
            }


            // Hill
            case "hill": {

                const matrix = getHillMatrix("hill");

                result = hillCipher(
                    text,
                    matrix,
                    decrypt
                );

                break;
            }


            // Hill & Affine
            case "hillAffine": {

                const matrix = getHillMatrix("ha");

                const a = validateNumber(
                    document.getElementById("haAffineA").value,
                    "Affine A"
                );

                const b = validateNumber(
                    document.getElementById("haAffineB").value,
                    "Affine B"
                );

                result = hillAffineCipher(
                    text,
                    matrix,
                    a,
                    b,
                    decrypt
                );

                break;
            }


            // Vigenere
            case "vigenere": {

                const key =
                    document.getElementById("vigenereKey").value;

                result = vigenereCipher(
                    text,
                    key,
                    decrypt
                );

                break;
            }


            default:
                throw new Error("الخوارزمية غير معروفة!");
        }


        // Display result
        document.getElementById("result").value = result;

        document.getElementById("status").textContent =
            decrypt
                ? "Decryption Successful ✓"
                : "Encryption Successful ✓";

    } catch (error) {

        document.getElementById("status").textContent =
            "Error!";

        alert(error.message);
    }
}


// ==========================================
// 10. COPY RESULT
// ==========================================

async function copyResult() {

    const result =
        document.getElementById("result");

    if (!result.value) {
        alert("لا توجد نتيجة لنسخها!");
        return;
    }

    try {

        await navigator.clipboard.writeText(result.value);

        alert("تم نسخ النتيجة بنجاح!");

    } catch (error) {

        // Fallback
        result.select();

        const success = document.execCommand("copy");

        alert(
            success
                ? "تم نسخ النتيجة!"
                : "تعذر نسخ النتيجة!"
        );
    }
}


// ==========================================
// 11. CLEAR ALL
// ==========================================

function clearAll() {

    document.getElementById("inputText").value = "";

    document.getElementById("result").value = "";

    document.getElementById("status").textContent =
        "Waiting...";
}


// ==========================================
// 12. INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const firstButton =
        document.querySelector(".algorithm");

    selectAlgorithm("caesar", firstButton);

});
