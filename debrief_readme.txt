debrief protocol — pointer file
===============================
debrief.md ......... active project memory. Hard cap 30720 bytes.
                     Four fixed sections in order: System Overview & Data
                     Flow; Architectural Decisions & Origin; Rejected
                     Alternatives (Do Not Repeat); Fragile Areas & Next
                     Handoff. Locations use filename.ext -> symbol() anchors,
                     never line numbers. It is the single source of truth
                     for user-facing behavior.
debrief_archive.md . append-only home for retired dumps. Never edit a
                     retired dump.
Code hygiene ......: source files (.js/.ts/.css) keep pure code only. The
                     sole permitted comment is one single-line note of 10
                     words or fewer documenting a critical runtime, browser,
                     or security workaround.
