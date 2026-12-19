// Spielstand als Datei sichern und wieder einlesen (nur im Browser, ohne Server, ohne fremde Dienste).
export function dateiSpeichern(inhalt, dateiname) {
  try {
    const url = URL.createObjectURL(new Blob([inhalt], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = dateiname; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  } catch { return false; }
}

// Öffnet die Dateiauswahl und liefert den Text der gewählten Datei (oder null bei Abbruch/Fehler).
export function dateiLaden(maxZeichen) {
  return new Promise(fertig => {
    const feld = document.createElement('input');
    feld.type = 'file'; feld.accept = '.json,application/json'; feld.style.display = 'none';
    document.body.appendChild(feld);
    feld.addEventListener('change', () => {
      const f = feld.files && feld.files[0]; feld.remove();
      if (!f || f.size > maxZeichen * 4) return fertig(null);
      const leser = new FileReader();
      leser.addEventListener('load', () => fertig(typeof leser.result === 'string' ? leser.result : null));
      leser.addEventListener('error', () => fertig(null));
      leser.readAsText(f);
    });
    feld.click();
  });
}
