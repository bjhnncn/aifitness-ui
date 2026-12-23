document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('signupForm');
    const successMessage = document.getElementById('successMessage');
    
    form.addEventListener('submit', function(event) {
        event.preventDefault(); // Prevent the default form submission
        
        // Validate email format
        const email = document.getElementById('email').value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Invalid email format.');
            return;
        }
        
        // Gather form data
        const data = {
            username: document.getElementById('username').value,
            email: email,
            phone: document.getElementById('phone').value,
            password: document.getElementById('password').value
        };

        // Registration is now handled by the Java BFF/Service instead of
        // sheetdb.io. See JAVA_BFF_SPEC.md for POST /api/auth/register.
        fetch(`${APP_CONFIG.BFF_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            // Hide form and show success message
            form.style.display = 'none';
            successMessage.style.display = 'block';
            setTimeout(function() {
                window.location.href = 'index1.html'; // Redirect to home page
            }, 3000); // Wait 3 seconds before redirecting
        })
        .catch((error) => {
            console.error('Error:', error);
            alert('Failed to submit data. Please try again.');
        });
    });
});

function redirectToRegister() {
    window.location.href = 'login.html';
}
