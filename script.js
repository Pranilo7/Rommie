document.addEventListener('DOMContentLoaded', () => {
    
    // --- Elements ---
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    const searchForm = document.getElementById('searchForm');
    
    // Sections
    const mainContent = document.getElementById('main-content');
    const resultsSection = document.getElementById('results-section');
    const matchesContainer = document.getElementById('matches-container');
    const loader = document.getElementById('loader');
    const backToSearchBtn = document.getElementById('backToSearch');
    const resultsTitle = document.getElementById('results-title');
    const resultsCount = document.getElementById('results-count');

    // API Base URL - detect from current page location
    // You can override this by setting window.API_BASE_OVERRIDE before script loads
    const API_BASE = (() => {
        // Allow manual override (useful for debugging)
        if (window.API_BASE_OVERRIDE) {
            console.log('Using API_BASE_OVERRIDE:', window.API_BASE_OVERRIDE);
            return window.API_BASE_OVERRIDE;
        }
        
        // Get the current path
        const path = window.location.pathname;
        
        // Handle root access (http://localhost/)
        if (path === '/' || path === '') {
            return '/api';
        }
        
        // Remove filename if present (index.html, post-profile.html, etc.)
        let dir = path;
        const lastSlash = path.lastIndexOf('/');
        if (lastSlash > 0) {
            dir = path.substring(0, lastSlash);
        } else {
            dir = '/';
        }
        
        // Build API path
        let apiPath = dir === '/' ? '/api' : dir + '/api';
        
        // Remove double slashes (except at start)
        apiPath = apiPath.replace(/([^:]\/)\/+/g, '$1');
        
        // Debug: log the calculated API base
        console.log('API Base calculated:', apiPath, 'from pathname:', path);
        
        return apiPath;
    })();

    // Debug: Log API base path
    console.log('API Base URL:', API_BASE);
    console.log('Current location:', window.location.href);
    console.log('Current pathname:', window.location.pathname);
    // Ensure fetch sends cookies (PHP session) — helpful when browser blocks storage or defaults differ.
    // This monkey-patches window.fetch to include credentials by default.
    (function() {
        const _fetch = window.fetch;
        window.fetch = function(input, init = {}) {
            init = init || {};
            if (!init.credentials) init.credentials = 'include';
            return _fetch(input, init);
        };
    })();
    
    // If page is opened via file:// the browser won't allow fetch() to root-relative
    // API endpoints — show a clear warning and stop further API calls.
    if (window.location.protocol === 'file:') {
        console.error('Detected file:// protocol — API calls will fail. Open via http://localhost/roomme2/');
        try {
            const warningBar = document.createElement('div');
            warningBar.style.cssText = 'background:#fff4e5;color:#663300;padding:12px;text-align:center;font-weight:600;border-bottom:1px solid #ffd8a8;';
            warningBar.innerHTML = 'Warning: You opened this page using <strong>file://</strong>. Start Apache (XAMPP) and open <a href="http://localhost/roomme2/">http://localhost/roomme2/</a> to enable the API.';
            document.body.insertBefore(warningBar, document.body.firstChild);
        } catch (e) {
            // ignore DOM insertion errors
        }

        // Do not attempt API calls when loaded from file://
        return;
    }

    // Test API connectivity on load
    testAPIConnection();
    
    // Check authentication status on load
    checkAuthStatus();

    // --- 1. Mobile Menu ---
    if(hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // --- 2. Test API Connection ---
    async function testAPIConnection() {
        try {
            const testUrl = `${API_BASE}/test.php`;
            console.log('Testing API connection at:', testUrl);
            const response = await fetch(testUrl);
            
            if (response.ok) {
                const text = await response.text();
                try {
                    const data = JSON.parse(text);
                    console.log('✓ API connection test successful:', data);
                } catch (e) {
                    console.warn('API returned non-JSON:', text.substring(0, 200));
                }
            } else {
                const text = await response.text();
                console.error('✗ API test endpoint returned:', response.status, response.statusText);
                console.error('Response (first 300 chars):', text.substring(0, 300));
                console.error('Full test URL was:', testUrl);
                console.error('Make sure:');
                console.error('1. You are accessing via http://localhost/roomme2/ (not file://)');
                console.error('2. Apache is running in XAMPP');
                console.error('3. Files are in C:\\xampp\\htdocs\\roomme2\\');
            }
        } catch (error) {
            console.error('✗ API connection test failed:', error);
            console.error('Full error:', error.message);
            console.error('Make sure you are accessing via: http://localhost/roomme2/');
            console.error('Check that Apache is running in XAMPP');
            console.error('Try visiting: http://localhost/roomme2/debug_api.html');
        }
    }

    // --- 3. Authentication Functions ---
    async function checkAuthStatus() {
        try {
            const response = await fetch(`${API_BASE}/auth/me.php`);
            if (response.ok) {
                const data = await response.json();
                updateNavForLoggedIn(data.user);
                // If profile exists, render it in the My Profile section
                if (data.profile && data.profile.user_id) {
                    renderMyProfile(data.profile, data.user);
                }
                // If we're on the post-profile page, prefill the form
                initProfilePrefill(data.profile, data.user);
            }
        } catch (error) {
            console.log('Not logged in');
        }
    }

    // Render the logged-in user's profile into the index My Profile section
    function renderMyProfile(profile, user) {
        const section = document.getElementById('my-profile-section');
        const container = document.getElementById('my-profile');
        if (!section || !container) return;
        section.classList.remove('hidden');

        const name = user?.name || 'You';
        const email = user?.email || 'N/A';
        const phone = user?.phone || profile?.phone || 'Not provided';
        const location = profile?.location || 'N/A';
        const bio = profile?.bio || 'No bio provided';
        const tags = profile?.tags ? (typeof profile.tags === 'string' ? JSON.parse(profile.tags) : profile.tags) : [];

        container.innerHTML = `
            <div class="card-left"><div class="avatar"><i class="fas fa-user"></i></div></div>
            <div class="card-mid">
                <h3>${escapeHtml(name)}</h3>
                <div class="contact-line"><i class="fas fa-envelope"></i> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></div>
                <div class="contact-line"><i class="fas fa-phone"></i> ${escapeHtml(phone)}</div>
                <div class="contact-line"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(location)}</div>
                <p class="bio">${escapeHtml(bio)}</p>
                <div class="tags">${tags.map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}</div>
            </div>
        `;
    }

    // If on post-profile page, prefill the form with existing profile (and disable name/email edits)
    function initProfilePrefill(profile, user) {
        const postForm = document.getElementById('postProfileForm');
        if (!postForm) return;

        // If profile exists, populate fields
        if (profile) {
            const nameEl = document.getElementById('profileName');
            const emailEl = document.getElementById('profileEmail');
            const locationEl = document.getElementById('profileLocation');
            const budgetEl = document.getElementById('budgetRange');
            const bioEl = document.getElementById('profileBio');
            const petEl = document.getElementById('prefPet');
            const smokeEl = document.getElementById('prefSmoke');
            const cleanEl = document.getElementById('prefClean');

            if (nameEl && user && user.name) { nameEl.value = user.name; nameEl.disabled = true; }
            if (emailEl && user && user.email) { emailEl.value = user.email; emailEl.disabled = true; }
            if (locationEl && profile.location) locationEl.value = profile.location;
            if (budgetEl && profile.budget) budgetEl.value = profile.budget;
            if (bioEl && profile.bio) bioEl.value = profile.bio;
            if (petEl) petEl.checked = !!profile.pet_friendly;
            if (smokeEl) smokeEl.checked = !!profile.smoke_free;
            if (cleanEl) cleanEl.checked = !!profile.very_clean;

            // Change submit button text to 'Update Profile'
            const submitBtn = postForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.textContent = 'Update Profile';
        }
    }

    function updateNavForLoggedIn(user) {
        const loginBtn = document.getElementById('loginBtn');
        const signupBtn = document.getElementById('signupBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        
        if (loginBtn) loginBtn.classList.add('hidden');
        if (signupBtn) signupBtn.classList.add('hidden');
        if (logoutBtn) {
            logoutBtn.classList.remove('hidden');
            logoutBtn.textContent = `Logout (${user.name})`;
        }
    }
    
    function updateNavForLoggedOut() {
        const loginBtn = document.getElementById('loginBtn');
        const signupBtn = document.getElementById('signupBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (signupBtn) signupBtn.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
    }

    async function logout() {
        try {
            const response = await fetch(`${API_BASE}/auth/logout.php`, {
                method: 'POST'
            });
            const data = await response.json();
            if (data.success) {
                updateNavForLoggedOut();
                location.reload();
            }
        } catch (error) {
            console.error('Logout error:', error);
            // Even if API call fails, update UI
            updateNavForLoggedOut();
            location.reload();
        }
    }
    
    // Add logout button click handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            await logout();
        });
    }

    // --- 3. Search Logic (Real API) ---
    if(searchForm) {
        searchForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const locationSelect = document.getElementById('location-search');
            const selectedLocation = locationSelect.value;
            
            if (!selectedLocation) {
                alert('Please select a location');
                return;
            }

            // Check if logged in
            try {
                const authCheck = await fetch(`${API_BASE}/auth/me.php`);
                if (!authCheck.ok) {
                    alert('Please login to search for roommates');
                    openModal(loginModal);
                    return;
                }
            } catch (error) {
                alert('Please login to search for roommates');
                openModal(loginModal);
                return;
            }
            
            // 1. Hide Home, Show Results Section
            mainContent.classList.add('hidden');
            resultsSection.classList.remove('hidden');
            
            // 2. Update Title
            resultsTitle.innerHTML = `Your Roommate Matches in <span class="highlight">${selectedLocation}</span>`;
            
            // 3. Show Loader, Hide Grid
            loader.classList.remove('hidden');
            matchesContainer.classList.add('hidden');
            matchesContainer.innerHTML = '';

            try {
                const response = await fetch(`${API_BASE}/search.php?location=${encodeURIComponent(selectedLocation)}`);
                
                const responseText = await response.text();
                
                if (!response.ok) {
                    let errorMsg = 'Search failed';
                    try {
                        const errorData = JSON.parse(responseText);
                        errorMsg = errorData.error || errorMsg;
                    } catch (e) {
                        errorMsg = `Error ${response.status}: ${response.statusText}`;
                    }
                    throw new Error(errorMsg);
                }
                
                const data = JSON.parse(responseText);

                loader.classList.add('hidden');
                
                // Check for errors in response
                if (!data || data.error) {
                    matchesContainer.innerHTML = `<p>Error: ${data?.error || 'Unknown error'}. ${data?.error?.includes('profile') ? 'Please create your profile first!' : 'Please try again.'}</p>`;
                    matchesContainer.classList.remove('hidden');
                    if (resultsCount) {
                        resultsCount.textContent = 'Search error';
                    }
                    return;
                }
                
                if (!data.success || !data.results || data.results.length === 0) {
                    matchesContainer.innerHTML = '<p>No matches found in this location. Try another area or create your profile first!</p>';
                    matchesContainer.classList.remove('hidden');
                    if (resultsCount) {
                        resultsCount.textContent = 'No matches found';
                    }
                    return;
                }

                // Update count
                if (resultsCount) {
                    resultsCount.textContent = `Found ${data.count} potential roommate${data.count !== 1 ? 's' : ''} sorted by compatibility`;
                }

                matchesContainer.classList.remove('hidden');
                
                // Generate Cards from API data
                data.results.forEach(person => {
                    const card = document.createElement('div');
                    card.className = 'match-card';
                    
                    // Construct HTML structure
                    card.innerHTML = `
                        <div class="card-left">
                            <div class="avatar"><i class="fas fa-user"></i></div>
                        </div>
                        <div class="card-mid">
                            <h3>
                                ${escapeHtml(person.name)} <span style="font-size:0.8rem; font-weight:400; color:#666; margin-left:5px;">${person.age || ''} years old</span>
                                <span class="${person.matchClass}">${escapeHtml(person.matchLevel)}</span>
                            </h3>
                            <span class="location"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(person.location)}</span>
                            <p class="bio">${escapeHtml(person.bio)}</p>
                            <div class="tags">
                                ${person.tags && person.tags.length > 0 
                                    ? person.tags.map(tag => `<span class="tag">#${escapeHtml(tag)}</span>`).join('') 
                                    : ''}
                            </div>
                        </div>
                        <div class="card-right">
                            <div class="compatibility-box">
                                <span class="score-label">Compatibility</span>
                                <span class="score">${escapeHtml(person.score)}</span>
                            </div>
                            <div class="details-list">
                                <div><span>Noise:</span> <strong>${escapeHtml(person.noise)}</strong></div>
                                <div><span>Tidiness:</span> <strong>${escapeHtml(person.clean)}</strong></div>
                            </div>
                            <button class="btn btn-primary full-width connect-btn" data-user-id="${person.user_id}">View Contact</button>
                        </div>
                    `;
                    matchesContainer.appendChild(card);
                });

                // Add click handlers for Connect buttons - show contact info
                document.querySelectorAll('.connect-btn').forEach(btn => {
                    btn.addEventListener('click', async function() {
                        const userId = this.getAttribute('data-user-id');
                        await showContactInfo(userId);
                    });
                });

            } catch (error) {
                console.error('Search error:', error);
                loader.classList.add('hidden');
                matchesContainer.innerHTML = '<p>Error searching for roommates. Please try again.</p>';
                matchesContainer.classList.remove('hidden');
            }
        });
    }

    // Send connection request
    async function sendConnectionRequest(userId, userName, buttonElement) {
        const message = prompt(`Send a connection request to ${userName}? (Optional message):`) || '';
        
        if (message === null) return; // User cancelled

        buttonElement.disabled = true;
        buttonElement.textContent = 'Sending...';

            try {
                const response = await fetch(`${API_BASE}/connect/send.php`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        to_user_id: parseInt(userId),
                        message: message
                    })
                });

                const responseText = await response.text();

                if (!response.ok) {
                    let errorMsg = 'Failed to send connection request';
                    try {
                        const errorData = JSON.parse(responseText);
                        errorMsg = errorData.error || errorMsg;
                    } catch (e) {
                        errorMsg = `Error ${response.status}: ${response.statusText}`;
                    }
                    throw new Error(errorMsg);
                }

                const data = JSON.parse(responseText);

            if (data.success) {
                buttonElement.textContent = 'Request Sent!';
                buttonElement.style.backgroundColor = '#00a85a';
                buttonElement.disabled = true;
                alert(`Connection request sent to ${userName}!`);
            } else {
                buttonElement.disabled = false;
                buttonElement.textContent = 'Connect';
                alert(data.error || 'Failed to send connection request');
            }
        } catch (error) {
            console.error('Connection request error:', error);
            buttonElement.disabled = false;
            buttonElement.textContent = 'Connect';
            alert('Error sending connection request. Please try again.');
        }
    }

    // Show contact information modal
    async function showContactInfo(userId) {
        const contactModal = document.getElementById('contactModal');
        const contactName = document.getElementById('contactName');
        const contactEmail = document.getElementById('contactEmail');
        const contactPhone = document.getElementById('contactPhone');
        const contactLocation = document.getElementById('contactLocation');
        const contactBio = document.getElementById('contactBio');
        
        if (!contactModal) {
            alert('Contact modal not found');
            return;
        }
        
        // Show modal with loading
        contactName.textContent = 'Loading...';
        contactEmail.textContent = '';
        contactEmail.href = '#';
        contactPhone.textContent = '';
        contactLocation.textContent = '';
        contactBio.textContent = '';
        contactModal.classList.add('active');
        
        try {
            const response = await fetch(`${API_BASE}/profile/get.php?user_id=${userId}`);
            const responseText = await response.text();
            
            if (!response.ok) {
                throw new Error('Failed to load contact information');
            }
            
            const profile = JSON.parse(responseText);
            
            // Populate contact info
            contactName.textContent = profile.name || 'N/A';
            contactEmail.textContent = profile.email || 'N/A';
            if (profile.email) {
                // Open Gmail compose in a new tab for convenience
                const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`;
                contactEmail.href = gmailHref;
                contactEmail.target = '_blank';
                contactEmail.rel = 'noopener noreferrer';
                contactEmail.title = 'Compose in Gmail (opens in new tab)';
            } else {
                contactEmail.href = '#';
                contactEmail.removeAttribute('target');
                contactEmail.removeAttribute('rel');
                contactEmail.title = '';
            }
            contactPhone.textContent = profile.phone || 'Not provided';
            contactLocation.textContent = profile.location || 'N/A';
            contactBio.textContent = profile.bio || 'No bio provided';
            
        } catch (error) {
            console.error('Error loading contact info:', error);
            contactName.textContent = 'Error loading information';
            alert('Failed to load contact information. Please try again.');
        }
    }

    // Helper function to escape HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Back Button Logic
    if(backToSearchBtn) {
        backToSearchBtn.addEventListener('click', () => {
            resultsSection.classList.add('hidden');
            mainContent.classList.remove('hidden');
            window.scrollTo({top: 0, behavior: 'smooth'});
        });
    }

    // --- 4. Modals (Login/Signup) ---
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const closeBtns = document.querySelectorAll('.close');

    function openModal(modal) {
        if(modal) {
            modal.classList.add('active');
            navLinks.classList.remove('active');
        }
    }
    
    if(loginBtn && !loginBtn.onclick) {
        loginBtn.addEventListener('click', (e) => { 
            e.preventDefault(); 
            openModal(loginModal); 
        });
    }
    if(signupBtn) signupBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(signupModal); });

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if(loginModal) loginModal.classList.remove('active');
            if(signupModal) signupModal.classList.remove('active');
        });
    });

    // Close modal when clicking outside
    const contactModal = document.getElementById('contactModal');
    [loginModal, signupModal, contactModal].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        }
    });

    // --- 5. Login Form ---
    const loginForm = document.getElementById('loginForm');
    if(loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const emailInput = loginForm.querySelector('input[type="email"]');
            const passwordInput = loginForm.querySelector('input[type="password"]');
            
            if (!emailInput || !passwordInput) {
                alert('Form error: Please refresh the page and try again.');
                return;
            }
            
            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!email || !password) {
                alert('Please enter both email and password.');
                return;
            }

            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Logging in...';

            try {
                const url = `${API_BASE}/auth/login.php`;
                console.log('Login request URL:', url);
                
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });

                // Read response as text first (can only read once)
                const responseText = await response.text();
                
                // If 404, show helpful error
                if (response.status === 404) {
                    console.error('✗ 404 Error - API endpoint not found!');
                    console.error('Tried to access:', url);
                    console.error('Full URL would be:', window.location.origin + url);
                    console.error('Response was HTML (first 200 chars):', responseText.substring(0, 200));
                    console.error('Solutions:');
                    console.error('1. Make sure you are accessing via: http://localhost/roomme2/');
                    console.error('2. Check Apache is running in XAMPP');
                    console.error('3. Verify files exist at: C:\\xampp\\htdocs\\roomme2\\api\\auth\\login.php');
                    console.error('4. Test directly: http://localhost/roomme2/api/test.php');
                    console.error('5. Use debug page: http://localhost/roomme2/debug_api.html');
                }

                // Check if response is ok
                if (!response.ok) {
                    let errorMessage = 'Login failed';
                    try {
                        const errorData = JSON.parse(responseText);
                        errorMessage = errorData.error || errorMessage;
                    } catch (e) {
                        errorMessage = `Error ${response.status}: ${response.statusText}`;
                    }
                    alert(errorMessage);
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                    return;
                }

                // Parse successful response as JSON
                const data = JSON.parse(responseText);

                if (data.success) {
                    alert('Login successful!');
                    loginModal.classList.remove('active');
                    location.reload();
                } else {
                    alert(data.error || 'Login failed');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            } catch (error) {
                console.error('Login error:', error);
                alert(`Error logging in: ${error.message}. Please check your connection and try again.`);
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }

    // --- 6. Signup Form ---
    const signupForm = document.getElementById('signupForm');
    if(signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const nameInput = signupForm.querySelector('input[type="text"]');
            const emailInput = signupForm.querySelector('input[type="email"]');
            const phoneInput = signupForm.querySelector('input[type="tel"]');
            const roleInput = signupForm.querySelector('select');
            const passwordInput = signupForm.querySelector('input[type="password"]');

            // Validate inputs exist
            if (!nameInput || !emailInput || !roleInput || !passwordInput) {
                alert('Form error: Please refresh the page and try again.');
                return;
            }

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput ? phoneInput.value.trim() : '';
            const role = roleInput.value;
            const password = passwordInput.value;

            // Basic client-side validation
            if (!name || !email || !password || !role) {
                alert('Please fill in all fields.');
                return;
            }

            const submitBtn = signupForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating account...';

            try {
                const url = `${API_BASE}/auth/signup.php`;
                const payload = { name, email, phone, role, password };
                console.log('Signup request URL:', url);
                console.log('Signup payload:', { ...payload, password: '***' });

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                console.log('Signup response status:', response.status, response.statusText);
                
                // If 404, show helpful error
                if (response.status === 404) {
                    console.error('404 Error - API endpoint not found!');
                    console.error('Tried to access:', url);
                    console.error('Make sure:');
                    console.error('1. You are accessing via http://localhost/roomme2/ (not file://)');
                    console.error('2. Apache is running in XAMPP');
                    console.error('3. Files are in C:\\xampp\\htdocs\\roomme2\\');
                    console.error('4. Test this URL directly:', url.replace('/auth/signup.php', '/test.php'));
                }

                // Read response as text first (can only read once)
                const responseText = await response.text();

                // Check if response is ok
                if (!response.ok) {
                    // Try to parse as JSON to get error message
                    let errorMessage = 'Signup failed';
                    try {
                        const errorData = JSON.parse(responseText);
                        errorMessage = errorData.error || errorMessage;
                        console.error('Signup error response:', errorData);
                    } catch (e) {
                        // If JSON parsing fails, use status text
                        console.error('Non-JSON error response:', responseText);
                        errorMessage = `Error ${response.status}: ${response.statusText}`;
                    }
                    alert(errorMessage);
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                    return;
                }

                // Parse successful response as JSON
                const data = JSON.parse(responseText);
                console.log('Signup success:', data);

                if (data.success) {
                    alert('Account created successfully!');
        signupModal.classList.remove('active');
                    location.reload();
                } else {
                    alert(data.error || 'Signup failed');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            } catch (error) {
                console.error('Signup error:', error);
                alert(`Error creating account: ${error.message}. Please check your connection and try again.`);
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }

    // --- 7. Post Profile Page Logic ---
    const slider = document.getElementById('budgetRange');
    const budgetVal = document.getElementById('budgetVal');
    const bioInput = document.getElementById('profileBio');
    const bioCount = document.getElementById('bioCount');
    const postProfileForm = document.getElementById('postProfileForm');

    // Update Slider Value
    if(slider && budgetVal) {
        slider.addEventListener('input', () => {
            budgetVal.textContent = slider.value;
        });
    }

    // Update Bio Count
    if(bioInput && bioCount) {
        bioInput.addEventListener('input', () => {
            bioCount.textContent = `${bioInput.value.length} chars`;
            if(bioInput.value.length < 8) bioCount.style.color = "red";
            else bioCount.style.color = "green";
        });
    }

    // Post Profile Submit
    if(postProfileForm) {
        postProfileForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Check authentication
            try {
                const authCheck = await fetch(`${API_BASE}/auth/me.php`);
                if (!authCheck.ok) {
                    alert('Please login to post a profile');
                    window.location.href = 'index.html';
                    return;
                }
            } catch (error) {
                alert('Please login to post a profile');
                window.location.href = 'index.html';
                return;
            }

            if(bioInput.value.length < 8) {
                alert("Bio is too short!");
                return;
            }

            // Note: Name and email come from authenticated user session
            const locationInput = document.getElementById('profileLocation');
            const petCheckbox = document.getElementById('prefPet');
            const smokeCheckbox = document.getElementById('prefSmoke');
            const cleanCheckbox = document.getElementById('prefClean');

            const profileData = {
                location: locationInput.value,
                budget: parseInt(slider.value),
                bio: bioInput.value,
                pet_friendly: petCheckbox.checked,
                smoke_free: smokeCheckbox.checked,
                very_clean: cleanCheckbox.checked,
                tags: [] // Can be extended later
            };

            const submitBtn = postProfileForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Posting...';

            try {
                const response = await fetch(`${API_BASE}/profile/create.php`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(profileData)
                });

                const responseText = await response.text();

                if (!response.ok) {
                    let errorMsg = 'Failed to post profile';
                    try {
                        const errorData = JSON.parse(responseText);
                        errorMsg = errorData.error || errorMsg;
                    } catch (e) {
                        errorMsg = `Error ${response.status}: ${response.statusText}`;
                    }
                    alert(errorMsg);
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                    return;
                }

                const data = JSON.parse(responseText);

                if (data.success) {
            alert("✅ Profile Posted Successfully!");
            postProfileForm.reset();
            if(slider) { slider.value = 5000; budgetVal.textContent = "5000"; }
            if(bioCount) bioCount.textContent = "0 chars";
                    window.location.href = 'index.html';
                } else {
                    alert(data.error || 'Failed to post profile');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            } catch (error) {
                console.error('Profile post error:', error);
                alert(`Error posting profile: ${error.message}. Please try again.`);
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }

    // --- 8. AJAX Polling for Connection Requests (if on a notifications page) ---
    // This can be extended if you add a notifications page
    let pollingInterval = null;
    
    function startPolling() {
        if (pollingInterval) return;
        
        pollingInterval = setInterval(async () => {
            try {
                const response = await fetch(`${API_BASE}/connect/list.php?status=pending`);
                if (response.ok) {
                    const data = await response.json();
                    // Update UI with new requests
                    // This is a placeholder - extend as needed
                }
            } catch (error) {
                console.error('Polling error:', error);
            }
        }, 5000); // Poll every 5 seconds
    }

});
