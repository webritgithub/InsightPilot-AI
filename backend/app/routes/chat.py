
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import get_chat_response

from app.database.conversation_store import (
    get_all_conversations,
    get_conversation_messages,
    rename_conversation,
    delete_conversation
)

from app.database.write import (
    confirm_pending_change,
    cancel_pending_change
)


router = APIRouter()


# Request model for renaming a conversation
class RenameConversationRequest(BaseModel):
    title: str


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


# Rename a conversation
@router.patch(
    "/conversations/{conversation_id}",
    status_code=status.HTTP_200_OK
)
def update_conversation_title(
    conversation_id: str,
    request: RenameConversationRequest
):

    try:
        updated = rename_conversation(
            conversation_id,
            request.title
        )

        if not updated:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found."
            )

        return {
            "message": "Conversation renamed successfully.",
            "conversation_id": conversation_id,
            "title": request.title.strip()
        }

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )


# Delete a conversation
@router.delete(
    "/conversations/{conversation_id}",
    status_code=status.HTTP_200_OK
)
def remove_conversation(conversation_id: str):

    deleted = delete_conversation(conversation_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found."
        )

    return {
        "message": "Conversation deleted successfully.",
        "conversation_id": conversation_id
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
