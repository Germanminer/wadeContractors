import { NotFoundMessage, notFoundTitle } from "@/components/site/NotFoundMessage";

/** 404 for notFound() calls in site pages. It renders inside the site layout. */
export default function NotFound() {
	return (
		<>
			<title>{notFoundTitle}</title>
			<NotFoundMessage />
		</>
	);
}
