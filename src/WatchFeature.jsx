import React, { useEffect, useState } from 'react';

import './WatchFeature.css';

const STORAGE_KEY = 'smart-home-watch-program';
const SAMPLE_PROGRAMS = [
  { id: 'morning-news', title: 'Morning News' },
  { id: 'nature-escape', title: 'Nature Escape' },
  { id: 'cooking-classics', title: 'Cooking Classics' },
];

const getSavedProgramId = () => {
  const savedProgramId = window.localStorage.getItem(STORAGE_KEY);
  return SAMPLE_PROGRAMS.some((program) => program.id === savedProgramId)
    ? savedProgramId
    : SAMPLE_PROGRAMS[0].id;
};

const WatchFeature = () => {
  const [selectedProgramId, setSelectedProgramId] = useState(getSavedProgramId);
  const [playbackState, setPlaybackState] = useState('stopped');
  const [volume, setVolume] = useState(50);
  const selectedProgram = SAMPLE_PROGRAMS.find(
    (program) => program.id === selectedProgramId,
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, selectedProgramId);
  }, [selectedProgramId]);

  const handleProgramChange = (event) => {
    setSelectedProgramId(event.target.value);
    setPlaybackState('stopped');
  };

  return (
    <section className="watch-feature" aria-labelledby="watch-heading">
      <h2 id="watch-heading">Watch</h2>
      <p>Choose a sample programme and try the simulated video controls.</p>

      <div className="watch-player">
        <div className="watch-screen" aria-label="Simulated video">
          <h3>{selectedProgram.title}</h3>
          <span
            className="watch-playback-state"
            aria-live="polite"
          >
            {playbackState === 'playing' ? 'Playing' : playbackState === 'paused' ? 'Paused' : 'Stopped'}
          </span>
        </div>

        <label htmlFor="watch-program">Sample programme</label>
        <select id="watch-program" value={selectedProgramId} onChange={handleProgramChange}>
          {SAMPLE_PROGRAMS.map((program) => (
            <option key={program.id} value={program.id}>{program.title}</option>
          ))}
        </select>

        <div className="watch-controls" role="group" aria-label="Playback controls">
          <button
            type="button"
            onClick={() => setPlaybackState('playing')}
            disabled={playbackState === 'playing'}
          >
            Play
          </button>
          <button
            type="button"
            onClick={() => setPlaybackState('paused')}
            disabled={playbackState !== 'playing'}
          >
            Pause
          </button>
          <button
            type="button"
            onClick={() => setPlaybackState('stopped')}
            disabled={playbackState === 'stopped'}
          >
            Stop
          </button>
        </div>

        <label htmlFor="watch-volume">Volume</label>
        <div className="watch-volume">
          <input
            id="watch-volume"
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
          />
          <span className="watch-volume-value">{volume}%</span>
        </div>
      </div>
    </section>
  );
};

export default WatchFeature;
