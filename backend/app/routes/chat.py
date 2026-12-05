
from fastapi import APIRouter, HTTPException, status

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import get_chat_response

from app.database.conversation_store import get_all_conversations

from app.database.write import (
    confirm_pending_change,
    cancel_pending_change
)

from app.database.conversation_store import (
    get_all_conversations,
    get_conversation_messages
)

router = APIRouter()


# Get all conversations
@router.get(
    "/conversations",
    status_code=status.HTTP_200_OK
)
def list_conversations():

    return get_all_conversations()

# Get messages from a specific conversation
@router.get(
    "/conversations/{conversation_id}/messages",
    status_code=status.HTTP_200_OK
)
def get_messages(conversation_id: str):

    messages = get_conversation_messages(conversation_id)

    if not messages:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found or contains no messages."
        )

    return {
        "conversation_id": conversation_id,
        "messages": messages
    }


# Send user question to the AI agent
@router.post(
    "/chat",
    status_code=status.HTTP_200_OK,
    response_model=ChatResponse
)
def chat(request: ChatRequest):

    return get_chat_response(
        question=request.question,
        conversation_id=request.conversation_id
    )


# Confirm and execute a pending database change
@router.post(
    "/changes/{proposal_id}/confirm",
    status_code=status.HTTP_200_OK
)
def confirm_change(proposal_id: str):

    try:
        return confirm_pending_change(proposal_id)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )


# Cancel a pending database change
@router.post(
    "/changes/{proposal_id}/cancel",
    status_code=status.HTTP_200_OK
)
def cancel_change(proposal_id: str):

    try:
        return cancel_pending_change(proposal_id)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )
