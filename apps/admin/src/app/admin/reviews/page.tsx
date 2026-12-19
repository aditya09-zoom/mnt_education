import { redirect } from 'next/navigation';

export default function LegacyReviewsRedirectPage() {
  redirect('/admin/college-reviews');
}
