PCB Binary Morse Decoder App

A web page designed to resemble a gold on black PCB that includes an interactive binary Morse code decision tree. Users can then touch or click to ‘type’ Morse, and the decision tree will visually identify a users current route. Also there is audio simulated telegraph sound output.

Live demo: https://abheezz.github.io/pcb-morse-decoder/

Features
Interactive Binary Decision Tree (SVG). All . and - decision branches are shown and highlighted from the root antenna through to the relevant character.
Pointer keyer. Calculates the length of a ‘touch’ or ‘click’ (dot < 220ms, dash >= 220ms). A letter is then auto added following a 650ms inactivity period. Desktop Spacebar functionality is also supported.
Web Audio API. Outputs 650Hz sine wave tones in-browser, without the need for external audio files.
Mobile optimised interface. Includes; touch-to-space, touch-and-hold (for 220ms) to backspace (with haptic response) and single touch to clear. Page is designed to utilise the full screen (100dvh).

Tech used HTML5, CSS3 (including 100dvh flex box page design and bespoke SVGs) Vanilla JavaScript (for SVG DOM creation, Pointer Events and Web Audio API)
