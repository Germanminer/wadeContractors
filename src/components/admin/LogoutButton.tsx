"use client";

import { useConfig } from "@payloadcms/ui";

/** "Log out" in the top right of every admin page. It opens Payload's own logout page. */
export function LogoutButton() {
	const { config } = useConfig();
	const href = `${config.routes.admin}${config.admin.routes.logout}`;
	return (
		<a href={href} className="btn btn--style-secondary btn--size-small btn--icon-style-without-border pb-logout">
			<span className="btn__content">
				<span className="btn__label">Log out</span>
			</span>
		</a>
	);
}
