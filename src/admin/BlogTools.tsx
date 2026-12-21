const formats = [
  ["Intertitre", "## ", "Titre", ""],
  ["Lien", "[", "Texte du lien", "](/blog/adresse-article)"],
  ["Citation", "> ", "Citation", ""],
  ["Image", "![", "Description de l’image", "](URL-de-la-photo)\nLégende et crédit"],
  ["Carrousel", "", ":::galerie\n![Description 1](/image-1.jpg)\nLégende 1\n---\n![Description 2](/image-2.jpg)\nLégende 2\n:::", ""],
  ["Tableau", "", "| Colonne 1 | Colonne 2 |\n| Valeur | Valeur |\n| Valeur | Valeur |", ""],
];

export function BlogTools({ id, change }: { id: string; change: (text: string) => void }) {
  function insert([label, prefix, sample, suffix]: string[]) {
    const input = document.getElementById(id);
    if (!(input instanceof HTMLTextAreaElement)) return;
    const { selectionStart:start, selectionEnd:end, value } = input;
    const before = value.slice(0,start);
    const after = value.slice(end);
    const space = label === "Lien" ? "" : "\n\n";
    const left = before + (before ? space : "") + prefix;
    const content = label === "Tableau" || label === "Carrousel" ? sample : value.slice(start,end) || sample;
    change(left + content + suffix + (after ? space : "") + after);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(left.length, left.length + content.length);
    });
  }
  return <div className="flex flex-wrap gap-1">
    {formats.map(format => <button key={format[0]} type="button" aria-controls={id}
      className="rounded border border-border-subtle px-2 py-1 text-xs hover:text-text-accent"
      onClick={() => insert(format)}>{format[0]}</button>)}
    <small>Remplacez les adresses proposées. Dans un carrousel, séparez les images par une ligne de trois tirets, sans ligne vide. Pour le tableau, séparez les cellules par | et ajoutez une ligne par entrée.</small>
  </div>;
}
