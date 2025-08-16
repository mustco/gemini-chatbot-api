document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        addMessage(userMessage, 'user');
        userInput.value = '';
        const thinkingMessageElement = addMessage('Thinking...', 'bot');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: [{ role: 'user', content: userMessage }],
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response from server.');
            }

            const data = await response.json();

            if (data && data.result) {
                thinkingMessageElement.innerHTML = formatBotMessage(data.result);
            } else {
                thinkingMessageElement.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Error:', error);
            thinkingMessageElement.textContent = 'Failed to get response from server.';
        }
    });

    /**
     * Converts basic markdown in bot responses to HTML.
     * @param {string} text - The raw text from the bot.
     * @returns {string} - HTML formatted string.
     */
    function formatBotMessage(text) {
        // Escape basic HTML tags to prevent XSS
        const escapedText = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        // Convert **bold** to <strong>
        return escapedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    }

    /**
     * Adds a message to the chat box.
     * @param {string} message - The message content.
     * @param {'user' | 'bot'} sender - The sender of the message.
     * @returns {HTMLElement} The message element that was added.
     */
    function addMessage(message, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', sender);
        messageElement.textContent = message;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }
});
