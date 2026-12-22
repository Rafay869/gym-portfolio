// Shared mobile navigation
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        menuToggle.classList.toggle('open');
        const isOpen = navLinks.classList.contains('active');
        menuToggle.textContent = isOpen ? '×' : '☰';
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuToggle.classList.remove('open');
            menuToggle.textContent = '☰';
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'Open navigation menu');
        });
    });
}

// Shared navbar scroll state
const navbar = document.querySelector('.navbar');
if (navbar) {
    const updateNavbarScrollState = () => navbar.classList.toggle('scrolled', window.scrollY > 50);
    window.addEventListener('scroll', updateNavbarScrollState, { passive: true });
    updateNavbarScrollState();
}

// Active navbar highlight for hash sections
const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
const hashSections = document.querySelectorAll('#home, #programs, #trainers, #gallery, #calculators, #pricing, #faq, #contact');
if (sectionLinks.length && hashSections.length && 'IntersectionObserver' in window) {
    const activeSectionObserver = new IntersectionObserver(entries => {
        const visible = entries
            .filter(entry => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        sectionLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${visible.target.id}`);
        });
    }, {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0, 0.12, 0.25, 0.5]
    });
    hashSections.forEach(section => activeSectionObserver.observe(section));
}

// Shared scroll reveal animation
const revealElements = document.querySelectorAll('.reveal');
if (revealElements.length && 'IntersectionObserver' in window) {
    const revealOnScroll = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealOnScroll.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealElements.forEach(el => revealOnScroll.observe(el));
} else {
    revealElements.forEach(el => el.classList.add('visible'));
}

// Shared scroll-to-top button
const scrollTopBtn = document.getElementById('scrollTopBtn');
if (scrollTopBtn) {
    const updateScrollTopButton = () => scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    window.addEventListener('scroll', updateScrollTopButton, { passive: true });
    updateScrollTopButton();
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// Home stats counter
const statNumbers = document.querySelectorAll('.stat-number');
const statsBar = document.querySelector('.stats-bar');
let statsAnimated = false;

if (statsBar && statNumbers.length && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting || statsAnimated) return;
            statsAnimated = true;
            statNumbers.forEach(element => {
                const target = Number(element.dataset.target);
                const suffix = element.dataset.suffix || '';
                const duration = 1600;
                const startTime = performance.now();
                const updateCounter = currentTime => {
                    const progress = Math.min((currentTime - startTime) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    element.textContent = `${Math.round(target * eased)}${suffix}`;
                    if (progress < 1) requestAnimationFrame(updateCounter);
                };
                requestAnimationFrame(updateCounter);
            });
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.45 });
    statsObserver.observe(statsBar);
}

// Fitness tool tabs
const toolTabs = document.querySelectorAll('.tool-tab');
const toolPanels = document.querySelectorAll('.tool-panel');

if (toolTabs.length && toolPanels.length) {
    toolTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            toolTabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            toolPanels.forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');
            const panel = document.getElementById(tab.dataset.tool);
            if (panel) panel.classList.add('active');
        });
    });
}

// BMI calculator
const bmiForm = document.getElementById('bmiTool');
const bmiResult = document.getElementById('bmiResult');
if (bmiForm && bmiResult) {
    bmiForm.addEventListener('submit', event => {
        event.preventDefault();
        const weight = parseFloat(document.getElementById('bmiWeight')?.value);
        const heightCm = parseFloat(document.getElementById('bmiHeight')?.value);
        bmiResult.classList.remove('validation-error');
        if (!Number.isFinite(weight) || !Number.isFinite(heightCm) || weight <= 0 || heightCm <= 0) {
            bmiResult.textContent = 'Please enter a valid weight and height.';
            bmiResult.classList.add('validation-error');
            bmiResult.classList.remove('hidden');
            return;
        }
        if (weight < 25 || weight > 250) {
            bmiResult.textContent = 'Weight must be between 25 kg and 250 kg.';
            bmiResult.classList.add('validation-error');
            bmiResult.classList.remove('hidden');
            return;
        }
        if (heightCm < 100 || heightCm > 240) {
            bmiResult.textContent = 'Height must be between 100 cm and 240 cm.';
            bmiResult.classList.add('validation-error');
            bmiResult.classList.remove('hidden');
            return;
        }
        const bmi = (weight / ((heightCm / 100) ** 2)).toFixed(1);
        let note = '';
        if (bmi < 18.5) note = 'Underweight — Focus on Muscle Gain.';
        else if (bmi < 24.9) note = 'Normal — Ideal for Strength & Conditioning.';
        else if (bmi < 29.9) note = 'Overweight — HIIT + Strength recommended.';
        else note = 'Obese — Start with consistent Cardio & Coaching.';
        bmiResult.innerHTML = `Your BMI: <span>${bmi}</span><br>${note}`;
        bmiResult.classList.remove('hidden');
    });
}

// Calorie calculator
const calorieForm = document.getElementById('calorieTool');
const calorieResult = document.getElementById('calorieResult');
if (calorieForm && calorieResult) {
    calorieForm.addEventListener('submit', event => {
        event.preventDefault();
        const age = parseFloat(document.getElementById('calAge')?.value);
        const gender = document.getElementById('calGender')?.value;
        const weight = parseFloat(document.getElementById('calWeight')?.value);
        const height = parseFloat(document.getElementById('calHeight')?.value);
        const activity = parseFloat(document.getElementById('calActivity')?.value);
        calorieResult.classList.remove('validation-error');
        if (!Number.isFinite(age) || !Number.isFinite(weight) || !Number.isFinite(height) || !activity) {
            calorieResult.textContent = 'Please enter valid age, weight, and height values.';
            calorieResult.classList.add('validation-error');
            calorieResult.classList.remove('hidden');
            return;
        }
        if (age < 12 || age > 100) {
            calorieResult.textContent = 'Age must be between 12 and 100 years.';
            calorieResult.classList.add('validation-error');
            calorieResult.classList.remove('hidden');
            return;
        }
        if (weight < 25 || weight > 250) {
            calorieResult.textContent = 'Weight must be between 25 kg and 250 kg.';
            calorieResult.classList.add('validation-error');
            calorieResult.classList.remove('hidden');
            return;
        }
        if (height < 100 || height > 240) {
            calorieResult.textContent = 'Height must be between 100 cm and 240 cm.';
            calorieResult.classList.add('validation-error');
            calorieResult.classList.remove('hidden');
            return;
        }
        let bmr = (10 * weight) + (6.25 * height) - (5 * age);
        bmr += gender === 'male' ? 5 : -161;
        const maintain = Math.round(bmr * activity);
        const fatLoss = maintain - 400;
        const muscleGain = maintain + 300;
        calorieResult.innerHTML = `Maintenance: <span>${maintain} kcal/day</span><br>Fat Loss: ~${fatLoss} kcal | Muscle Gain: ~${muscleGain} kcal`;
        calorieResult.classList.remove('hidden');
    });
}

// Protein calculator
const proteinForm = document.getElementById('proteinTool');
const proteinResult = document.getElementById('proteinResult');
if (proteinForm && proteinResult) {
    proteinForm.addEventListener('submit', event => {
        event.preventDefault();
        const weight = parseFloat(document.getElementById('proteinWeight')?.value);
        const goal = document.getElementById('proteinGoal')?.value;
        proteinResult.classList.remove('validation-error');
        if (!weight || weight <= 0 || !goal) {
            proteinResult.textContent = 'Please enter your weight and goal.';
            proteinResult.classList.add('validation-error');
            proteinResult.classList.remove('hidden');
            return;
        }
        if (weight < 25 || weight > 250) {
            proteinResult.textContent = 'Weight must be between 25 kg and 250 kg.';
            proteinResult.classList.add('validation-error');
            proteinResult.classList.remove('hidden');
            return;
        }
        let range;
        if (goal === 'Fat Loss') range = [1.6, 2.2];
        else if (goal === 'Muscle Gain') range = [1.8, 2.4];
        else range = [1.2, 1.6];
        const low = Math.round(weight * range[0]);
        const high = Math.round(weight * range[1]);
        proteinResult.innerHTML = `Recommended range: <span>${low}–${high} g/day</span><br>${goal} target`;
        proteinResult.classList.remove('hidden');
    });
}

// FAQ accordion
const faqItems = document.querySelectorAll('.faq-item');
if (faqItems.length) {
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (!question) return;
        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            faqItems.forEach(faq => {
                faq.classList.remove('open');
                const faqQuestion = faq.querySelector('.faq-question');
                const faqMark = faq.querySelector('.faq-question span');
                if (faqQuestion) faqQuestion.setAttribute('aria-expanded', 'false');
                if (faqMark) faqMark.textContent = '+';
            });
            if (!isOpen) {
                item.classList.add('open');
                question.setAttribute('aria-expanded', 'true');
                const mark = question.querySelector('span');
                if (mark) mark.textContent = '−';
            }
        });
    });
}

// Monthly / quarterly pricing
const billingOptions = document.querySelectorAll('.billing-option');
const pricingAmounts = document.querySelectorAll('.price[data-monthly]');
const savingBadges = document.querySelectorAll('.saving-badge');
let selectedBilling = 'Monthly';

const updatePricing = billing => {
    selectedBilling = billing === 'quarterly' ? 'Quarterly' : 'Monthly';
    const isQuarterly = selectedBilling === 'Quarterly';
    billingOptions.forEach(option => {
        const active = option.dataset.billing === billing;
        option.classList.toggle('active', active);
        option.setAttribute('aria-pressed', String(active));
    });
    pricingAmounts.forEach(amount => {
        const strong = amount.querySelector('strong');
        const suffix = amount.querySelector('span');
        if (strong) strong.textContent = `Rs. ${Number(isQuarterly ? amount.dataset.quarterly : amount.dataset.monthly).toLocaleString('en-PK')}`;
        if (suffix) suffix.textContent = isQuarterly ? '/3mo' : '/mo';
    });
    savingBadges.forEach(badge => { badge.hidden = !isQuarterly; });
    const billingInput = document.getElementById('memberBilling');
    if (billingInput) billingInput.value = selectedBilling;
};

if (billingOptions.length) {
    billingOptions.forEach(option => option.addEventListener('click', () => updatePricing(option.dataset.billing)));
}

// Plan pre-selection and join form
const planButtons = document.querySelectorAll('.choose-plan-btn');
const memberPlanSelect = document.getElementById('memberPlan');
const memberBillingInput = document.getElementById('memberBilling');
const billingSelectionText = document.getElementById('billingSelection');

const requestedPlan = new URLSearchParams(window.location.search).get('plan');
if (requestedPlan && memberPlanSelect) {
    memberPlanSelect.value = requestedPlan;
    if (billingSelectionText) billingSelectionText.textContent = `${requestedPlan} — Monthly plan selected`;
    if (memberBillingInput) memberBillingInput.value = 'Monthly';
}

planButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (memberPlanSelect) memberPlanSelect.value = button.dataset.plan;
        if (memberBillingInput) memberBillingInput.value = selectedBilling;
        if (billingSelectionText) billingSelectionText.textContent = `${button.dataset.plan} — ${selectedBilling} plan selected`;
        const contactForm = document.getElementById('joinForm');
        if (contactForm) {
            contactForm.classList.remove('plan-selected');
            void contactForm.offsetWidth;
            contactForm.classList.add('plan-selected');
            window.setTimeout(() => contactForm.classList.remove('plan-selected'), 1800);
        }
    });
});

const joinForm = document.getElementById('joinForm');
const formMessage = document.getElementById('formMessage');
if (joinForm && formMessage) {
    joinForm.addEventListener('submit', event => {
        event.preventDefault();
        const name = document.getElementById('memberName')?.value.trim();
        const phone = document.getElementById('memberPhone')?.value.trim();
        const goal = document.getElementById('memberGoal')?.value;
        const plan = document.getElementById('memberPlan')?.value;
        const billing = document.getElementById('memberBilling')?.value;
        const confirmation = `Welcome, ${name}! Your ${billing} ${plan} free trial for ${goal} is booked. We'll message you soon.`;
        const whatsappText = `Name: ${name}\nPhone: ${phone}\nGoal: ${goal}\nSelected Plan: ${plan} (${billing})`;
        const whatsappUrl = `https://wa.me/923000000000?text=${encodeURIComponent(whatsappText)}`;

        const confirmationText = document.createElement('span');
        confirmationText.textContent = confirmation;
        const lineBreak = document.createElement('br');
        const whatsappLink = document.createElement('a');
        whatsappLink.className = 'whatsapp-send-btn';
        whatsappLink.href = whatsappUrl;
        whatsappLink.target = '_blank';
        whatsappLink.rel = 'noopener noreferrer';
        whatsappLink.textContent = 'Send Details on WhatsApp';

        formMessage.replaceChildren(confirmationText, lineBreak, whatsappLink);
        formMessage.classList.remove('hidden');
        joinForm.reset();
        if (billingSelectionText) billingSelectionText.textContent = '';
    });
}
