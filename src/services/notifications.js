// Simulation of external notifications

export const checkAndNotify = async (component) => {
  if (!component) return;
  const ratio = component.current_shots / component.max_shots;
  if (ratio >= 0.9) {
    // Logic: Send to backend or Trigger Edge Function
    // For demo:
    console.warn(`[NOTIFICATION] Warning: Component ${component.name} is at ${(ratio * 100).toFixed(1)}% usage.`);

    // Simulate API call to Slack webhook
    // await fetch('/api/notify-slack', { method: 'POST', body: JSON.stringify({ message: ... }) });

    return { sent: true, message: `Maintenance Warning: ${component.name} > 90%` };
  }
  return { sent: false };
};
