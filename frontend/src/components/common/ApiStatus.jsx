import { useEffect, useState } from 'react';
import { CircleCheck, CircleX } from 'lucide-react';
import { checkApiHealth } from '../../services/api.js';

function ApiStatus() {
  const [isAvailable, setIsAvailable] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    checkApiHealth(controller.signal)
      .then((result) => setIsAvailable(result.status === 'ok'))
      .catch((error) => {
        if (error.name !== 'AbortError') setIsAvailable(false);
      });

    return () => controller.abort();
  }, []);

  const label = isAvailable === null ? 'Vérification API' : isAvailable ? 'API connectée' : 'API indisponible';

  return (
    <span className={`api-status ${isAvailable === false ? 'api-status-offline' : ''}`} role="status">
      {isAvailable === false ? <CircleX size={14} aria-hidden="true" /> : <CircleCheck size={14} aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

export default ApiStatus;
