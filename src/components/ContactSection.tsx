import { FormEvent, useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';

export function ContactSection() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setContact('');
    setMessage('');
  };

  return (
    <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 flex flex-col gap-5">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
            Visit &amp; Connect
          </span>
          <h2 className="font-headline text-headline-lg text-light-on-surface">
            Need Sizing Advice or Order Help?
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Our footwear specialists are available Monday to Saturday, 10:00 AM – 7:00 PM IST.
          </p>
          <div className="flex flex-col gap-3 pt-2">
            <div className="flex items-center gap-3 text-light-on-surface">
              <MapPin className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="font-body text-body-md">
                42 Linking Road, Bandra West, Mumbai 400050
              </span>
            </div>
            <div className="flex items-center gap-3 text-light-on-surface">
              <Phone className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="font-mono text-mono-md tabular-nums">+91 22 4890 3120</span>
            </div>
            <div className="flex items-center gap-3 text-light-on-surface">
              <Mail className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="font-body text-body-md">care@goodluckshoemart.in</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 sm:p-8 shadow-sm flex flex-col gap-4"
        >
          <h3 className="font-headline text-headline-md text-light-on-surface">Send a Message</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Your Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="Rohan Kapoor"
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Email or Phone</span>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => {
                  setContact(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="rohan@domain.in"
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Message</span>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (submitted) setSubmitted(false);
              }}
              placeholder="Ask about sizing, leather care, or bulk orders..."
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            {submitted ? (
              <span role="status" className="font-body text-body-sm text-success">
                Message received. We will reply within 4 business hours.
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="ml-auto px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              Send Inquiry
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
