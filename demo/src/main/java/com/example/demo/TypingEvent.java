package com.example.demo;

public class TypingEvent {
    private String sender;
    private String recipient;
    private boolean isTyping;

    public TypingEvent() {}

    public TypingEvent(String sender, String recipient, boolean isTyping) {
        this.sender = sender;
        this.recipient = recipient;
        this.isTyping = isTyping;
    }

    public String getSender() { return sender; }
    public void setSender(String sender) { this.sender = sender; }
    public String getRecipient() { return recipient; }
    public void setRecipient(String recipient) { this.recipient = recipient; }
    public boolean isTyping() { return isTyping; }
    public void setTyping(boolean typing) { isTyping = typing; }
}