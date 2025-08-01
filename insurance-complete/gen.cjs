const fs = require("fs");
const path = require("path");

function getStructure(dir) {
  const stats = fs.statSync(dir);
  const info = {
    path: dir,
    name: path.basename(dir),
  };

  if (stats.isDirectory()) {
    info.type = "directory";
    info.children = fs.readdirSync(dir)
      .filter(name => !["node_modules", ".git"].includes(name)) // ignore folders
      .map(child => getStructure(path.join(dir, child)));
  } else {
    info.type = "file";
  }

  return info;
}

const output = getStructure(".");
fs.writeFileSync("structure.json", JSON.stringify(output, null, 2));
console.log("✅ Folder structure saved to structure.json");

