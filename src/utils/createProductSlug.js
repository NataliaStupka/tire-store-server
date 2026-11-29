const translitMap = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ye",
  ж: "zh", з: "z", и: "y", і: "i", ї: "yi", й: "y", к: "k", л: "l",
  м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
  ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ь: "",
  ю: "yu", я: "ya", "'": "", "’": "",
};

export const createProductSlug = (tire) => {
  const isRim = tire.category === 'rims' || tire.title === 'rims';
  const typeWord = isRim ? 'dysk' : 'shyna';
  const formattedSize = isRim && tire.size ? `r${tire.size}` : tire.size || '';

const baseString = isRim 
? `${typeWord} ${tire.producer || ""} ${formattedSize} ${tire.diskModel || ""}`
 : `${typeWord} ${tire.producer || ""} ${tire.modelTire || ""} ${formattedSize}`;  
  
  const rawText = baseString
    .toLowerCase()
    .split('')
    .map((char) => translitMap[char] ?? char)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return rawText ? `${rawText}-${tire._id}` : `${tire._id}`;
};