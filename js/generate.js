const fs = require("fs");
const path = require("path");

const folder = "./images/personnages";

const files = fs.readdirSync(folder);

const characters = files

    .filter(file =>
        /\.(png|jpg|jpeg|webp)$/i.test(file)
    )

    .map(file => {

        const name = path.parse(file).name
            .replace(/[-_]/g, " ")
            .replace(/\b\w/g, letter =>
                letter.toUpperCase()
            );

        return {
            name: name,
            image: "images/personnages/" + file,
            color: "#26345b",
            symbol: "忍"
        };
    });

const code =
    "const defaultCharacters = " +
    JSON.stringify(characters, null, 4) +
    ";";

fs.writeFileSync("characters.js", code);

console.log(
    characters.length + " personnages générés !"
);