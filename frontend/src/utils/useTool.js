import { useEffect, useState } from "react";
import { toolRequest } from "./apiClient";

// Only refresh the displayed curve or dimensions when their inputs change.
/**---------------------------------------------------------------
 * useTool()
 * Wait briefly before requesting curve or dimension data and cancel stale
 * requests.
 *---------------------------------------------------------------*/
export default function useTool(path, data) {
  const [result, setResult] = useState(null);
  const payload = JSON.stringify(data);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      toolRequest(path, JSON.parse(payload), controller.signal)
        .then(value => { if (!controller.signal.aborted) setResult(value); })
        .catch(error => { if (!controller.signal.aborted) console.error(error); });
    }, 25);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [path, payload]);
  return result;
}
