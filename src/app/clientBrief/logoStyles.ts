type LogoStyle = {
  id: string;
  name: string;
  description: string;
  examples: string;
  image: string;
};

export const logoStyles: LogoStyle[] = [
  {
    id: "Logotype / wordmark",
    name: "Logotype",
    description: "Le nom devient le signe principal.",
    examples: "Google, Coca-Cola, Disney, Canon",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
  },
  {
    id: "Marque picturale",
    name: "Marque picturale",
    description: "Une icône reconnaissable porte la marque.",
    examples: "Apple, Shell, Dropbox",
    image: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg",
  },
  {
    id: "Logo abstrait",
    name: "Logo abstrait",
    description: "Une forme propriétaire, moins littérale.",
    examples: "Nike, Pepsi, Spotify",
    image: "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg",
  },
  {
    id: "Lettrine",
    name: "Lettrine",
    description: "Des initiales simples structurent l'identité.",
    examples: "NASA, H&M, BBC",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/24/LEGO_logo.svg",
  },
  {
    id: "Lettre unique",
    name: "Lettre unique",
    description: "Une seule lettre devient un signe fort.",
    examples: "Netflix, Tesla, WordPress",
    image: "https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg",
  },
  {
    id: "Monogramme",
    name: "Monogramme",
    description: "Des lettres entrelacées donnent une perception plus premium.",
    examples: "Louis Vuitton, Chanel, YSL",
    image: "",
  },
  {
    id: "Mascotte",
    name: "Mascotte",
    description: "Un personnage incarne l'univers de marque.",
    examples: "KFC, Michelin, Reddit",
    image: "https://upload.wikimedia.org/wikipedia/en/5/57/KFC_logo-image.svg",
  },
  {
    id: "Marque combinée",
    name: "Marque combinée",
    description: "Nom et symbole fonctionnent ensemble.",
    examples: "Lacoste, Amazon, NBA, NBC",
    image: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
  },
  {
    id: "Emblème",
    name: "Emblème",
    description: "Texte et symbole sont intégrés dans une forme.",
    examples: "Starbucks, Harley-Davidson, NFL",
    image: "https://upload.wikimedia.org/wikipedia/en/d/d3/Starbucks_Corporation_Logo_2011.svg",
  },
];
