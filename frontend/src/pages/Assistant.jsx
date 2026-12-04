
import { useState } from "react";

import ReactMarkdown from "react-markdown";
import Plot from "react-plotly.js";
import remarkGfm from "remark-gfm";

import {
  Bot,
  Send,
  Sparkles,
  BarChart3,
  Database,
  TrendingUp,
  User,
  Check,
  X,
  LoaderCircle,
  ShieldCheck
} from "lucide-react";

import {
  sendChatMessage,
  confirmDatabaseChange,
  cancelDatabaseChange
} from "../services/api";

import "./Assistant.css";


function Assistant() {

  const [question, setQuestion] = useState("");

  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);

  // Restore the active conversation ID from browser storage
  const [conversationId, setConversationId] = useState(
    () => localStorage.getItem("insightpilot_conversation_id") || null
  );


  const suggestions = [
    {
      icon: BarChart3,
      title: "Revenue Analysis",
      question: "Which region has the highest revenue?"
    },
    {
      icon: TrendingUp,
      title: "Sales Performance",
      question: "Show me the total sales by region."
    },
    {
      icon: Database,
      title: "Database Insights",
      question: "What tables are available in my database?"
    }
  ];


  // Send the user's question to the AI agent
  async function handleSendMessage(message = question) {

    const userQuestion = message.trim();

    if (!userQuestion || loading) {
      return;
    }

    setMessages((previousMessages) => [
      ...previousMessages,
      {
        role: "user",
        content: userQuestion
      }
    ]);

    setQuestion("");

    setLoading(true);

    try {

      // Send the question along with the current conversation ID
      const response = await sendChatMessage(
        userQuestion,
        conversationId
      );
      console.log("FULL CHAT RESPONSE:", response);
      console.log("CHART DATA:", response.chart);

      // Save the conversation ID returned by the backend
      if (response.conversation_id) {

        setConversationId(response.conversation_id);

        localStorage.setItem(
          "insightpilot_conversation_id",
          response.conversation_id
        );

      }

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "assistant",
          content: response.message,
          chart: response.chart || null,
          pendingChange: response.pending_change || null,
          pendingChangeStatus: response.pending_change
            ? "awaiting_confirmation"
            : null,
          executionSteps: response.execution_steps || [],
          pendingAction: false,
          actionError: null,
          actionResult: null
        }
      ]);

    } catch (error) {

      console.error("Assistant Error:", error);

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "assistant",
          content: "Sorry, something went wrong while contacting InsightPilot AI. Please check your backend connection and try again.",
          chart: null,
          pendingChange: null,
          executionSteps: []
        }
      ]);

    } finally {

      setLoading(false);

    }

  }


  // Confirm or cancel a database change
  async function handleDatabaseAction(
    proposalId,
    messageIndex,
    action
  ) {

    const currentMessage = messages[messageIndex];

    if (
      !currentMessage ||
      currentMessage.pendingAction ||
      currentMessage.pendingChangeStatus !== "awaiting_confirmation"
    ) {
      return;
    }

    // Disable buttons while processing
    setMessages((previousMessages) =>
      previousMessages.map((message, index) =>
        index === messageIndex
          ? {
              ...message,
              pendingAction: true,
              actionError: null
            }
          : message
      )
    );

    try {

      let result;

      if (action === "confirm") {

        result = await confirmDatabaseChange(proposalId);

      } else {

        result = await cancelDatabaseChange(proposalId);

      }

      // Update the proposal card
      setMessages((previousMessages) =>
        previousMessages.map((message, index) =>
          index === messageIndex
            ? {
                ...message,
                pendingAction: false,
                pendingChangeStatus:
                  action === "confirm"
                    ? "confirmed"
                    : "cancelled",
                actionResult: result,
                actionError: null
              }
            : message
        )
      );

    } catch (error) {

      console.error("Database Action Error:", error);

      setMessages((previousMessages) =>
        previousMessages.map((message, index) =>
          index === messageIndex
            ? {
                ...message,
                pendingAction: false,
                actionError: error.message
              }
            : message
        )
      );

    }

  }


  // Handle Enter and Shift + Enter
  function handleKeyDown(event) {

    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {

      event.preventDefault();

      handleSendMessage();

    }

  }


  return (

    <div className="assistant-page">

      {messages.length === 0 ? (

        <>

          <div className="assistant-welcome">

            <div className="assistant-bot-icon">
              <Bot size={30} />
            </div>

            <h1>Welcome to InsightPilot AI</h1>

            <p>
              Your intelligent business assistant.
              Ask questions about your business data
              and discover meaningful insights.
            </p>

          </div>


          <div className="assistant-suggestions">

            <h3>
              <Sparkles size={17} />
              Try asking something
            </h3>

            <div className="suggestion-grid">

              {suggestions.map((item) => {

                const Icon = item.icon;

                return (

                  <button
                    className="suggestion-card"
                    key={item.title}
                    onClick={() =>
                      handleSendMessage(item.question)
                    }
                    disabled={loading}
                  >

                    <div className="suggestion-icon">
                      <Icon size={20} />
                    </div>

                    <h4>{item.title}</h4>

                    <p>{item.question}</p>

                  </button>

                );

              })}

            </div>

          </div>

        </>

      ) : (

        <div className="chat-messages">

          {messages.map((message, index) => (

            <div
              className={`chat-message ${message.role}`}
              key={index}
            >

              <div className="chat-message-icon">

                {message.role === "user" ? (
                  <User size={18} />
                ) : (
                  <Bot size={18} />
                )}

              </div>


              <div className="chat-message-content">

                <strong>
                  {message.role === "user"
                    ? "You"
                    : "InsightPilot AI"}
                </strong>


                {message.role === "assistant" ? (

                  <>

                    <div className="markdown-content">

                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          img: () => null
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>

                    </div>


                    {/* Agent Execution Visibility */}

                    {message.executionSteps?.length > 0 && (

                      <div className="execution-panel">

                        <div className="execution-panel-header">

                          <div className="execution-panel-title">
                            <Database size={18} />
                            <strong>Execution Details</strong>
                          </div>

                          <span className="execution-count">
                            {message.executionSteps.filter(
                              (step) => step.status === "success"
                            ).length} completed
                          </span>

                        </div>


                        <div className="execution-steps">

                          {message.executionSteps.map((step, stepIndex) => {

                            const toolLabels = {
                              inspect_database_schema: "Inspect Database Schema",
                              run_select_query: "Run SELECT Query",
                              analyze_query_results: "Analyze Query Results",
                              create_visualization: "Create Visualization",
                              propose_insert_record: "Prepare Insert Proposal",
                              propose_update_record: "Prepare Update Proposal",
                              propose_delete_record: "Prepare Delete Proposal"
                            };

                            const isError = step.status === "error";

                            const isPending =
                              step.status === "awaiting_confirmation";

                            return (

                              <div
                                className="execution-step"
                                key={`${step.tool}-${stepIndex}`}
                              >

                                <div
                                  className={`execution-step-icon ${
                                    isError
                                      ? "execution-error-icon"
                                      : isPending
                                        ? "execution-pending-icon"
                                        : "execution-success-icon"
                                  }`}
                                >

                                  {isError ? (

                                    <X size={17} />

                                  ) : isPending ? (

                                    <ShieldCheck size={17} />

                                  ) : (

                                    <Check size={17} />

                                  )}

                                </div>


                                <div className="execution-step-info">

                                  <strong>
                                    {toolLabels[step.tool] || step.tool}
                                  </strong>

                                  <p>
                                    {step.details || step.description}
                                  </p>

                                </div>


                                <span
                                  className={`execution-status ${
                                    isError
                                      ? "execution-error"
                                      : isPending
                                        ? "execution-pending"
                                        : "execution-success"
                                  }`}
                                >

                                  {isError
                                    ? "Failed"
                                    : isPending
                                      ? "Awaiting approval"
                                      : "Success"}

                                </span>

                              </div>

                            );

                          })}

                        </div>

                      </div>

                    )}


                    {/* Database confirmation card */}

                    {message.pendingChange && (() => {

                      const change = message.pendingChange;

                      const operation = change.operation || "INSERT";

                      const isDelete = operation === "DELETE";

                      const isUpdate = operation === "UPDATE";

                      const displayedValues = isDelete
                        ? change.old_values || {}
                        : change.values || change.new_values || {};

                      return (

                        <div className={`pending-change-card ${isDelete ? "delete-change-card" : ""}`}>

                          <div className="pending-change-header">

                            <ShieldCheck size={22} />

                            <h3>
                              {isDelete
                                ? "Delete Record Request"
                                : "Database Change Request"}
                            </h3>

                          </div>


                          <div className="pending-change-details">

                            <p>
                              <strong>Operation:</strong> {operation}
                            </p>

                            <p>
                              <strong>Table:</strong> {change.table}
                            </p>

                            {change.record_id && (

                              <p>
                                <strong>Record ID:</strong> {change.record_id}
                              </p>

                            )}

                          </div>


                          {/* Existing values for UPDATE and DELETE */}

                          {change.old_values && (

                            <>

                              <h4>
                                {isDelete
                                  ? "Record to Be Deleted"
                                  : "Existing Values"}
                              </h4>

                              <div className="pending-change-values">

                                {Object.entries(change.old_values).map(([key, value]) => (

                                  <p key={key}>
                                    <strong>{key}:</strong> {String(value ?? "NULL")}
                                  </p>

                                ))}

                              </div>

                            </>

                          )}


                          {/* New values for INSERT and UPDATE */}

                          {!isDelete && (

                            <>

                              <h4>
                                {isUpdate
                                  ? "Proposed Updated Values"
                                  : "Values to Be Inserted"}
                              </h4>

                              <div className="pending-change-values">

                                {Object.entries(displayedValues).map(([key, value]) => (

                                  <p key={key}>
                                    <strong>{key}:</strong> {String(value ?? "NULL")}
                                  </p>

                                ))}

                              </div>

                            </>

                          )}


                          {/* Special warning for DELETE */}

                          {isDelete && (

                            <div className="pending-change-warning delete-warning">

                              <X size={16} />

                              This record will be permanently deleted from the database.
                              This action cannot be undone.

                            </div>

                          )}


                          <p className="proposal-id">
                            Proposal ID: {change.proposal_id}
                          </p>


                          {/* Awaiting confirmation */}

                          {message.pendingChangeStatus === "awaiting_confirmation" && (

                            <>

                              {!isDelete && (

                                <div className="pending-change-warning">

                                  <ShieldCheck size={16} />

                                  Please review the proposed changes before approving.

                                </div>

                              )}


                              <div className="pending-change-actions">

                                <button
                                  className={isDelete
                                    ? "confirm-change-button delete-confirm-button"
                                    : "confirm-change-button"
                                  }
                                  onClick={() =>
                                    handleDatabaseAction(
                                      change.proposal_id,
                                      index,
                                      "confirm"
                                    )
                                  }
                                  disabled={message.pendingAction}
                                >

                                  {message.pendingAction ? (

                                    <LoaderCircle
                                      size={17}
                                      className="button-spinner"
                                    />

                                  ) : (

                                    <Check size={17} />

                                  )}

                                  {isDelete ? "Confirm Delete" : "Confirm"}

                                </button>


                                <button
                                  className="cancel-change-button"
                                  onClick={() =>
                                    handleDatabaseAction(
                                      change.proposal_id,
                                      index,
                                      "cancel"
                                    )
                                  }
                                  disabled={message.pendingAction}
                                >

                                  <X size={17} />

                                  Cancel

                                </button>

                              </div>

                            </>

                          )}


                          {/* Successful confirmation */}

                          {message.pendingChangeStatus === "confirmed" && (

                            <div className="change-success">

                              <Check size={18} />

                              <div>

                                <strong>
                                  {isDelete
                                    ? "Record deleted successfully"
                                    : "Change completed successfully"}
                                </strong>

                                <p>
                                  {message.actionResult?.message}
                                </p>

                              </div>

                            </div>

                          )}


                          {/* Cancelled proposal */}

                          {message.pendingChangeStatus === "cancelled" && (

                            <div className="change-cancelled">

                              <X size={18} />

                              <div>

                                <strong>Change cancelled</strong>

                                <p>
                                  No database changes were made.
                                </p>

                              </div>

                            </div>

                          )}


                          {/* API error */}

                          {message.actionError && (

                            <div className="change-error">

                              <strong>Operation failed</strong>

                              <p>{message.actionError}</p>

                            </div>

                          )}

                        </div>

                      );

                    })()}


                    {/* Plotly chart */}

                    {message.chart && (

                      <div className="chat-chart-container">

                        <Plot
                          data={message.chart.data}
                          layout={{
                            ...message.chart.layout,
                            autosize: true
                          }}
                          config={{
                            responsive: true,
                            displaylogo: false
                          }}
                          useResizeHandler={true}
                          style={{
                            width: "100%",
                            height: "420px"
                          }}
                        />

                      </div>

                    )}

                  </>

                ) : (

                  <p>{message.content}</p>

                )}

              </div>

            </div>

          ))}


          {loading && (

            <div className="chat-loading">

              <Bot size={19} />

              InsightPilot AI is thinking...

            </div>

          )}

        </div>

      )}


      <form
        className="assistant-chat-area"
        onSubmit={(event) => {
          event.preventDefault();
          handleSendMessage();
        }}
      >

        <div className="assistant-input-box">

          <textarea
            placeholder="Ask InsightPilot AI anything about your business data..."
            rows={2}
            value={question}
            onChange={(event) =>
              setQuestion(event.target.value)
            }
            onKeyDown={handleKeyDown}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!question.trim() || loading}
            aria-label="Send message"
          >

            <Send size={19} />

          </button>

        </div>

        <p className="assistant-input-note">
          Press Enter to send · Shift + Enter for a new line
        </p>

      </form>

    </div>

  );

}

export default Assistant;
