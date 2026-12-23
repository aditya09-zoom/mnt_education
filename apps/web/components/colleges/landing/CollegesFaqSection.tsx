import { SplitHeading } from '../../animations/SplitHeading';
import { Label } from '../../ui';

export interface CollegeFaqItem {
  question: string;
  answer: string;
}

export const COLLEGE_LANDING_FAQS: CollegeFaqItem[] = [
  {
    question: 'How can I find the best colleges in Uttar Pradesh?',
    answer:
      'Use the search bar above or open the Explore Colleges directory to filter published colleges in Uttar Pradesh by city, stream, course, ownership type, annual fees, and accreditation.',
  },
  {
    question: 'Which cities and regions are covered by MMT Education?',
    answer:
      'MMT Education covers 33 published colleges across Delhi NCR and Uttar Pradesh, including Noida, Greater Noida, Ghaziabad, New Delhi, Gurugram, Faridabad, and Sonipat.',
  },
  {
    question: 'How do I compare colleges side by side on MMT Education?',
    answer:
      'Click the Compare button on up to 4 college cards or open the Compare Colleges page to compare annual tuition fees, placement packages, rankings, accreditations, entrance exams, and facilities side by side.',
  },
  {
    question: 'Where can I find college fees and course details?',
    answer:
      'Every college card highlights offered courses and starting annual fees when published. Open any college profile and scroll to the Courses & Fees section for degree-wise duration, eligibility, entrance exams, and fee notes.',
  },
  {
    question: 'How can I check college admission eligibility?',
    answer:
      'Check the Courses & Fees table and the Admissions section on a college profile page to review qualifying exam eligibility, accepted entrance examinations, and official application links.',
  },
  {
    question: 'Where can I find placement information?',
    answer:
      'When verified placement records are available for a college, MMT Education displays average packages on listing cards and detailed year-wise placement packages, placement rates, and top recruiters in the Placements section of the college profile.',
  },
  {
    question: 'How do I find colleges offering a specific course?',
    answer:
      'Select your preferred stream or course in the search bar or inside the Stream and Course filters on the filtered college listing page to view matching institutions.',
  },
  {
    question: 'Does MMT Education provide individual college profiles?',
    answer:
      'Yes. Clicking View College Details on any college card opens its dedicated profile page with Overview, Courses & Fees, Admissions, Placements, Rankings, Facilities, Gallery, and Reviews sections where data is available.',
  },
  {
    question: 'How can I explore other colleges across Uttar Pradesh and Delhi NCR?',
    answer:
      'Use the Recommended Colleges section or open the Delhi NCR and Uttar Pradesh directories to browse verified public and private universities across Noida, Greater Noida, Ghaziabad, Delhi, Gurugram, Faridabad, and Sonipat.',
  },
];

export function CollegesFaqSection() {
  return (
    <section
      aria-labelledby="college-faq-heading"
      className="border-t border-slate-100 bg-white py-14"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Label tone="gold">Helpful Answers</Label>
          <SplitHeading
            as="h2"
            id="college-faq-heading"
            greenText="Frequently Asked Questions"
            blackText="About College Selection"
            className="mt-3 text-2xl sm:text-3xl"
          />
        </div>

        <div className="mt-8 space-y-3">
          {COLLEGE_LANDING_FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-mmt-green/35"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-mmt-black transition hover:text-mmt-green sm:text-base [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-base text-mmt-green transition-transform duration-200 group-open:rotate-180"
                >
                  ▾
                </span>
              </summary>
              <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
