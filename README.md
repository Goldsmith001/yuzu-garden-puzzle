# Norimaki Yuzuyu — Garden Puzzle v0.5.2

This version uses the complete AI-generated Garden Puzzle screen as its decorative background. The playable puzzle, live move/time counters, size buttons, gallery thumbnails and navigation are HTML controls layered over the matching areas of that artwork. The selected gallery picture is used only inside the playable puzzle board; the garden/character/interface artwork remains the page background. The baked-in sample picture and thumbnail artwork have been cleared from the board and gallery openings, so they no longer show through behind the live controls. Unused gallery positions are intentionally blank wooden slots.

## antiX Linux
1. Extract the ZIP.
2. Open this folder and run `start-game.sh`, or run `python3 start-game.py` in a terminal here.
3. Keep the terminal open while playing; press Ctrl+C to stop.

## Windows
Install Python 3 if needed, then double-click `start-game.bat` or run `py start-game.py`.

## GitHub Pages
Upload the contents of this folder to the repository root, then enable Settings → Pages → Deploy from a branch → `main` → `/ (root)`. The gallery uses `pictures.json` on static hosting. When adding images, put them in `pictures/` and add each filename to the `files` array in `pictures.json`.

The project is an unofficial fan-made puzzle and is not affiliated with Norimaki Yuzuyu.
