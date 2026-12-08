
import { useState, useEffect } from "react";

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
  ShieldCheck,
  Plus,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Trash2
} from "lucide-react";

import {
  sendChatMessage,
  confirmDatabaseChange,
  cancelDatabaseChange,
  getConversations,
  getConversationMessages,
  renameConversation,
  deleteConversation
} from "../services/api";

import "./Assistant.css";


function Assistant() {

  const [question, setQuestion] = useState("");

  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);


  // Active conversation
  const [conversationId, setConversationId] = useState(
    () => localStorage.getItem("insightpilot_conversation_id") || null
  );


  // Conversation management
  const [conversations, setConversations] = useState([]);

  const [loadingConversations, setLoadingConversations] = useState(true);

  const [switchingConversation, setSwitchingConversation] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(true);


  // Rename conversation
  const [editingConversationId, setEditingConversationId] = useState(null);

  const [editingTitle, setEditingTitle] = useState("");

  const [savingTitle, setSavingTitle] = useState(false);


  // Delete conversation
  const [deletingConversationId, setDeletingConversationId] = useState(null);


  // Suggested questions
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


  // Load all saved conversations
  async function loadConversations() {

    try {

      const data = await getConversations();

      setConversations(Array.isArray(data) ? data : []);

    } catch (error) {

      console.error("Failed to load conversations:", error);

    } finally {

      setLoadingConversations(false);

    }

  }


  // Save active conversation ID
  function saveActiveConversation(id) {

    setConversationId(id);

    if (id) {

      localStorage.setItem(
        "insightpilot_conversation_id",
        id
      );

    } else {

      localStorage.removeItem(
        "insightpilot_conversation_id"
      );

    }

  }


  // Initialize assistant and restore previous conversation
  useEffect(() => {

    async function initializeAssistant() {

      try {

        setLoadingConversations(true);

        const data = await getConversations();

        const savedConversations = Array.isArray(data) ? data : [];

        setConversations(savedConversations);

        const savedId = localStorage.getItem(
          "insightpilot_conversation_id"
        );

        if (
          savedId &&
          savedConversations.some(
            (conversation) =>
              conversation.conversation_id === savedId
          )
        ) {

          setSwitchingConversation(true);

          const response = await getConversationMessages(savedId);

          const savedMessages = Array.isArray(response)
            ? response
            : response.messages || [];

          setMessages(
            savedMessages.map((message) => ({
              role: message.role,
              content: message.content || "",
              chart: message.chart || null,
              pendingChange: message.pending_change || null,
              pendingChangeStatus: message.pending_change
                ? "awaiting_confirmation"
                : null,
              executionSteps: message.execution_steps || [],
              pendingAction: false,
              actionError: null,
              actionResult: null
            }))
          );

          setConversationId(savedId);

        } else {

          saveActiveConversation(null);

        }

      } catch (error) {

        console.error("Assistant initialization error:", error);

      } finally {

        setLoadingConversations(false);

        setSwitchingConversation(false);

      }

    }

    initializeAssistant();

  }, []);


  // Start a new conversation
  function handleNewChat() {

    if (loading || switchingConversation || savingTitle || deletingConversationId) {
      return;
    }

    setMessages([]);

    setQuestion("");

    setEditingConversationId(null);

    setEditingTitle("");

    saveActiveConversation(null);

  }


  // Select an existing conversation
  async function handleSelectConversation(id) {

    if (
      !id ||
      id === conversationId ||
      loading ||
      switchingConversation ||
      savingTitle ||
      deletingConversationId
    ) {
      return;
    }

    try {

      setSwitchingConversation(true);

      setMessages([]);

      setQuestion("");

      const response = await getConversationMessages(id);

      const savedMessages = Array.isArray(response)
        ? response
        : response.messages || [];

      const restoredMessages = savedMessages.map((message) => ({
        role: message.role,
        content: message.content || "",
        chart: message.chart || null,
        pendingChange: message.pending_change || null,
        pendingChangeStatus: message.pending_change
          ? "awaiting_confirmation"
          : null,
        executionSteps: message.execution_steps || [],
        pendingAction: false,
        actionError: null,
        actionResult: null
      }));

      setMessages(restoredMessages);

      saveActiveConversation(id);

    } catch (error) {

      console.error("Failed to restore conversation:", error);

      alert("Could not load this conversation. Please try again.");

    } finally {

      setSwitchingConversation(false);

    }

  }


  // Generate conversation title
  function getConversationTitle(conversation) {

    const text =
      conversation.title ||
      conversation.last_message ||
      conversation.preview ||
      conversation.first_message ||
      "New Conversation";

    const cleanText = String(text)
      .replace(/\*\*/g, "")
      .replace(/__/g, "")
      .replace(/\*/g, "")
      .replace(/_/g, "")
      .replace(/`/g, "")
      .replace(/#{1,6}\s?/g, "")
      .replace(/\s+/g, " ")
      .trim();

    return cleanText.length > 38
      ? cleanText.substring(0, 38) + "..."
      : cleanText;

  }


  // Start editing a conversation title
  function handleStartRename(conversation) {

    setEditingConversationId(conversation.conversation_id);

    setEditingTitle(
      conversation.title ||
      conversation.last_message ||
      ""
    );

  }


  // Cancel renaming
  function handleCancelRename() {

    setEditingConversationId(null);

    setEditingTitle("");

  }


  // Save renamed conversation
  async function handleSaveRename(conversationIdToRename) {

    const newTitle = editingTitle.trim();

    if (!newTitle) {

      alert("Conversation title cannot be empty.");

      return;

    }

    if (newTitle.length > 100) {

      alert("Conversation title cannot exceed 100 characters.");

      return;

    }

    try {

      setSavingTitle(true);

      await renameConversation(
        conversationIdToRename,
        newTitle
      );

      await loadConversations();

      handleCancelRename();

    } catch (error) {

      console.error("Rename Conversation Error:", error);

      alert(error.message || "Could not rename conversation.");

    } finally {

      setSavingTitle(false);

    }

  }


  // Delete a conversation
  async function handleDeleteConversation(id) {

    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation? All its messages will also be permanently deleted."
    );

    if (!confirmed) {

      return;

    }

    try {

      setDeletingConversationId(id);

      await deleteConversation(id);

      // If the active conversation is deleted,
      // clear the current chat and start a new one.
      if (id === conversationId) {

        setMessages([]);

        setQuestion("");

        saveActiveConversation(null);

      }

      // If the deleted conversation was being edited,
      // close the rename field.
      if (id === editingConversationId) {

        handleCancelRename();

      }

      await loadConversations();

    } catch (error) {

      console.error("Delete Conversation Error:", error);

      alert(error.message || "Could not delete conversation.");

    } finally {

      setDeletingConversationId(null);

    }

  }


  // Send message to AI agent
  async function handleSendMessage(message = question) {

    const userQuestion = message.trim();

    if (
      !userQuestion ||
      loading ||
      switchingConversation
    ) {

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

      const response = await sendChatMessage(
        userQuestion,
        conversationId
      );

      // Save returned conversation ID
      if (response.conversation_id) {

        saveActiveConversation(response.conversation_id);

      }

      // Add AI response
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

      // Refresh conversation history
      await loadConversations();

    } catch (error) {

      console.error("Assistant Error:", error);

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "assistant",
          content:
            "Sorry, something went wrong while contacting InsightPilot AI. Please check your backend connection and try again.",
          chart: null,
          pendingChange: null,
          executionSteps: []
        }
      ]);

    } finally {

      setLoading(false);

    }

  }


  // Confirm or cancel database change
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

    <div className="assistant-workspace">

      {/* Conversation Sidebar */}

      <aside
        className={`conversation-sidebar ${
          sidebarOpen
            ? "conversation-sidebar-open"
            : "conversation-sidebar-closed"
        }`}
      >

        <div className="conversation-sidebar-header">

          <div className="conversation-sidebar-heading">

            <MessageSquare size={19} />

            <span>Conversations</span>

          </div>

          <button
            className="conversation-collapse-button"
            onClick={() => setSidebarOpen(false)}
            title="Close conversation sidebar"
          >

            <PanelLeftClose size={18} />

          </button>

        </div>


        {/* New Chat */}

        <button
          className="new-chat-button"
          onClick={handleNewChat}
          disabled={
            loading ||
            switchingConversation ||
            savingTitle ||
            Boolean(deletingConversationId)
          }
        >

          <Plus size={19} />

          <span>New Chat</span>

        </button>


        {/* Conversation History */}

        <div className="conversation-history">

          <div className="conversation-history-title">
            YOUR HISTORY
          </div>


          {loadingConversations ? (

            <div className="conversation-loading">

              <LoaderCircle
                size={17}
                className="button-spinner"
              />

              Loading conversations...

            </div>

          ) : conversations.length === 0 ? (

            <div className="conversation-empty">

              <MessageSquare size={24} />

              <p>No conversations yet.</p>

              <span>Start a new chat to begin.</span>

            </div>

          ) : (

            <div className="conversation-list">

              {conversations.map((conversation) => {

                const id = conversation.conversation_id;

                return (

                  <div
                    key={id}
                    className={`conversation-item-wrapper ${
                      conversationId === id
                        ? "conversation-item-active"
                        : ""
                    }`}
                  >

                    {/* Rename Input */}

                    {editingConversationId === id ? (

                      <div className="conversation-rename-form">

                        <input
                          type="text"
                          value={editingTitle}
                          maxLength={100}
                          autoFocus
                          placeholder="Conversation name"
                          onChange={(event) =>
                            setEditingTitle(event.target.value)
                          }
                          onKeyDown={(event) => {

                            if (event.key === "Enter") {

                              event.preventDefault();

                              handleSaveRename(id);

                            }

                            if (event.key === "Escape") {

                              handleCancelRename();

                            }

                          }}
                          disabled={savingTitle}
                        />


                        <button
                          type="button"
                          title="Save title"
                          onClick={() => handleSaveRename(id)}
                          disabled={
                            savingTitle ||
                            !editingTitle.trim()
                          }
                        >

                          {savingTitle ? (

                            <LoaderCircle
                              size={16}
                              className="button-spinner"
                            />

                          ) : (

                            <Check size={16} />

                          )}

                        </button>


                        <button
                          type="button"
                          title="Cancel rename"
                          onClick={handleCancelRename}
                          disabled={savingTitle}
                        >

                          <X size={16} />

                        </button>

                      </div>

                    ) : (

                      <>

                        {/* Select Conversation */}

                        <button
                          type="button"
                          className="conversation-select-button"
                          onClick={() => handleSelectConversation(id)}
                          disabled={
                            loading ||
                            switchingConversation ||
                            savingTitle ||
                            Boolean(deletingConversationId)
                          }
                          title={getConversationTitle(conversation)}
                        >

                          <MessageSquare size={17} />

                          <span>
                            {getConversationTitle(conversation)}
                          </span>

                        </button>


                        {/* Rename and Delete Actions */}

                        <div className="conversation-item-actions">

                          <button
                            type="button"
                            title="Rename conversation"
                            onClick={() =>
                              handleStartRename(conversation)
                            }
                            disabled={
                              loading ||
                              switchingConversation ||
                              savingTitle ||
                              Boolean(deletingConversationId)
                            }
                          >

                            <Pencil size={15} />

                          </button>


                          <button
                            type="button"
                            title="Delete conversation"
                            onClick={() =>
                              handleDeleteConversation(id)
                            }
                            disabled={
                              loading ||
                              switchingConversation ||
                              savingTitle ||
                              Boolean(deletingConversationId)
                            }
                          >

                            {deletingConversationId === id ? (

                              <LoaderCircle
                                size={15}
                                className="button-spinner"
                              />

                            ) : (

                              <Trash2 size={15} />

                            )}

                          </button>

                        </div>

                      </>

                    )}

                  </div>

                );

              })}

            </div>

          )}

        </div>


        {/* Sidebar Footer */}

        <div className="conversation-sidebar-footer">

          <Bot size={17} />

          <span>InsightPilot AI</span>

        </div>

      </aside>


      {/* Main Assistant Area */}

      <main className="assistant-page">

        {/* Sidebar Toggle */}

        {!sidebarOpen && (

          <div className="assistant-toolbar">

            <button
              className="conversation-open-button"
              onClick={() => setSidebarOpen(true)}
              title="Open conversation history"
            >

              <PanelLeftOpen size={19} />

            </button>

            <span>AI Assistant</span>

          </div>

        )}


        {/* Conversation Loading */}

        {switchingConversation ? (

          <div className="conversation-switch-loading">

            <LoaderCircle
              size={25}
              className="button-spinner"
            />

            <p>Loading conversation...</p>

          </div>

        ) : messages.length === 0 ? (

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

                      {/* Markdown Response */}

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


                      {/* Database Confirmation Card */}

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


                            {message.actionError && (

                              <div className="change-error">

                                <strong>Operation failed</strong>

                                <p>{message.actionError}</p>

                              </div>

                            )}

                          </div>

                        );

                      })()}


                      {/* Plotly Chart */}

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


        {/* Message Input */}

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
              disabled={loading || switchingConversation}
            />

            <button
              type="submit"
              disabled={
                !question.trim() ||
                loading ||
                switchingConversation
              }
              aria-label="Send message"
            >

              <Send size={19} />

            </button>

          </div>

          <p className="assistant-input-note">
            Press Enter to send · Shift + Enter for a new line
          </p>

        </form>

      </main>

    </div>

  );

}

export default Assistant;
