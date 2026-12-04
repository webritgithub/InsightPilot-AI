
from pydantic import BaseModel, Field, field_validator


class ChatRequest(BaseModel):
    question: str = Field(
        min_length=1,
        description="The question asked by the user"
    )

    conversation_id: str | None = Field(
        default=None,
        description="Existing conversation ID, if continuing a conversation"
    )

    @field_validator("question")
    @classmethod
    def validate_question(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError(
                "Question cannot be empty or contain only spaces."
            )

        return value


class ExecutionStep(BaseModel):
    tool: str
    description: str
    status: str
    details: str | None = None


class ChatResponse(BaseModel):
    question: str
    message: str
    status: str
    conversation_id: str
    chart: dict | None = None
    pending_change: dict | None = None
    execution_steps: list[ExecutionStep] = Field(
        default_factory=list
    )
