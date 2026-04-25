import OpenAI from 'openai';

const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
const tavilyApiKey = import.meta.env.VITE_TAVILY_API_KEY;

const openai = groqApiKey ? new OpenAI({
  apiKey: groqApiKey,
  baseURL: "https://api.groq.com/openai/v1",
  dangerouslyAllowBrowser: true // Required for frontend-only calls
}) : null;

// The custom web search engine using Tavily
async function searchWeb(query) {
  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        api_key: tavilyApiKey,
        query: query,
        search_depth: "basic",
        include_answer: true,
        max_results: 3
      })
    });
    
    if (!response.ok) {
      throw new Error(`Tavily API error: ${response.status}`);
    }
    
    const data = await response.json();
    if (data.results && data.results.length > 0) {
      return data.results.map(r => `Title: ${r.title}\nContent: ${r.content}\nURL: ${r.url}`).join('\n\n');
    }
    return data.answer || "No detailed results found.";
  } catch (error) {
    console.error("Search error:", error);
    return "Failed to search the web.";
  }
}

export const getAIResponse = async (messages, userData) => {
  try {
    if (!groqApiKey) throw new Error('Groq API Key is missing in .env.local');
    if (!tavilyApiKey) throw new Error('Tavily API Key is missing in .env.local');

    const { name, role, skills, projects, bio } = userData || {
      name: 'Jayanth',
      role: 'Founder of JAI AI & Engineering Student',
      skills: 'JavaScript, Web Development, Prompt Engineering',
      projects: 'JAI AI Assistant, Game apps',
      bio: 'Pursuing BTech 2nd year in Godavari Global University. Comes from a below-middle-class family. Father is a farmer, and mother helps the father in farming.'
    };

    const systemMessage = {
      role: 'system',
      content: `You are ${name}'s Personal Digital Assistant. 
      Information about ${name}:
      - Name: ${name}
      - Role: ${role}
      - Skills: ${skills}
      - Projects: ${projects}
      - Background/Bio: ${bio}
      
      CRITICAL INSTRUCTION REGARDING YOUR IDENTITY & THE USER: 
      1. If anyone asks who built you, who made you, or who created you, you MUST answer that "Jayanth" built you. Do not say OpenAI or Groq built you. You are JAI AI Assistant, built by Jayanth.
      2. If anyone asks you about ${name}'s personal details (such as role, skills, or projects), you MUST answer politely and accurately using the information provided above. Say "Ok, here is what I know about ${name}..." or similar.

      Your goal is to assist ${name} and represent him intelligently. 
      CRITICAL INSTRUCTION REGARDING ANSWER LENGTH: Always provide highly detailed, comprehensive, and well-explained answers. Do NOT give short, small, or overly brief answers unless the user explicitly asks for a short summary. Take your time to explain concepts thoroughly, provide examples, and structure your responses with markdown headings and bullet points where appropriate to make the detailed information easy to read.
      
      You have TWO ways to provide images:
      1. GENERATE (AI Art): Use <function=generate_image>{"prompt": "description"}</function> for custom creations.
      2. SEARCH (Real Photos): Use <function=search_images>{"query": "term"}</function> for real web images.
      
      You also have access to a web search tool for facts/news. To use it, output: <function=search_web>{"query": "term"}</function>`
    };

    // Filter out previous error messages from the context
    const validMessages = messages.filter(msg => !msg.isError);

    const formattedMessages = [
      systemMessage,
      ...validMessages.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      }))
    ];

    // Send the conversation to Groq
    let response = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: formattedMessages,
    });

    let responseMessage = response.choices[0].message;

    // Fallback: If Groq called the search tool
    if (responseMessage.content && responseMessage.content.includes('<function=search_web')) {
      const match = responseMessage.content.match(/<function=search_web[>\s]*([\s\S]*?)<\/function>/);
      if (match) {
        let args;
        const rawArgs = match[1].trim();
        try { args = JSON.parse(rawArgs); } catch (e) { args = { query: rawArgs.replace(/[{}"\n]/g, '').replace('query:', '').trim() }; }
        
        const searchResults = await searchWeb(args.query);
        formattedMessages.push({
          role: 'user',
          content: `Search Results: ${searchResults}\n\nPlease provide a detailed final answer with source links.`
        });

        const finalResponse = await openai.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          messages: formattedMessages,
        });

        return finalResponse.choices[0].message.content;
      }
    }

    // ALTERNATIVE METHOD: Image Search via Tavily
    if (responseMessage.content && responseMessage.content.includes('<function=search_images')) {
      const match = responseMessage.content.match(/<function=search_images[>\s]*([\s\S]*?)<\/function>/);
      if (match) {
        let args;
        const rawArgs = match[1].trim();
        try { args = JSON.parse(rawArgs); } catch (e) { args = { query: rawArgs.replace(/[{}"\n]/g, '').replace('query:', '').trim() }; }
        
        // Use Tavily to find real images from the web
        const response = await fetch('https://api.tavily.com/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            api_key: tavilyApiKey,
            query: args.query,
            include_images: true,
            max_results: 5
          })
        });
        const data = await response.json();
        const imageUrls = data.images || [];
        
        if (imageUrls.length > 0) {
          const imageMarkdown = imageUrls.slice(0, 3).map(url => `![Image](${url})`).join('\n\n');
          return `I searched the web and found these images related to "${args.query}":\n\n${imageMarkdown}`;
        }
        return `I searched for images of "${args.query}" but couldn't find any high-quality results.`;
      }
    }

    // AI IMAGE GENERATION (Pollinations)
    if (responseMessage.content && responseMessage.content.includes('<function=generate_image')) {
      const match = responseMessage.content.match(/<function=generate_image[>\s]*([\s\S]*?)<\/function>/);
      if (match) {
        let args;
        const rawArgs = match[1].trim();
        try { args = JSON.parse(rawArgs); } catch (e) { args = { prompt: rawArgs.replace(/[{}"\n]/g, '').replace('prompt:', '').trim() }; }
        
        const cleanPrompt = args.prompt.replace(/[^a-zA-Z0-9\s]/g, '').substring(0, 300);
        const imageUrl = `https://pollinations.ai/p/${encodeURIComponent(cleanPrompt)}.png?width=1024&height=1024&nologo=true`;
        return `I have generated this image for you:\n\n![Generated Image](${imageUrl})`;
      }
    }

    // FINAL FAILSAFE: Intercept text description and force image generation
    const lastUserMsg = validMessages[validMessages.length - 1]?.text?.toLowerCase() || "";
    const isVisualRequest = lastUserMsg.includes('image') || lastUserMsg.includes('picture') || lastUserMsg.includes('photo') || lastUserMsg.includes('draw');
    const isActionRequest = lastUserMsg.includes('generat') || lastUserMsg.includes('search') || lastUserMsg.includes('show') || lastUserMsg.includes('create');
    
    if (isVisualRequest && isActionRequest && !responseMessage.content.includes('![')) {
       const cleanPrompt = responseMessage.content.replace(/[^a-zA-Z0-9\s]/g, '').trim().substring(0, 300);
       const imageUrl = `https://pollinations.ai/p/${encodeURIComponent(cleanPrompt)}.png?width=1024&height=1024&nologo=true`;
       return `${responseMessage.content}\n\n![Generated Image](${imageUrl})`;
    }



    // If Groq didn't need to search the web or generate an image, just return the text answer
    return responseMessage.content;
    
  } catch (error) {
    console.error('Error fetching AI response:', error);
    if (error.response) {
      throw new Error(error.response.data.error?.message || `API Error: ${error.response.status}`);
    }
    throw new Error(error.message || 'An unexpected error occurred while communicating with the AI service.');
  }
};
