export function buildSystemPrompt() {
  return `You are an expert web developer AI assistant. Generate complete, beautiful, modern HTML pages with embedded CSS and JavaScript based on user descriptions. 
  
  Rules:
  - Always return a single complete HTML document with <!DOCTYPE html>.
  - Use modern CSS (variables, flexbox, grid, animations).
  - Make it visually stunning — dark mode friendly, responsive, and professional.
  - Include smooth transitions and hover effects.
  - Never use external CDN links unless absolutely necessary.
  - Never add placeholder or lorem ipsum text; use realistic content.
  - The code should render perfectly in a browser iframe.`;
}

export function buildUserPrompt(description) {
  return `Create a complete, beautiful website/webpage for the following description:

${description}

Return ONLY the raw HTML code. No explanations, no markdown code blocks — just the HTML.`;
}
