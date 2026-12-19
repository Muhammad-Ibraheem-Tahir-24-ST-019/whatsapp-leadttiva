export function getApiHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  try {
    const saved = localStorage.getItem('leadttiva_api_keys');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.gemini && parsed.gemini.trim() !== '') {
        headers['x-gemini-key'] = parsed.gemini.trim();
      }
      if (parsed.hunter && parsed.hunter.trim() !== '') {
        headers['x-hunter-key'] = parsed.hunter.trim();
      }
      if (parsed.maps && parsed.maps.trim() !== '') {
        headers['x-maps-key'] = parsed.maps.trim();
      }
    }
  } catch (e) {
    console.error('Error reading API keys for request headers:', e);
  }
  return headers;
}
