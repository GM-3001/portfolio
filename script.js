
// set year
document.getElementById('year').textContent = new Date().getFullYear();

// set CSS header height var (used for full-screen hero calc)
const header = document.querySelector('header');
const setHeaderVar = () => {
    const h = header.offsetHeight || 96;
    document.documentElement.style.setProperty('--header-h', h + 'px');
};
setHeaderVar();
window.addEventListener('resize', setHeaderVar);

// hero cover behaviour: start as cover, shrink when user scrolls
const hero = document.querySelector('.hero');

// sticky nav links with header offset
const headerHeight = () => header.offsetHeight + 12; // extra gap
document.querySelectorAll('nav a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight();
        window.scrollTo({ top, behavior: 'smooth' });
        // set active class
        document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
        link.classList.add('active');
    });
});

// reveal animations for sections + project cards
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
    });
}, { threshold: 0.18 });
document.querySelectorAll('.reveal, .card').forEach(el => revealObserver.observe(el));

// project card behaviour (ripple + open link)
document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; const y = e.clientY - rect.top;
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute'; ripple.style.borderRadius = '50%'; ripple.style.transform = 'translate(-50%,-50%) scale(0.2)';
        ripple.style.left = x + 'px'; ripple.style.top = y + 'px';
        ripple.style.width = ripple.style.height = Math.max(rect.width, rect.height) * 1.6 + 'px';
        ripple.style.background = 'radial-gradient(circle at center, rgba(255,255,255,0.06), rgba(255,255,255,0.02) 40%, transparent 60%)';
        ripple.style.opacity = '1'; ripple.style.transition = 'opacity .6s ease, transform .6s ease';
        ripple.style.pointerEvents = 'none'; ripple.style.zIndex = 5;
        card.appendChild(ripple);
        requestAnimationFrame(() => { ripple.style.transform = 'translate(-50%,-50%) scale(1)'; ripple.style.opacity = '0'; });
        setTimeout(() => ripple.remove(), 700);
        const link = card.dataset.link;
        if (link) window.open(link, '_blank');
    });
    card.addEventListener('keydown', e => { if (e.key === 'Enter') card.click(); });
});

// contact form: animate send button (liquid + plane) then fallback to mailto
const form = document.getElementById('contactForm');
const sendBtn = document.getElementById('sendBtn');
if (form && sendBtn) {
    form.addEventListener('submit', e => {
        e.preventDefault();
        // simple validation
        if (!form.name.value.trim() || !form.email.value.trim() || !form.message.value.trim()) return;

        // trigger animation
        sendBtn.classList.add('sending');
        const textEl = sendBtn.querySelector('.btn-text');
        textEl.textContent = 'Sending...';

        // prepare mailto
        const name = encodeURIComponent(form.name.value.trim());
        const email = encodeURIComponent(form.email.value.trim());
        const msg = encodeURIComponent(form.message.value.trim());
        const subject = encodeURIComponent('Contact from portfolio – ' + (name || email));
        const body = encodeURIComponent('Name: ' + (name || '') + '\nEmail: ' + (email || '') + '\n\n') + '%0D%0A' + msg;

        // after short delay update text to Sent!
        setTimeout(() => { textEl.textContent = 'Sent!'; }, 650);

        // open mail client a bit later so plane animation is visible
        setTimeout(() => { window.location.href = `mailto:youremail@example.com?subject=${subject}&body=${body}`; }, 900);

        // reset button state after animation completes
        setTimeout(() => { sendBtn.classList.remove('sending'); textEl.textContent = 'Send message'; }, 2600);
    });

    // ensure shimmer isn't visible when not hovered (extra safety)
    sendBtn.addEventListener('mouseleave', () => { if (!sendBtn.classList.contains('sending')) sendBtn.style.setProperty('opacity', '1'); });
}

// mark nav active based on scroll position
const sections = Array.from(document.querySelectorAll('section[id]'));
window.addEventListener('scroll', () => {
    const y = window.scrollY + header.offsetHeight + 6;
    let current = sections[0];
    for (const s of sections) { if (s.offsetTop <= y) current = s; }
    document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
    const activeLink = document.querySelector(`nav a[href="#${current.id}"]`);
    if (activeLink) activeLink.classList.add('active');
});

// ensure cover state calculated on load after fonts/images
window.addEventListener('load', () => { setHeaderVar(); updateHeroState(); });

