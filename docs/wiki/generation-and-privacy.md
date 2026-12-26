# Generation, privacy and safety

## Stateless generation

The browser sends the form fields to the Express endpoint `POST /api/permit`. The server validates the input, creates a reference and returns the generated permit. The application does not write permit submissions to a database or file.

## Downloads

PNG generation happens in the browser using Canvas. PDF output uses the browser's print-to-PDF capability. The application does not receive a copy of a downloaded file.

## Sharing

The website intentionally has no share-by-link feature. It does not encode permit data into URLs or provide a link-based reconstruction route.

## Privacy reminders

- Applicant names are optional.
- Activity descriptions are optional.
- Avoid sensitive, confidential or identifying information.
- Hosting providers may independently retain technical access and security logs.
- The site currently loads fonts from Google Fonts; consult the public Privacy Policy for details.

## Fictional status

Every generated certificate is marked as unofficial and states that it has no legal effect. The website must never be represented as a government service.
