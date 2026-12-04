# Release checks
Tested with headless Chromium at 390 × 844, served from a project subdirectory. Passed checks for all eleven navigation destinations, data loading, timed selection, marking for review, navigation, refresh recovery, submission, skipped counts, study notes, chapter completion, offline navigation after caching, mobile viewport overflow on Learn, exporting a backup, resetting and restoring the backup. A second run tested timer expiry, zero-attempt submission, incorrect backup handling, empty bookmarks, planner task completion and a mixed correct/wrong/blank example scoring 0.8 with 50% accuracy.

Content validation checks stable unique IDs, distinct question text, exactly four distinct options, key range, required fields and valid paper references. Numerical generation checks answers with independent arithmetic expressions. These checks do not establish historical difficulty or independently certify every factual explanation or translation.

Unverified on hardware: Safari home-screen installation, OS storage eviction, visual layout on all device sizes. Deployment was tested under a local subdirectory. The ZIP has not been published to a live GitHub Pages repository.
