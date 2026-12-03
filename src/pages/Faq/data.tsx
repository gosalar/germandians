import type { ReactElement } from 'react';
import { Link } from 'react-router';

import DmatNote from '@/components/DmatNote';
import { DMAT } from '@/utils/applicationFacts';
import {
  ADMISSION_DECISION,
  ARRIVAL_SUPPORT,
  EXTERNAL_COSTS_GUIDE_LEAD,
  EXTERNAL_COSTS_SEPARATE,
  FEE_POLICY,
  PROFILE_REVIEW_INTRO,
  PROFILE_REVIEW_SCOPE,
  QUOTE_TOPIC,
  QUOTE_TOPICS,
  ROUTES,
  SETBACKS_POLICY,
  UNIVERSITY_INDEPENDENCE,
  feeQuoteText,
} from '@/utils/constants';
import { FAQ_SECTIONS } from '@/utils/faqSections';
import { REQUIREMENT_TOPIC_TITLES, requirementsHref } from '@/utils/requirements/topics';
import { REVIEW_OUTCOME, siteConfig } from '@/utils/siteConfig';

/**
 * A string renders as one paragraph. An element renders as a block and brings its own paragraphs and
 * lists, for answers with a list or a link.
 */
type Answer = string | ReactElement;

interface Question {
  id: string;
  q: string;
  a: Answer;
}

interface QuestionGroup {
  title: string;
  id: string;
  /** Shown under the title. `link` is the text of the link to the requirements page. */
  note?: { text: string; link: string };
  questions: Question[];
}

const profileReview = {
  id: 'free-review',
  q: 'Is the profile review free, and what happens next?',
  a: `${PROFILE_REVIEW_INTRO} ${PROFILE_REVIEW_SCOPE} ${REVIEW_OUTCOME}`,
};

const degreeAndStage = {
  id: 'degree-and-stage',
  q: 'Is this right for my degree and stage?',
  a: `Tell us your degree goal, your subject area and how far you have got, for example with APS or applications already under way. ${REVIEW_OUTCOME} If you need only part of the service, your written quote states ${QUOTE_TOPIC.partial}.`,
};

const payment = {
  id: 'payment',
  q: 'When would I pay for mentoring?',
  a: `${FEE_POLICY.due} Your written quote states what triggers payment.`,
};

export const FEATURED_FAQ = [
  { ...profileReview, group: FAQ_SECTIONS.profileReview, groupTitle: 'Profile review' },
  { ...degreeAndStage, group: FAQ_SECTIONS.service, groupTitle: 'The service' },
  { ...payment, group: FAQ_SECTIONS.fees, groupTitle: 'Fees and terms' },
] as const;

export const FAQ_GROUPS: QuestionGroup[] = [
  {
    title: 'Profile review',
    id: FAQ_SECTIONS.profileReview,
    questions: [profileReview],
  },
  {
    title: 'The service',
    id: FAQ_SECTIONS.service,
    questions: [
      {
        id: 'admission-decision',
        q: 'Can you guarantee admission?',
        a: `No. ${ADMISSION_DECISION} Our standard payment model is ${FEE_POLICY.amount} ${FEE_POLICY.timing}. ${FEE_POLICY.exception}`,
      },
      degreeAndStage,
      {
        id: 'public-universities',
        q: 'Can I apply only to public universities?',
        a: 'Yes. Tell us in your profile review. We check your subject credits against the requirements of the public programmes you want and tell you where they match and where they fall short.',
      },
      {
        id: 'housing',
        q: 'What help do you give with housing and settling in?',
        a: `Before you travel, we help you look for housing and apply, and help you find a temporary stay if no longer-term place is confirmed. ${ARRIVAL_SUPPORT.availability} ${ARRIVAL_SUPPORT.settling} ${ARRIVAL_SUPPORT.complimentary} ${ARRIVAL_SUPPORT.quote} If a step could fall later, such as a registration appointment, raise it in your profile review before you agree the quote.`,
      },
      {
        id: 'university-independence',
        q: 'Are you connected to any university?',
        a: `No. ${UNIVERSITY_INDEPENDENCE} We recommend universities only on how well they fit your profile.`,
      },
    ],
  },
  {
    title: 'Fees and terms',
    id: FAQ_SECTIONS.fees,
    questions: [
      {
        id: FAQ_SECTIONS.writtenQuote,
        q: 'When do I get the terms in writing?',
        a: (
          <>
            <p>{feeQuoteText(siteConfig.feeAfterAdmission)}</p>
            <p>{QUOTE_TOPICS.lead}</p>
            <ul>
              {QUOTE_TOPICS.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        ),
      },
      payment,
      {
        id: 'setbacks',
        q: 'What if I’m not admitted, or my visa is refused?',
        a: (
          <>
            <p>No admission means no service fee under our standard arrangement.</p>
            <p>A visa refusal can happen after admission. {SETBACKS_POLICY} {FEE_POLICY.exception}</p>
          </>
        ),
      },
      {
        id: 'funding',
        q: 'Do you help with funding?',
        a: (
          <p>
            Yes. Help with your education loan and with opening your blocked account is part of the full service.
            Your lender decides on the loan. {EXTERNAL_COSTS_GUIDE_LEAD}{' '}
            <Link to={requirementsHref('costs')}>{REQUIREMENT_TOPIC_TITLES.costs} in the requirements guide</Link>.{' '}
            {EXTERNAL_COSTS_SEPARATE}
          </p>
        ),
      },
    ],
  },
  {
    title: 'Requirements',
    id: FAQ_SECTIONS.requirements,
    note: {
      text: 'Universities decide admission, and each programme sets its own rules.',
      link: 'See what to check for each programme',
    },
    questions: [
      {
        id: 'dmat',
        q: 'Do I need dMAT for APS?',
        a: (
          <>
            <p>
              {DMAT.about} <DmatNote />
            </p>
            <p>
              See <Link to={requirementsHref('aps-dmat')}>{REQUIREMENT_TOPIC_TITLES['aps-dmat']} in the requirements guide</Link>.
              {' '}For the test itself, <Link to={ROUTES.dmat}>read the dMAT guide</Link>.
            </p>
          </>
        ),
      },
      {
        id: 'backlogs',
        q: 'Can I apply with backlogs?',
        a: 'That depends on the programme. Its admission rules decide how your transcript is assessed and whether it accepts a degree with exams still to clear. We check those rules against your record in the profile review.',
      },
      {
        id: 'three-year-degree',
        q: 'Is a three-year bachelor’s degree enough?',
        a: (
          <p>
            That depends on the programme. Duration alone does not establish a credit total: each programme sets the
            degree and credits it requires. We compare your credits and subjects with those requirements in the profile
            review. See <Link to={requirementsHref('degree')}>{REQUIREMENT_TOPIC_TITLES.degree}</Link> and{' '}
            <Link to={requirementsHref('subject-credits')}>{REQUIREMENT_TOPIC_TITLES['subject-credits']}</Link> in the
            requirements guide.
          </p>
        ),
      },
      {
        id: 'gap-year',
        q: 'Does a gap year matter?',
        a: 'That depends on the programme. We check what each programme on your list asks for in the profile review. Your SOP is where you explain your record in your own words.',
      },
      {
        id: 'language-certificates',
        q: 'Which language certificate do I need?',
        a: 'That depends on the programme and the language it is taught in. Each programme lists the certificates, scores and exemptions it accepts, and we check them for every programme on your list.',
      },
    ],
  },
];
