import type { ReactNode } from 'react';
import { Link } from 'react-router';

import ContentContainer from '@/components/ContentContainer';
import MinimalNav from '@/components/MinimalNav';
import PageHeader from '@/components/PageHeader';
import { CONTACT, ROUTES, SECTIONS } from '@/utils/constants';
import { privacyConfig as privacy, siteConfig } from '@/utils/siteConfig';

import styles from './styles.module.scss';

/** Details the team still has to fill in before launch. */
function Placeholder({ value, children }: { value: string; children: ReactNode }) {
  if (value) return value;
  return <mark className={styles.placeholder}>{children}</mark>;
}

const emailLink = (
  <a href={`mailto:${CONTACT.email}`} className={styles.email}>
    {CONTACT.email}
  </a>
);

export default function Privacy() {
  const showNames = privacy.names || privacy.showPlaceholders;
  const showAddress = privacy.address || privacy.showPlaceholders;
  const showRetention = privacy.retention || privacy.showPlaceholders;
  const showAuthority = privacy.authority || privacy.showPlaceholders;
  // Each form sends to its own Google Sheet once that sheet is linked, and opens an email draft until then.
  const reviewBySheet = Boolean(siteConfig.profileReviewEndpoint);
  const lessonsBySheet = Boolean(siteConfig.germanLessonsEndpoint);
  const sheetForms = reviewBySheet && lessonsBySheet
    ? 'the forms you send on this site and keeps them'
    : `the ${reviewBySheet ? 'profile-review' : 'German lessons'} form and keeps it`;
  const draftForm = !reviewBySheet && !lessonsBySheet
    ? 'The form'
    : `The ${reviewBySheet ? 'German lessons' : 'profile-review'} form`;
  // Kept as elements so the sentences below can stay on short lines without
  // splitting a space into its own text node. That shift moves the highlight.
  const names = <Placeholder value={privacy.names}>[registered business name]</Placeholder>;
  const retention = <Placeholder value={privacy.retention}>[confirmed enquiry retention period]</Placeholder>;
  const authority = (
    <Placeholder value={privacy.authority}>[relevant data protection authority]</Placeholder>
  );

  return (
    <>
      <MinimalNav back={{ to: ROUTES.home, label: 'Back to the site' }} />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <ContentContainer width="prose">
        <article className={styles.article}>
          <PageHeader
            variant="regular"
            title="Privacy note"
            introduction="This page explains what stays in your browser and what happens to the details you send us."
            meta={<p className={styles.updated}>Last updated 21 November 2026</p>}
          />

          <section className={styles.section}>
            <h2 className={styles.heading}>Who is responsible</h2>
            {showNames || showAddress ? (
              <p className={styles.text}>
                {showNames ? (
                  <>Germandians is operated by {names}{showAddress ? ', ' : ''}</>
                ) : (
                  'Postal address: '
                )}
                {showAddress ? <Placeholder value={privacy.address}>[business postal address]</Placeholder> : null}.
              </p>
            ) : null}
            <p className={styles.plain}>Email: {emailLink}</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>What we collect</h2>
            <p className={styles.text}>
              When you send an enquiry, we receive your name, WhatsApp number, any email address you choose to provide,
              the time of your message or submission, and your consent to be contacted.
              {reviewBySheet || lessonsBySheet
                ? ' When a form sends to our Google Sheets, it also sends a random technical submission ID stored alongside your enquiry so a retry does not create a duplicate row.'
                : null}
            </p>
            <p className={styles.text}>
              If you use the grade check and get a result, the contact form shows a summary of the marks you entered and
              your German grade. If you answer questions on the requirements page, the form shows a summary of your
              answers, and your German grade if you have one. Unanswered questions are omitted. A summary reaches us only
              if you tick the box to attach it and then submit the form or send the email draft. Using the grade check or
              the requirements page alone sends nothing to us.
            </p>
            <p className={styles.text}>
              Your dMAT practice progress stays in your browser on your device. This includes your answers, marked tasks,
              start time and time spent on each task, so you can reload without losing your test or record. The site never
              sends this data. It clears the saved test when you discard it or start another one. If you return after seven
              days, the page removes the saved test.
            </p>
            <p className={styles.text}>
              Your dMAT practice history also stays in this browser. It records up to 50 finished attempts, each with
              its date and the number of tasks you got right out of those you answered, by section. Choosing “Clear my
              practice history” removes the saved history.
              The site never sends it.
            </p>
            <p className={styles.text}>
              Your budget planner entries stay in your browser on your device. This includes the number of months, your
              monthly and one-off cost figures, any official fees you select, and the exchange rate you enter, so you can
              reload your saved plan. The site never sends this data. Use “Clear my entries” to remove your saved figures.
            </p>
            <p className={styles.text}>
              Your SOP planner notes stay in your browser on your device, so you can reload the page or print your
              outline without losing what you typed. To coordinate open tabs, the page stores a small browser-local sync
              record with no note text, and keeps a temporary recovery copy in your browser while a multi-tab edit
              conflict is unresolved. The site never sends these notes or records. Choosing “Clear my entries” removes
              your outline and any recovery copy from your browser.
            </p>
            <p className={styles.text}>
              The application plan saves the programmes, dates and document lists you enter in this browser. The
              credit-matching worksheet saves your subject requirements, courses and mappings here too. The site never
              sends these entries. Each tool has a control to clear its own saved entries.
            </p>
            <p className={styles.text}>
              The arrival checklist saves the steps you tick in this browser, so they are there when you return. The
              site never sends them anywhere or attaches them to an enquiry. Choosing “Clear my entries” on that page
              removes them, or you can clear this site’s data in your browser.
            </p>
            <p className={styles.text}>
              If you edit the application plan, credit worksheet, budget or arrival checklist in two tabs, the tool
              combines separate changes. If they conflict, choose which version to keep before you close the tab.
            </p>
            <p className={styles.text}>
              The German word decks save your selected deck and which cards you mark in this browser. The site never
              sends this progress. Choosing “Clear my entries” resets the decks and clears the saved progress.
            </p>
            <p className={styles.text}>
              If you ask about German lessons, through their form or the “Teach me German” box on the profile-review
              form, we also receive that interest and any answers you give: the language you’d like explanations in,
              what you need German for and any German you already have.
            </p>
            <p className={styles.text}>
              If you message us on WhatsApp, Instagram or by email, we receive whatever you send there, such as your
              transcripts or test scores.
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>What we use it for</h2>
            <p className={styles.text}>
              We use your details only to reply to you, to carry out your profile review and to answer your questions
              about German lessons. We don't sell them, use
              them for advertising or add you to a mailing list.
            </p>
            <p className={styles.text}>
              The legal basis is your consent, which you give with the checkbox on the form (Art. 6(1)(a) GDPR), and
              the steps you ask us to take before we might work together (Art. 6(1)(b) GDPR).
            </p>
            <p className={styles.text}>We don't use tracking or advertising cookies on this site.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>Who else handles it</h2>
            <ul className={styles.list}>
              {reviewBySheet || lessonsBySheet ? (
                <li>
                  <span className={styles.bullet} data-color="green" />
                  <span>Google receives {sheetForms} in our Google Sheets.</span>
                </li>
              ) : null}
              {!reviewBySheet || !lessonsBySheet ? (
                <li>
                  <span className={styles.bullet} data-color="green" />
                  <span>{draftForm} opens an email draft addressed to us. Nothing is sent until you press send in your email app. Your email provider and our Gmail service then handle the message.</span>
                </li>
              ) : null}
              {privacy.hostingProvider || privacy.showPlaceholders ? (
                <li>
                  <span className={styles.bullet} data-color="orange" />
                  <span>
                    <Placeholder value={privacy.hostingProvider}>[hosting provider]</Placeholder> hosts this site and keeps short technical logs, such as
                    IP addresses and access times, to keep it running.
                  </span>
                </li>
              ) : null}
              <li>
                <span className={styles.bullet} data-color="red" />
                <span>
                  Google provides our email (Gmail). Meta runs WhatsApp and Instagram, which we use when you message us
                  there.
                </span>
              </li>
            </ul>
            <p className={styles.text}>The Germandians team receives your enquiry to review it and reply on WhatsApp.</p>
            <p className={styles.text}>Some of these services may process data outside the EU, including in the USA.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>How long we keep it</h2>
            <p className={styles.text}>
              {showRetention ? (
                <>
                  If we don't end up working together, we delete your details within {retention}{' '}
                  of your last message. If we do, we keep them for as long as we're helping you, plus any period the law
                  requires.
                </>
              ) : (
                "We keep the details you send us for as long as we're helping you, plus any period the law requires."
              )}
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>Your rights</h2>
            <p className={styles.text}>
              You can ask us to show you, correct or delete the details we hold about you, to limit how we use them, or
              to send them to you in a portable format. You can also object to how we use them.
            </p>
            <p className={styles.text}>
              You can ask for deletion or withdraw your consent at any time by emailing {emailLink}. This doesn't affect anything we did with your
              details before you withdrew it.
            </p>
            <p className={styles.text}>
              You can also complain to a data protection authority{showAuthority ? (
                <>, for example{' '}{authority}</>
              ) : null}.
            </p>
          </section>

          <div className={styles.footer}>
            <span>Questions about this note: {emailLink}</span>
            <div className={styles.footerLinks}>
              <Link to={ROUTES.terms} className={styles.backToForm}>
                Terms of use
              </Link>
              <Link to={{ pathname: ROUTES.home, hash: SECTIONS.contactForm }} className={styles.backToForm}>
                Back to the form
              </Link>
            </div>
          </div>
        </article>
        </ContentContainer>
      </main>
    </>
  );
}
