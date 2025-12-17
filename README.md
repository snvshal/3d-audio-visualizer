# 3D Audio Visualizer

An interactive 3D audio visualizer built with **Three.js** and the **Web Audio API**. It creates a retro synth-wave landscape that reacts to audio frequencies in real-time.


## Features

- **Real-time Audio Analysis**: Uses the Web Audio API to analyze frequency data.
- **Microphone Support**: Visualize ambient sound or your voice.
- **Demo Track**: Includes a loopable demo track for instant testing.
- **Reactive 3D Environment**:
    - **Terrain**: A wireframe grid that ripples and displaces based on audio amplitude.
    - **Floating Shapes**: Geometric primitives that scale and rotate to the beat.
- **Synth-wave Aesthetic**: Neon colors, fog, and glow effects.

## Tech Stack

- **Vite**: Build tool and development server.
- **Three.js**: 3D rendering engine.
- **Vanilla JavaScript**: Core logic.

## Getting Started

### Prerequisites

- Node.js (v14+ recommended)
- npm (installed with Node.js)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/snvshal/3d-audio-visualizer.git
   cd 3d-audio-visualizer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Usage

1. Open the application in your browser (usually `http://localhost:5173`).
2. Click **Microphone** to visualize sound from your mic (allow permissions).
3. Click **Demo Track** to play the built-in music.

## License

MIT
