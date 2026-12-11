import { useState } from 'react';

export function ErrorTestButton() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered from the dashboard');
  }

  return (
    <button className="button button--test" type="button" onClick={() => setShouldThrow(true)}>
      Trigger error
    </button>
  );
}
