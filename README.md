# Telangana Constable Study Desk
A local-first, installable study app for the 2026 SCT PC Civil and equivalent recruitment. This is content batch 1. See COVERAGE.md and progress.json for its boundaries.

## GitHub Pages
1. Extract the ZIP. Upload the extracted files to the root of your repository, keeping the data directory and placing index.html at the root.
2. Under Settings → Pages choose Deploy from a branch, select your branch and /(root), and save.
3. Visit the published HTTPS project URL. Wait for “Available offline”. On iPhone, use Safari → Share → Add to Home Screen. Open the installed copy online once and wait for the same message.
4. For local development, run python3 -m http.server 8000 in this directory and open http://localhost:8000. Opening index.html directly cannot load the datasets.

## Study and scoring
Use Learn for topic lessons, Quick Review for formula sheets and key facts, Practice to filter or revisit mistakes, and Mock tests for timed revision papers. The Light/Dark switch saves your theme with your study preferences. A learning response locks after selection. An exam response can be changed until submission. Time continues after closing the tab. Accuracy uses attempted questions as denominator. A blank answer earns zero. Practice scores use the configured deduction saved at the start of the session. Short revision papers provide practice scores only. Official PWT and FWE thresholds appear in Settings.

## Progress
Progress is saved in IndexedDB by device, browser and origin. Prefer one open tab. Export JSON before clearing site data, changing browsers or moving domains. Import replaces the current record after confirmation. Analytics exports CSV. All dependencies for studying are bundled. External sources and past-paper links require connectivity.

## Content updates
Edit data/concepts.json to add an original question. Copy an existing record and assign a new stable id. key is the zero-based index in options. Provide a specific source and a reason for the answer. For current affairs add date and updated in YYYY-MM-DD format and use subject “Current affairs”. Add optional te and whyTe for Telugu. Keep existing IDs and option order stable to preserve recorded attempts. For substantial corrections retire the old item in a future migration and explicitly migrate affected history.
Edit data/lessons.json to add reading sections with a heading and text, grouped by subject and topic. Edit data/review.json to update chapter formulas and Quick Review summaries. Add revision papers to data/papers.json with a title, unique question ids, stage and minutes. Changes to numerical generation require python3 build.py followed by python3 translate.py. These regenerate the numerical dataset. Run python3 validate.py and recheck the rendered results. Update the progress manifest, coverage report, and cache version in sw.js. Add new offline assets to the service worker list. Retain the IndexedDB name and version for content-only changes. Close previously open instances for a new service worker to activate.
