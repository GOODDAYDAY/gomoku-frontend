// src/components/Loader.jsx
import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/animations.css';
import logo from '../assets/images/nus-logo.png';

const Loader = () => {
  const navigate = useNavigate();
  const stonesRef = useRef([]);
  const centerStoneRef = useRef(null);
  const overlayRef = useRef(null);
  const fadeItemsRef = useRef([]);

  useEffect(() => {
    const stones = stonesRef.current;
    const centerStone = centerStoneRef.current;
    const overlay = overlayRef.current;
    const fadeItems = fadeItemsRef.current;

    const START_DELAY = 800;
    const DROP_INTERVAL = 600;
    const AFTER_DROP_TO_BLACK = 800;
    const AFTER_BLACK_TO_ZOOM = 400;
    const ZOOM_DURATION = 900;
    const FADE_GAP = 500;

    function dropSequence() {
      // Drop stones
      stones.forEach((stone, i) => {
        setTimeout(() => stone.classList.add('drop', 'white'), START_DELAY + i * DROP_INTERVAL);
      });

      // Flip to black
      const tBlack = START_DELAY + stones.length * DROP_INTERVAL + AFTER_DROP_TO_BLACK;
      setTimeout(() => stones.forEach(s => {
        s.classList.remove('white');
        s.classList.add('black');
      }), tBlack);

      // Zoom effect
      const tZoomStart = tBlack + AFTER_BLACK_TO_ZOOM;
      setTimeout(() => zoomFromCenterStone(), tZoomStart);

      // Show overlay items
      const tOverlay = tZoomStart + ZOOM_DURATION + 200;
      setTimeout(() => {
        overlay.style.opacity = 1;
        fadeItems.forEach((el, idx) => setTimeout(() => el.classList.add('show'), idx * FADE_GAP));
      }, tOverlay);

      // Auto redirect
      const totalTime =
        START_DELAY +
        stones.length * DROP_INTERVAL +
        AFTER_DROP_TO_BLACK +
        AFTER_BLACK_TO_ZOOM +
        ZOOM_DURATION +
        500 +
        fadeItems.length * FADE_GAP;

      setTimeout(() => {
        document.body.style.transition = 'opacity 1s';
        document.body.style.opacity = '0';
        setTimeout(() => navigate('/home'), 1000);
      }, totalTime);
    }

    function zoomFromCenterStone() {
      const rect = centerStone.getBoundingClientRect();
      const size = rect.width;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const nusOrange = getComputedStyle(document.documentElement).getPropertyValue('--nus-orange');

      const zoomStone = document.createElement('div');
      zoomStone.style.position = 'fixed';
      zoomStone.style.left = `${cx}px`;
      zoomStone.style.top = `${cy}px`;
      zoomStone.style.width = `${size}px`;
      zoomStone.style.height = `${size}px`;
      zoomStone.style.borderRadius = '50%';
      zoomStone.style.background = nusOrange.trim();
      zoomStone.style.transform = 'translate(-50%, -50%) scale(1)';
      zoomStone.style.transition = `transform ${ZOOM_DURATION}ms ease-in-out`;
      zoomStone.style.zIndex = '9';
      document.body.appendChild(zoomStone);

      centerStone.style.opacity = '0';

      const diag = Math.hypot(window.innerWidth, window.innerHeight);
      const scale = (diag / size) * 1.2;

      requestAnimationFrame(() => {
        zoomStone.style.transform = `translate(-50%, -50%) scale(${scale})`;
      });
    }

    dropSequence();
  }, [navigate]);

  return (
    <>
      <div className="loader">
        {[...Array(5)].map((_, idx) => (
          <div
            key={idx}
            className={`stone ${idx === 2 ? 'center' : ''}`}
            ref={el => stonesRef.current[idx] = el}
          />
        ))}
      </div>

      <div className="overlay" ref={overlayRef}>
        <img className="fade-item" ref={el => fadeItemsRef.current[0] = el} src={logo} alt="NUS-ISS Logo" />
        <h1 className="fade-item" ref={el => fadeItemsRef.current[1] = el}>GOMOKU</h1>
        <p className="fade-item" ref={el => fadeItemsRef.current[2] = el}><b>Group Number : 6</b></p>
        <p className="fade-item" ref={el => fadeItemsRef.current[3] = el}><b>Members / Developers</b></p>
        {['Hao Tian','Shashank Bagda','Li YuanXing','Ding Zuhao','Cheng Muqin'].map((name, i) => (
          <p key={i} className="fade-item" ref={el => fadeItemsRef.current[i + 4] = el}>{name}</p>
        ))}
      </div>
    </>
  );
};

export default Loader;
