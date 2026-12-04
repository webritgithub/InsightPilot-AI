
const API_BASE_URL = import.meta.env.VITE_API_URL;


// Fetch dashboard statistics
export async function getDashboardStats() {

  try {

    const response = await fetch(
      `${API_BASE_URL}/api/dashboard/stats`
    );

    if (!response.ok) {
      throw new Error(
        `Dashboard API request failed: ${response.status}`
      );
    }

    return await response.json();

  } catch (error) {

    console.error("Dashboard API Error:", error);

    throw error;

  }

}


// Send a question to the AI agent
export async function sendChatMessage(
  question,
  conversationId = null
) {

  try {

    const response = await fetch(
      `${API_BASE_URL}/api/chat`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          question: question,
          conversation_id: conversationId
        })
      }
    );

    if (!response.ok) {
      throw new Error(
        `Chat API request failed: ${response.status}`
      );
    }

    return await response.json();

  } catch (error) {

    console.error("Chat API Error:", error);

    throw error;

  }

}


// Confirm a pending database change
export async function confirmDatabaseChange(proposalId) {

  const response = await fetch(
    `${API_BASE_URL}/api/changes/${encodeURIComponent(proposalId)}/confirm`,
    {
      method: "POST"
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Could not confirm database change."
    );
  }

  return data;

}


// Cancel a pending database change
export async function cancelDatabaseChange(proposalId) {

  const response = await fetch(
    `${API_BASE_URL}/api/changes/${encodeURIComponent(proposalId)}/cancel`,
    {
      method: "POST"
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Could not cancel database change."
    );
  }

  return data;

}
