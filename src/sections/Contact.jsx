import { Button, Description, FieldError, Fieldset, Form, Input, Label, Surface, TextArea, TextField } from '@heroui/react'
import { useState } from 'react'
import Section from '../components/Section'

// Web3Forms emails each submission to the address the key was made for. The key
// is meant to be public. Set it in .env.local, and in the host's settings:
// VITE_WEB3FORMS_KEY=your-access-key
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY

const SERVICES = ['UI/UX Design', 'Marketing & PR', 'Other']

// Spaces alone don't count toward a field's length.
const atLeast = (length, name) => (value) => (value.trim().length < length ? `${name} must be at least ${length} characters` : null)

function Contact() {
  const [status, setStatus] = useState('idle') // idle, sending, sent or failed

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    setStatus('sending')

    try {
      if (!ACCESS_KEY) throw new Error('VITE_WEB3FORMS_KEY is not set')
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...values,
          access_key: ACCESS_KEY,
          subject: `New project enquiry from ${values.name}`,
          from_name: 'cognitiv website',
        }),
        signal: AbortSignal.timeout(15000),
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message)
      form.reset()
      setStatus('sent')
    } catch (error) {
      // The form keeps what was typed, so nothing is lost.
      console.error(error)
      setStatus('failed')
    }
  }

  return (
    <Section id="contact" aria-labelledby="contact-title" className="min-h-0! pt-8! pb-16! md:pt-20! md:pb-48!">
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center">
        <h2 id="contact-title" className="mask-b-from-45% mask-b-to-120% text-center text-[min(130px,11vw)] leading-tight font-bold tracking-[-0.04em] whitespace-nowrap">
          Let&rsquo;s Talk
        </h2>
        <p className="mt-1 text-center text-base sm:mt-2 sm:text-lg">Tell us about your project.</p>
        <Surface className="contact-card mt-5 w-full rounded-2xl p-4 sm:mt-10 sm:rounded-3xl sm:p-8">
          <Form onSubmit={handleSubmit} onReset={() => setStatus('idle')}>
            <Fieldset className="w-full">
              <Fieldset.Legend className="w-full text-center text-base sm:text-lg">Enter your details</Fieldset.Legend>
              <Fieldset.Group className="mt-4 grid gap-2.5 space-y-0! sm:mt-8 sm:gap-4 sm:grid-cols-2">
                <TextField isRequired name="name" autoComplete="name" maxLength={100} validate={atLeast(2, 'Name')}>
                  <Label>Name</Label>
                  <Input placeholder="John Doe" variant="secondary" />
                  <FieldError />
                </TextField>
                <TextField isRequired name="email" type="email" autoComplete="email" maxLength={200}>
                  <Label>Email</Label>
                  <Input placeholder="john@example.com" variant="secondary" />
                  <FieldError />
                </TextField>
                <TextField name="phone" type="tel" autoComplete="tel" maxLength={40}>
                  <Label>Phone or WhatsApp</Label>
                  <Input placeholder="Optional" variant="secondary" />
                </TextField>
                <TextField name="company" autoComplete="organization" maxLength={150}>
                  <Label>Company or brand</Label>
                  <Input placeholder="Optional" variant="secondary" />
                </TextField>
                {/* A plain dropdown, dressed like the inputs. */}
                <div className="textfield" data-required="true">
                  <label className="label" htmlFor="contact-service">
                    Service
                  </label>
                  <select id="contact-service" className="input input--secondary h-9" name="service" defaultValue="" required>
                    <option value="" disabled>
                      Choose a service
                    </option>
                    {SERVICES.map((service) => (
                      <option key={service} value={service} className="bg-surface text-surface-foreground">
                        {service}
                      </option>
                    ))}
                  </select>
                </div>
                <TextField name="budget" maxLength={100}>
                  <Label>Budget</Label>
                  <Input placeholder="Optional" variant="secondary" />
                </TextField>
                <TextField isRequired className="sm:col-span-2" name="message" maxLength={3000} validate={atLeast(10, 'Project details')}>
                  <Label>Project details</Label>
                  <TextArea className="min-h-20 resize-y sm:min-h-32" placeholder="Tell us what you need..." variant="secondary" />
                  <Description>Minimum 10 characters</Description>
                  <FieldError />
                </TextField>
              </Fieldset.Group>

              {/* A trap for spam bots. People never see it, so only a bot ticks it. */}
              <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

              <Fieldset.Actions>
                <Button type="submit" isPending={status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : 'Send'}
                </Button>
                <Button type="reset" variant="tertiary" isDisabled={status === 'sending'}>
                  Clear
                </Button>
              </Fieldset.Actions>

              {/* Always on the page, so screen readers hear it change. */}
              <p role="status" className="text-sm font-semibold empty:-mt-6">
                {status === 'sent' && 'Thanks, your message has been sent. We’ll get back to you soon.'}
                {status === 'failed' && 'Sorry, your message couldn’t be sent. Please try again.'}
              </p>
            </Fieldset>
          </Form>
        </Surface>
      </div>
    </Section>
  )
}

export default Contact
