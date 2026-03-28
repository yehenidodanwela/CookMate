const recipeImages = { "Apple_Slices_with_Almond_Butter": "mock_req" };
const lowerCaseMap = {};
Object.keys(recipeImages).forEach(key => {
  lowerCaseMap[key.toLowerCase()] = recipeImages[key];
});

const getRecipeImage = (recipeName) => {
  if (!recipeName) return "fallback";
  
  recipeName = recipeName.toLowerCase();

  if (lowerCaseMap[recipeName]) return lowerCaseMap[recipeName] + " - 1";

  const noSpaces = recipeName.replace(/\s+/g, '');
  if (lowerCaseMap[noSpaces]) return lowerCaseMap[noSpaces] + " - 2";

  const underscores = recipeName.replace(/\s+/g, '_');
  if (lowerCaseMap[underscores]) return lowerCaseMap[underscores] + " - 3";

  const alphanumericOnly = recipeName.replace(/[^a-z0-9]/g, '');
  const keys = Object.keys(lowerCaseMap);
  for (let i = 0; i < keys.length; i++) {
    const keyAlphaOnly = keys[i].replace(/[^a-z0-9]/g, '');
    if (keyAlphaOnly === alphanumericOnly) {
      return lowerCaseMap[keys[i]] + " - 4";
    }
  }
  return "fallback - end";
};

console.log(getRecipeImage("Apple Slices with Almond Butter"));
console.log(getRecipeImage("Apple-Slices with Almond Butter!"));
console.log(getRecipeImage("something else"));
