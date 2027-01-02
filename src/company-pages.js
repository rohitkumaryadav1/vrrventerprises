export function renderCompanyPage(section, type, { phone, email, wa, pdf, faq }) {
  const about = type === 'about';
  section.dataset.page = type;
  section.innerHTML = about ? `
    <div class="company-hero"><small>VRRV ENTERPRISES · NEW DELHI · SINCE 1996</small><h1>Made for the art<br>of <em>display.</em></h1><p>Mannequins, dress forms and display solutions for retailers, brands and institutions.</p></div>
    <div class="page-content">
    <div class="company-split"><div><small>01 / OUR STORY</small><h2>Display with purpose.</h2><p>Since 1996, our New Delhi team has supplied mannequins, dress forms, sizing dummies and displays. We work with you on dimensions, finishes and prototypes through to production and delivery.</p><a class="company-link" href="#list">Explore the catalogue →</a></div><img src="/home/showroom-editorial-1000.webp" alt="Mannequin showroom display"></div>
    <small>02 / OUR APPROACH</small><h2>From concept to delivery.</h2><div class="company-cards"><div><small>01</small><h3>Dimensions</h3><p>Discuss the size and display requirements for your project.</p></div><div><small>02</small><h3>Finishes & prototypes</h3><p>Work with our team on finishes and prototypes.</p></div><div><small>03</small><h3>Production & delivery</h3><p>Coordinate production and delivery with our team.</p></div></div>
    <div class="company-split company-resources"><div><small>03 / RESOURCES</small><h2>Brochures</h2>${pdf.map(([url,title])=>`<p><a href="${url}" target="_blank" rel="noopener">${title} ↗</a></p>`).join('')}</div><div><h2>Frequently asked questions</h2>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div>
    <div class="company-end"><h2>Have a display project in mind?</h2><a class="company-action" href="#contact">Get in touch →</a></div></div>` : `
    <div class="company-hero"><small>VRRV ENTERPRISES · CONTACT</small><h1>Let's talk <em>display.</em></h1><p>Tell us about your requirements, from a single model to a display project.</p></div>
    <div class="page-content">
    <div class="company-split company-contact"><div><small>01 / GET IN TOUCH</small><h2>Speak with our team.</h2><p>New Delhi, India</p><div class="company-contact-line"><small>PHONE</small><a href="tel:+${phone}">+91 98186 81674</a></div><div class="company-contact-line"><small>EMAIL</small><a href="mailto:${email}">${email}</a></div><a class="company-action" href="${wa('Hello VRRV, I would like to discuss a display project.')}">Chat on WhatsApp ↗</a></div>
    <form class="company-form"><small>02 / PROJECT ENQUIRY</small><h2>Tell us what you need.</h2><label>Your name<input name="name" autocomplete="name" required></label><label>Email address<input name="email" type="email" autocomplete="email" required></label><label>Product or project<input name="project" placeholder="Model code or display requirement" required></label><label>Message<textarea name="message" rows="5" required></textarea></label><button class="company-action" type="submit">Continue on WhatsApp ↗</button><p class="company-note">Your enquiry opens in WhatsApp for you to review and send.</p></form></div>
    <div class="company-end"><h2>Explore our collection.</h2><a class="company-action" href="#list">Browse models →</a></div></div>`;
  if (!about) section.querySelector('form').onsubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    location.href = wa(`Hello VRRV, I would like to enquire.\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nProject: ${data.get('project')}\nMessage: ${data.get('message')}`);
  };
}
