const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");

function loadSkills() {
  const skillsDir = path.join(__dirname, "../skills");

  if (!fs.existsSync(skillsDir)) {
    console.log("No skills directory found.");
    return [];
  }

  const files = fs.readdirSync(skillsDir);

  return files
    .filter(file => file.endsWith(".skill.md"))
    .map(file => {
      const filePath = path.join(skillsDir, file);
      const content = fs.readFileSync(filePath, "utf-8");
      const parsed = matter(content);

      return {
        name: parsed.data.name,
        description: parsed.data.description,
        instructions: parsed.content,
        file: file
      };
    });
}

module.exports = { loadSkills };
