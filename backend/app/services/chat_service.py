
import json
import uuid

from app.agents.agent import agent

from app.database.conversation_store import (
    get_conversation_history,
    save_conversation_turn
)


def extract_chart(messages: list) -> dict | None:
    """
    Extract Plotly chart JSON from the visualization
    tool's execution result.
    """

    chart_data = None

    for message in messages:

        if (
            getattr(message, "type", None) != "tool"
            or getattr(message, "name", None) != "create_visualization"
        ):
            continue

        content = message.content

        if isinstance(content, str):

            try:
                tool_result = json.loads(content)

            except json.JSONDecodeError:
                continue

        elif isinstance(content, dict):

            tool_result = content

        else:
            continue

        if (
            isinstance(tool_result, dict)
            and tool_result.get("status") == "success"
            and isinstance(tool_result.get("chart"), dict)
        ):

            chart_data = tool_result["chart"]

    return chart_data


def extract_pending_change(messages: list) -> dict | None:
    """
    Extract a pending INSERT, UPDATE or DELETE proposal.
    """

    for message in messages:

        if getattr(message, "type", None) != "tool":
            continue

        tool_name = getattr(message, "name", None)

        if tool_name not in [
            "propose_insert_record",
            "propose_update_record",
            "propose_delete_record"
        ]:
            continue

        content = message.content

        if isinstance(content, str):

            try:
                tool_result = json.loads(content)

            except json.JSONDecodeError:
                continue

        elif isinstance(content, dict):

            tool_result = content

        else:
            continue

        if (
            isinstance(tool_result, dict)
            and tool_result.get("status") == "awaiting_confirmation"
            and tool_result.get("confirmation_required") is True
        ):

            return tool_result

    return None


def get_chat_response(
    question: str,
    conversation_id: str | None = None
) -> dict:
    """
    Process a chat message using persistent conversation history.
    """

    # 1. Create a new conversation ID if required
    if not conversation_id:

        conversation_id = str(uuid.uuid4())

    # 2. Retrieve previous conversation messages
    conversation_history = get_conversation_history(
        conversation_id
    )

    # 3. Add the current question to the conversation context
    messages_to_send = conversation_history + [
        {
            "role": "user",
            "content": question
        }
    ]

    # 4. Invoke the AI agent with conversation history
    response = agent.invoke({
        "messages": messages_to_send
    })

    messages = response["messages"]

    # 5. Extract the final AI response
    final_message = messages[-1]

    answer = final_message.content

    if not isinstance(answer, str):
        answer = json.dumps(
            answer,
            ensure_ascii=False
        )

    # 6. Extract optional chart and database proposal
    chart_data = extract_chart(messages)

    pending_change = extract_pending_change(messages)

    # 7. Save the current question and answer permanently
    save_conversation_turn(
        conversation_id=conversation_id,
        question=question,
        answer=answer
    )

    # 8. Return the response to the frontend
    return {
        "question": question,
        "message": answer,
        "status": "success",
        "conversation_id": conversation_id,
        "chart": chart_data,
        "pending_change": pending_change
    }
