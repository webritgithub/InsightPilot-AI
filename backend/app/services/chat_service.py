
import json
import uuid

from groq import APIStatusError, RateLimitError

from app.agents.agent import agent

from app.database.conversation_store import (
    get_conversation_history,
    save_conversation_turn
)


TOOL_DESCRIPTIONS = {
    "inspect_database_schema":
        "Inspected the database structure.",

    "run_select_query":
        "Executed a read-only SQL query.",

    "analyze_query_results":
        "Analysed database records using Pandas.",

    "create_visualization":
        "Generated a data visualization.",

    "propose_insert_record":
        "Prepared a new record insertion proposal.",

    "propose_update_record":
        "Prepared a record update proposal.",

    "propose_delete_record":
        "Prepared a record deletion proposal."
}


def parse_tool_content(content):
    """Convert tool output into a Python object when possible."""

    if isinstance(content, (dict, list)):
        return content

    if isinstance(content, str):
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            return content

    return content


def extract_execution_steps(messages: list) -> list:
    """Extract observable tool executions and their results."""

    execution_steps = []
    tool_call_indices = {}

    for message in messages:

        if getattr(message, "type", None) == "ai":

            tool_calls = getattr(message, "tool_calls", []) or []

            for tool_call in tool_calls:

                tool_name = tool_call.get("name")

                if not tool_name:
                    continue

                step = {
                    "tool": tool_name,
                    "description": TOOL_DESCRIPTIONS.get(
                        tool_name,
                        "Executed an agent tool."
                    ),
                    "status": "running",
                    "details": None
                }

                execution_steps.append(step)

                tool_call_id = tool_call.get("id")

                if tool_call_id:
                    tool_call_indices[tool_call_id] = (
                        len(execution_steps) - 1
                    )

        elif getattr(message, "type", None) == "tool":

            tool_name = getattr(message, "name", None)

            tool_call_id = getattr(
                message,
                "tool_call_id",
                None
            )

            content = parse_tool_content(message.content)

            index = tool_call_indices.get(tool_call_id)

            if index is None:

                for i in range(len(execution_steps) - 1, -1, -1):

                    if (
                        execution_steps[i]["tool"] == tool_name
                        and execution_steps[i]["status"] == "running"
                    ):
                        index = i
                        break

            if index is None:
                continue

            step = execution_steps[index]

            tool_status = getattr(message, "status", None)

            if tool_status == "error":
                step["status"] = "error"
                step["details"] = "The tool execution failed."
                continue

            if isinstance(content, dict):

                if content.get("status") == "error":
                    step["status"] = "error"
                    step["details"] = content.get(
                        "message",
                        "The operation failed."
                    )
                    continue

                if content.get("status") == "awaiting_confirmation":
                    step["status"] = "awaiting_confirmation"
                    step["details"] = (
                        "Proposal prepared. User confirmation is required."
                    )
                    continue

                if tool_name == "create_visualization":

                    step["details"] = (
                        f"Created {content.get('chart_type', 'a')} chart "
                        f"with {content.get('row_count', 0)} records."
                    )

                elif tool_name == "analyze_query_results":

                    step["details"] = (
                        f"Analysed {content.get('row_count', 0)} records."
                    )

                elif tool_name == "inspect_database_schema":

                    tables = content.get("tables")

                    if isinstance(tables, (list, dict)):
                        step["details"] = (
                            f"Inspected {len(tables)} database tables."
                        )

                elif tool_name == "propose_insert_record":
                    step["details"] = (
                        "Insertion proposal prepared successfully."
                    )

                elif tool_name == "propose_update_record":
                    step["details"] = (
                        "Update proposal prepared successfully."
                    )

                elif tool_name == "propose_delete_record":
                    step["details"] = (
                        "Deletion proposal prepared successfully."
                    )

            elif isinstance(content, list):

                if tool_name == "run_select_query":
                    step["details"] = (
                        f"Retrieved {len(content)} records."
                    )

            # Do not overwrite special statuses
            if step["status"] == "running":
                step["status"] = "success"

    return execution_steps


def extract_chart(messages: list) -> dict | None:
    """Extract Plotly chart JSON from visualization tool output."""

    chart_data = None

    for message in messages:

        if (
            getattr(message, "type", None) != "tool"
            or getattr(message, "name", None) != "create_visualization"
        ):
            continue

        tool_result = parse_tool_content(message.content)

        if (
            isinstance(tool_result, dict)
            and tool_result.get("status") == "success"
            and isinstance(tool_result.get("chart"), dict)
        ):
            chart_data = tool_result["chart"]

    return chart_data


def extract_pending_change(messages: list) -> dict | None:
    """Extract a pending database modification proposal."""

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

        tool_result = parse_tool_content(message.content)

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
    """Process a chat message using persistent conversation history."""

    if not conversation_id:
        conversation_id = str(uuid.uuid4())

    conversation_history = get_conversation_history(
        conversation_id
    )
        # TEMPORARY DEBUGGING
    print("\n========== CONVERSATION HISTORY ==========")

    for message in conversation_history:
        print(f"{message['role']}: {message['content']}")

    print("==========================================\n")

    messages_to_send = conversation_history + [
        {
            "role": "user",
            "content": question
        }
    ]

    try:

        response = agent.invoke({
            "messages": messages_to_send
        })

    except RateLimitError as error:

        print(f"Groq rate limit error: {error}")

        return {
            "question": question,
            "message": (
                "The AI service is currently receiving too many "
                "requests. Please wait a little and try again."
            ),
            "status": "error",
            "conversation_id": conversation_id,
            "chart": None,
            "pending_change": None,
            "execution_steps": []
        }

    except APIStatusError as error:

        print(f"Groq API error: {error}")

        if error.status_code == 413:

            error_message = (
                "The request exceeded the available Groq token "
                "processing limit. Please try again shortly."
            )

        else:

            error_message = (
                "The AI service encountered an API error. "
                "Please try again later."
            )

        return {
            "question": question,
            "message": error_message,
            "status": "error",
            "conversation_id": conversation_id,
            "chart": None,
            "pending_change": None,
            "execution_steps": []
        }

    except Exception as error:

        print(f"Unexpected chat error: {error}")

        return {
            "question": question,
            "message": (
                "Something went wrong while processing your "
                "request. Please try again."
            ),
            "status": "error",
            "conversation_id": conversation_id,
            "chart": None,
            "pending_change": None,
            "execution_steps": []
        }

    messages = response["messages"]

    final_message = messages[-1]

    answer = final_message.content

    if not isinstance(answer, str):
        answer = json.dumps(
            answer,
            ensure_ascii=False
        )

    chart_data = extract_chart(messages)

    pending_change = extract_pending_change(messages)

    execution_steps = extract_execution_steps(messages)

    save_conversation_turn(
        conversation_id=conversation_id,
        question=question,
        answer=answer
    )

    return {
        "question": question,
        "message": answer,
        "status": "success",
        "conversation_id": conversation_id,
        "chart": chart_data,
        "pending_change": pending_change,
        "execution_steps": execution_steps
    }
