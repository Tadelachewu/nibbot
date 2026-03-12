export async function callOllama(messages: any[], model = 'llama3') {
  const host = process.env.OLLAMA_HOST || 'http://localhost:11434';

  try {
    const res = await fetch(`${host}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ model, messages })
    });

    const json = await res.json();

    // Attempt to extract assistant message in several possible shapes
    let message: any = null;
    if (json.choices && json.choices.length > 0 && json.choices[0].message) {
      message = json.choices[0].message;
    } else if (json.output && json.output.length > 0) {
      // Ollama may return an array of output objects
      const out = json.output[0];
      message = { content: out.content || out.text || (typeof out === 'string' ? out : ''), reasoning_details: out.reasoning_details };
    } else if (json.text) {
      message = { content: json.text };
    }

    return { raw: json, message };
  } catch (e) {
    throw e;
  }
}
