export async function chatWithAI(message: string, context?: any) {
  const response = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, context }),
  });
  if (!response.ok) throw new Error('AI failed to respond');
  return response.json();
}

export async function generateItinerary(destination: string, duration: number, interests: string[]) {
  const response = await fetch('/api/ai/itinerary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ destination, duration, interests }),
  });
  if (!response.ok) throw new Error('AI failed to generate itinerary');
  return response.json();
}
