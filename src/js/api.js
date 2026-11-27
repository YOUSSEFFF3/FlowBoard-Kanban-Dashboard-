// ← les requêtes Axios
import { rejected } from "./ui.js";
import { GEMINI_API_KEY } from "./config.js"
let Url = 'https://flowboard-api-virid.vercel.app/cards/'
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent`;
export async function apiData(params) {
  return await axios.get(Url, {
    headers: {
      'X-Workspace': 'public'
    },
    params: params,
    timeout: 5000
  })
}
//$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$

export async function mombers() {
  return await axios.get('https://flowboard-api-virid.vercel.app/members', {
    headers: {
      'X-Workspace': 'public'
    },
    timeout: 5000
  });
}
export async function cardGet(id) {
  return await axios.get(Url+ id, {
    headers: {
      'X-Workspace': 'public'
    },
    timeout: 5000
  });
}
export async function cartChange(id, data) {
  const options = {
    method: 'PUT',
    url: Url+id,
    headers: {
      'X-Workspace': 'public',
    },
    params: {
      password: "1234"
    },
    data: data
  };
  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
   rejected(error)
  }
}
export async function cardStatusChange(id, status) {
    try {
        const response = await axios.patch(
            Url+`${id}?password=1234`,
            { status },
            {
                headers: {
                    'X-Workspace': 'public',
                }
            }
        );
        return response.data;
    } catch (error) {
       rejected(error)
    }
}
export async function cardSupression(id) {
   const options = {
    method: 'DELETE',
    url: Url+id,
    headers: {
      'X-Workspace': 'public',
    },
    params: {
      password: "1234"
    }, 
  };
  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    rejected(error)
  }
}


export async function generateAICards(description, count) {
 const response = await axios.post(
  GEMINI_URL,
  {
    contents: [{
      parts: [{
        text: `Generate exactly ${count} Kanban cards for this project: ${description}.
Return ONLY a JSON array. Each card must have: title, description, priority (low, medium, or high),status (todo, in-progress, or done)`
      }]
    }],
    generationConfig: { responseMimeType: "application/json" }
  },
  { headers: { "x-goog-api-key": GEMINI_API_KEY } }
);
  const cards = JSON.parse(response.data.candidates[0].content.parts[0].text);
console.log(cards);

  // get the members (once, before the loop)
  const members = (await mombers()).data

  for (const card of cards) {
    const member = members[0]
    await axios.post(
      Url,
      {
        title: card.title,
        description: card.description,
        priority: card.priority,
        status: card.status,
        assignee: member.name
      },
      {
        params: { password: "1234" },
        headers: { "X-Workspace": "public" }
      }
    );
  }
}


