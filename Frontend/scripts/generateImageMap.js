const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '../src/assets/images/Recipies');
const outputFile = path.join(__dirname, '../src/utils/imageMap.ts');

if (!fs.existsSync(imagesDir)) {
  console.error('[GenerateImageMap] Images directory not found:', imagesDir);
  process.exit(1);
}

const files = fs.readdirSync(imagesDir);

let output = `import { ImageSourcePropType } from 'react-native';\n\n`;
output += `export const recipeImages: Record<string, ImageSourcePropType> = {\n`;

let addedCount = 0;

files.forEach((file) => {
  if (file.match(/\.(jpg|jpeg|png|webp|avif)$/i)) {
    const ext = path.extname(file);
    const basename = path.basename(file, ext);
    
    // Use the exact filename without extension as the key
    output += `  "${basename}": require("../assets/images/Recipies/${file}"),\n`;
    addedCount++;
  }
});

output += `};\n\n`;

output += `
// Create a lowercased map for case-insensitive matching
const lowerCaseMap: Record<string, ImageSourcePropType> = {};
Object.keys(recipeImages).forEach(key => {
  lowerCaseMap[key.toLowerCase()] = recipeImages[key];
});

export const getRecipeImage = (recipeName: string): ImageSourcePropType => {
  if (!recipeName) return { uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' };
  
  const originalName = recipeName;
  recipeName = recipeName.toLowerCase();

  // 1. Exact match (lowercased)
  if (lowerCaseMap[recipeName]) return lowerCaseMap[recipeName];

  // 2. Remove all spaces
  const noSpaces = recipeName.replace(/\\s+/g, '');
  if (lowerCaseMap[noSpaces]) return lowerCaseMap[noSpaces];

  // 3. Replace spaces with underscores
  const underscores = recipeName.replace(/\\s+/g, '_');
  if (lowerCaseMap[underscores]) return lowerCaseMap[underscores];

  // 4. Most resilient fallback: remove all non-alphanumeric characters
  const alphanumericOnly = recipeName.replace(/[^a-z0-9]/g, '');
  const keys = Object.keys(lowerCaseMap);
  for (let i = 0; i < keys.length; i++) {
    const keyAlphaOnly = keys[i].replace(/[^a-z0-9]/g, '');
    if (keyAlphaOnly === alphanumericOnly) {
      return lowerCaseMap[keys[i]];
    }
  }

  // 5. Keyword overlap matching (best effort for dynamic titles)
  const words = recipeName.toLowerCase().split(/[^a-z0-9]+/);
  let bestMatchKey = '';
  let maxOverlap = 0;

  for (let i = 0; i < keys.length; i++) {
    const keyWords = keys[i].toLowerCase().split(/[^a-z0-9]+/);
    let overlap = 0;
    for (const word of words) {
      if (word.length > 2 && keyWords.includes(word)) {
        overlap++;
      }
    }
    if (overlap > maxOverlap) {
      maxOverlap = overlap;
      bestMatchKey = keys[i];
    }
  }

  if (bestMatchKey) {
    return lowerCaseMap[bestMatchKey];
  }

  // Fallback if not found
  return { uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' };
};
`;

fs.writeFileSync(outputFile, output);
console.log(`[GenerateImageMap] Successfully generated ${outputFile} with ${addedCount} images.`);
