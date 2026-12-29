# VAYCHESS
A wood-and-gold chess game by **VAYNEX**. *Speed beyond limits.*

## Features
- Play a Stockfish bot at four levels (Beginner to Expert), or a friend on the same device
- Time controls, legal-move hints, promotion, resign, draw offers, PGN export
- 50 puzzles and ten lessons
- Local accounts, match history and statistics
- Sound, music and animation settings

## Technologies
HTML, CSS, JavaScript, chess.js, Stockfish.js 10.0.2 (Web Worker), Web Crypto (PBKDF2), Google Fonts.

## Project structure
| File | Purpose |
|---|---|
| index.html | Entry page and piece artwork |
| style.css | Styling |
| chess-rules.js | Chess rules (chess.js) |
| game.js | Screens, board and bot |
| accounts.js | Local accounts and privacy |
| puzzles.js | Puzzles and lessons |
| vercel.json | Security headers |
| .gitignore | Keeps secrets and junk out of Git |

## Install and run
Clone or download the repository, keep the files together and open `index.html`. No build step. The bot and font need internet access.

## Deploy on Vercel
1. Import the GitHub repository in Vercel.
2. Framework preset: **Other**. No build command; output directory is the repository root.
3. No environment variables are needed. Deploy.

## Privacy
Data stays in your browser. Local accounts are not server-grade security.

## Security
The game needs no API keys. Never put keys, tokens or passwords in these files. If one is ever committed, revoke it first, then remove it from Git history. Report vulnerabilities privately through the repository's Security tab.

## Credits and third-party licences

### chess.js
Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice,
   this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.

### Chess piece artwork
cm-chessboard standard set (https://shaack.com/projekte/cm-chessboard/), after Cburnett, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/), recoloured.

### Stockfish.js 10.0.2
GNU GPL v3. Loaded from jsDelivr at run time. Source: https://github.com/nmrugg/stockfish.js

### Cinzel font
SIL Open Font License, served by Google Fonts.
