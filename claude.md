# WaifuPromptManager - Gestione Prompt e Immagini

## Panoramica

Applicazioni web standalone per la gestione, organizzazione e revisione di prompt e immagini per generazione AI.

## File e Versioni

| File/Cartella | Descrizione | Stato |
|---------------|-------------|-------|
| **PromptManagement/** | Versione piu avanzata e completa del Prompt Manager | Attivo |
| **waifu-manager-ultimate.html** | Manager standalone | Attivo |
| **image_organizer.html** | Photo Reviewer con rating e caption | Archiviato |
| **Prompt manager/** | Prima versione con Tailwind compilato | Archiviato |
| **Prompt manager 2/** | Versione semplificata con Tailwind CDN | Archiviato |

## Funzionalita Principali (image_organizer.html)

- Caricamento multiplo immagini (JPEG, PNG, GIF, WebP, HEIC, TIFF)
- Import file .txt con caption (una per riga)
- Abbinamento automatico alfabetico file - caption
- Sistema di rating (stelle 1-5)
- Metadata editing (nome, luogo, flag "usata")
- Filtri avanzati (rating, utilizzo, ricerca)
- Export in JSON e HTML preview
- Lightbox fullscreen
- Salvataggio automatico in LocalStorage
- File System Access API per progetti

## Stack Tecnico

- HTML/CSS/JS vanilla (file standalone)
- Tailwind CSS (CDN nelle versioni recenti)
- LocalStorage per persistenza
- File System Access API per gestione progetti
