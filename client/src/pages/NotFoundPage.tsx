import { PageHero } from '../components/layout/PageHero';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <PageHero
      eyebrow="Error 404"
      title="This table isn't set."
      description="The page you were looking for has moved or never existed. Let's get you back to the good stuff."
    >
      <Button to="/" variant="light">
        Back to home
      </Button>
      <Button to="/menu" variant="outline-light">
        Explore the menu
      </Button>
    </PageHero>
  );
}
