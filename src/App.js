import React, { useState, useEffect } from 'react';

function App() {
  const [displayedChars, setDisplayedChars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('Starting extraction...');
  const [hiddenUrl, setHiddenUrl] = useState('');
  const [flag, setFlag] = useState('');

  const challengeUrl =
    'https://tns4lpgmziiypnxxzel5ss5nyu0nftol.lambda-url.us-east-1.on.aws/challenge';

  // 1) Extract hidden URL & fetch flag
  useEffect(() => {
    const extractAndFetch = async () => {
      try {
        setStatus('Fetching challenge page...');
        const resp = await fetch(challengeUrl, { mode: 'cors' });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const html = await resp.text();

        setStatus('Parsing HTML...');
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const chars = [];
        doc.querySelectorAll('section[data-id^="92"]').forEach((sec) =>
          sec.querySelectorAll('article[data-class$="45"]').forEach((art) =>
            art.querySelectorAll('div[data-tag*="78"]').forEach((div) =>
              div.querySelectorAll('b.ref').forEach((b) => {
                const v = b.getAttribute('value');
                if (v) chars.push(v);
              })
            )
          )
        );

        const url = chars.join('');
        setHiddenUrl(url);

        setStatus('Fetching flag...');
        const fResp = await fetch(url, { mode: 'cors' });
        if (!fResp.ok) throw new Error(`HTTP ${fResp.status}`);
        setFlag((await fResp.text()).trim());
        setLoading(false);
      } catch (e) {
        setStatus(`Error: ${e.message}`);
        setLoading(false);
      }
    };
    extractAndFetch();
  }, []);

  // 2) Typewriter effect, starts with 500ms delay before first char
  useEffect(() => {
    if (!loading && flag && flag.length > 0) {
      setStatus('Typing flag...');
      setDisplayedChars([]); // Reset to empty array
      
      const chars = flag.split('');
      console.log('Starting animation with chars:', chars);
      
      // Use a different approach - build the array progressively
      chars.forEach((char, index) => {
        setTimeout(() => {
          console.log(`Adding character ${index}: "${char}"`);
          setDisplayedChars(prev => {
            const newArray = [...prev, char];
            console.log('DisplayedChars after adding:', newArray);
            return newArray;
          });
          
          // Update status when complete
          if (index === chars.length - 1) {
            setTimeout(() => setStatus('Animation complete'), 100);
          }
        }, index * 500); // 500ms delay between each character
      });
    }
  }, [loading, flag]);

  // 3) Render
  if (loading) {
    return (
      <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
        <h1>Ramp CTF Challenge by Bhavesh</h1>
        <div>Loading...</div>
        <div style={{ color: '#555', marginTop: 10 }}>{status}</div>
        {hiddenUrl && (
          <div style={{ marginTop: 10 }}>
            <code>{hiddenUrl}</code>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <h1>Ramp CTF Challenge by Bhavesh</h1>
      <div style={{ marginBottom: 20 }}>
        <h3>Extraction Details:</h3>
        <p><strong>Challenge URL:</strong> {challengeUrl}</p>
        <p><strong>Hidden URL:</strong> {hiddenUrl}</p>
        <p><strong>Flag:</strong> {flag}</p>
        <p><strong>Status:</strong> {status}</p>
      </div>
      
      <h2>Flag Characters:</h2>
      <div style={{ marginBottom: 10, fontSize: 12, color: '#666' }}>
        Debug: Flag = "{flag}", Length = {flag.length}, DisplayedChars = [{displayedChars.filter(c => c !== undefined).map(c => `"${c}"`).join(', ')}]
      </div>
      <ul>
        {flag.split('').map((char, index) => (
          <li 
            key={index} 
            style={{ 
              fontSize: 18, 
              margin: '5px 0',
              opacity: index < displayedChars.filter(c => c !== undefined).length ? 1 : 0.3,
              fontWeight: index < displayedChars.filter(c => c !== undefined).length ? 'bold' : 'normal'
            }}
          >
            {char}
          </li>
        ))}
      </ul>
      {displayedChars.length === flag.length && (
        <div style={{ marginTop: 20, color: 'green' }}>✅ Complete!</div>
      )}
    </div>
  );
}

export default App;
