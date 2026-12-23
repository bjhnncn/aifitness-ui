// Contact Us is now submitted to the Java BFF/Service instead of formspree.io.
// See JAVA_BFF_SPEC.md for POST /api/contact.
document.getElementById('contactForm').addEventListener('submit', function(event) {
    event.preventDefault();

    var emailInput = document.querySelector('input[name="email"]');
    var messageInput = document.querySelector('textarea[name="message"]');
    var contactMessageElement = document.getElementById('contactMessage');
    var email = emailInput.value;
    var message = messageInput.value;

    if (email === '' || message === '') {
        alert('Please fill in all fields.');
        return;
    }

    fetch(`${APP_CONFIG.BFF_BASE_URL}/contact`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email, message: message }),
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(() => {
        contactMessageElement.style.color = 'green';
        contactMessageElement.textContent = 'Thanks! Your message has been sent.';
        emailInput.value = '';
        messageInput.value = '';
    })
    .catch(error => {
        console.error('Error:', error);
        contactMessageElement.style.color = 'red';
        contactMessageElement.textContent = 'Failed to send your message. Please try again.';
    });
});
